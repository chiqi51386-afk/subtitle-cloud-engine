/**
 * 越南语字幕库 — VFR Detection & Integer-Microsecond CFR Timeline Planner
 * Eliminates cumulative subtitle drift on VFR (variable frame rate) videos
 * (e.g. iPhone/Android camera captures, screen recordings, TikTok/Reels re-encodes).
 *
 * Pure ES Module — zero Node or DOM dependencies so it is fast and unit-testable.
 */

const STANDARD_CFR_RATES = [
  { fps: 24000 / 1001, expr: '24000/1001' },
  { fps: 24, expr: '24' },
  { fps: 25, expr: '25' },
  { fps: 30000 / 1001, expr: '30000/1001' },
  { fps: 30, expr: '30' },
  { fps: 50, expr: '50' },
  { fps: 60000 / 1001, expr: '60000/1001' },
  { fps: 60, expr: '60' },
];

export function parseFractionRate(rateStr) {
  if (rateStr == null || rateStr === '' || rateStr === '0/0') return null;
  const s = String(rateStr).trim();
  if (s.includes('/')) {
    const [numStr, denStr] = s.split('/');
    const num = Number(numStr);
    const den = Number(denStr);
    if (Number.isFinite(num) && Number.isFinite(den) && num > 0 && den > 0) {
      return num / den;
    }
    return null;
  }
  const v = Number(s);
  return Number.isFinite(v) && v > 0 ? v : null;
}

export function formatFpsExpr(fps) {
  const safe = Number.isFinite(fps) && fps > 0 ? fps : 30;
  let best = null;
  let bestErr = Infinity;
  for (const std of STANDARD_CFR_RATES) {
    const err = Math.abs(safe - std.fps) / std.fps;
    if (err <= 0.004 && err < bestErr) {
      bestErr = err;
      best = std;
    }
  }
  if (best) return best.expr;
  return String(Math.round(safe * 1000) / 1000);
}

/**
 * Inspects packet/frame PTS timestamps (in seconds) to detect real VFR jitter
 * even when container headers claim equal r_frame_rate and avg_frame_rate.
 */
export function inspectPtsJitter(ptsSecList) {
  if (!Array.isArray(ptsSecList) || ptsSecList.length < 10) {
    return { vfrByPts: false, medianDeltaSec: null, minDeltaSec: null, maxDeltaSec: null, jitterRatio: 1 };
  }
  const sorted = ptsSecList
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v))
    .sort((a, b) => a - b);

  const deltas = [];
  for (let i = 1; i < sorted.length; i++) {
    const d = sorted[i] - sorted[i - 1];
    if (d > 0.0005 && d < 2.0) deltas.push(d);
  }
  if (deltas.length < 8) {
    return { vfrByPts: false, medianDeltaSec: null, minDeltaSec: null, maxDeltaSec: null, jitterRatio: 1 };
  }

  const asc = deltas.slice().sort((a, b) => a - b);
  // Use 10th and 90th percentiles to ignore a single container edit-list glitch at frame 0
  const p10 = asc[Math.floor(asc.length * 0.1)];
  const p50 = asc[Math.floor(asc.length * 0.5)];
  const p90 = asc[Math.min(asc.length - 1, Math.floor(asc.length * 0.9))];
  const jitterRatio = p10 > 0 ? (p90 / p10) : 1;

  // Compute relative standard deviation across middle 80%
  const trimmed = asc.slice(Math.floor(asc.length * 0.1), Math.ceil(asc.length * 0.9));
  const mean = trimmed.reduce((acc, x) => acc + x, 0) / Math.max(1, trimmed.length);
  const variance = trimmed.reduce((acc, x) => acc + (x - mean) ** 2, 0) / Math.max(1, trimmed.length);
  const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;

  const vfrByPts = jitterRatio > 1.22 || cv > 0.06;
  return {
    vfrByPts,
    medianDeltaSec: p50,
    minDeltaSec: p10,
    maxDeltaSec: p90,
    jitterRatio: Math.round(jitterRatio * 1000) / 1000,
    cv: Math.round(cv * 1000) / 1000,
  };
}

/**
 * Extracts stream rotation angle (degrees) from FFprobe `tags.rotate` or `side_data_list`.
 */
export function extractStreamRotation(probeStream = {}) {
  if (!probeStream || typeof probeStream !== 'object') return 0;
  const tags = probeStream.tags;
  if (tags && typeof tags === 'object') {
    for (const [k, v] of Object.entries(tags)) {
      if (String(k).toLowerCase() === 'rotate') {
        const n = Number(v);
        if (Number.isFinite(n)) return Math.round(n);
      }
    }
  }
  const sideData = Array.isArray(probeStream.side_data_list) ? probeStream.side_data_list : [];
  for (const sd of sideData) {
    if (sd && sd.rotation != null && Number.isFinite(Number(sd.rotation))) {
      return Math.round(Number(sd.rotation));
    }
  }
  return 0;
}

/**
 * Analyzes ffprobe metadata + optional sampled packet PTS to decide:
 *  - Rotation autorotate dimensions, odd-dimension even padding, HDR color transfer, A/V start_time delta
 *  - Whether source video is VFR
 *  - Exact CFR render rate & expression
 *  - Integer-microsecond duration & exact frame count
 */
export function analyzeVideoTiming(probeStream = {}, formatInfo = {}, sampledPtsSec = null, audioStream = null) {
  const rawW = Number(probeStream.width) || 1080;
  const rawH = Number(probeStream.height) || 1920;
  const rotation = extractStreamRotation(probeStream);
  const isRotated90 = Math.abs(rotation) % 180 === 90;
  const orientedW = isRotated90 ? rawH : rawW;
  const orientedH = isRotated90 ? rawW : rawH;
  const needsEvenPad = (orientedW % 2 !== 0) || (orientedH % 2 !== 0);
  const width = orientedW + (orientedW % 2);
  const height = orientedH + (orientedH % 2);

  const colorTransfer = String(probeStream.color_transfer || '').trim().toLowerCase();
  const colorSpace = String(probeStream.color_space || '').trim().toLowerCase();
  const colorPrimaries = String(probeStream.color_primaries || '').trim().toLowerCase();
  const isHdr = colorTransfer === 'arib-std-b67' || colorTransfer === 'smpte2084';

  const videoStart = Number.isFinite(Number(probeStream.start_time)) ? Number(probeStream.start_time) : 0;
  const fmtStart = Number.isFinite(Number(formatInfo.start_time)) ? Number(formatInfo.start_time) : 0;
  const audioStart = (audioStream && Number.isFinite(Number(audioStream.start_time)))
    ? Number(audioStream.start_time)
    : null;
  const refStart = audioStart !== null ? audioStart : fmtStart;
  const rawStartDelta = videoStart - refStart;
  const startOffsetSec = (Math.abs(rawStartDelta) > 0.015 && Math.abs(rawStartDelta) < 2.0)
    ? Math.round(rawStartDelta * 1_000_000) / 1_000_000
    : 0;

  const rFps = parseFractionRate(probeStream.r_frame_rate);
  const avgFps = parseFractionRate(probeStream.avg_frame_rate);
  const streamDur = Number(probeStream.duration);
  const fmtDur = Number(formatInfo.duration);
  const duration = (Number.isFinite(streamDur) && streamDur > 0)
    ? streamDur
    : ((Number.isFinite(fmtDur) && fmtDur > 0) ? fmtDur : 6.0);

  const ptsCheck = inspectPtsJitter(sampledPtsSec);

  let isVfr = false;
  let vfrReason = 'cfr';

  if (rFps != null && (rFps > 120 || rFps < 5)) {
    isVfr = true;
    vfrReason = `extreme_r_frame_rate_${Math.round(rFps)}`;
  } else if (rFps != null && avgFps != null && avgFps > 0) {
    const relDiff = Math.abs(rFps - avgFps) / avgFps;
    if (relDiff > 0.015) {
      isVfr = true;
      vfrReason = `rate_mismatch_r${Math.round(rFps * 100) / 100}_avg${Math.round(avgFps * 100) / 100}`;
    }
  }

  if (!isVfr && ptsCheck.vfrByPts) {
    isVfr = true;
    vfrReason = `pts_jitter_ratio_${ptsCheck.jitterRatio}`;
  }

  // Pick a clean CFR render rate
  let candidateFps = 30;
  if (isVfr) {
    const base = (avgFps != null && avgFps >= 10 && avgFps <= 120)
      ? avgFps
      : (ptsCheck.medianDeltaSec ? (1 / ptsCheck.medianDeltaSec) : 30);
    // Snap to closest standard broadcast CFR if within 1.5%
    let snapped = null;
    let bestErr = Infinity;
    for (const std of STANDARD_CFR_RATES) {
      const err = Math.abs(base - std.fps) / std.fps;
      if (err <= 0.015 && err < bestErr) {
        bestErr = err;
        snapped = std.fps;
      }
    }
    candidateFps = snapped ?? Math.max(15, Math.min(60, Math.round(base * 1000) / 1000));
  } else {
    candidateFps = (rFps != null && rFps >= 5 && rFps <= 120)
      ? rFps
      : ((avgFps != null && avgFps >= 5 && avgFps <= 120) ? avgFps : 30);
  }

  const renderFpsExpr = formatFpsExpr(candidateFps);
  const renderFps = parseFractionRate(renderFpsExpr) || candidateFps;

  // Integer-microsecond timeline calculation (zero cumulative float drift!)
  const durationUs = Math.max(100_000, Math.round(duration * 1_000_000));
  const totalFrames = Math.max(1, Math.round((durationUs * renderFps) / 1_000_000));
  const outputDurationSec = Math.round((totalFrames * 1_000_000) / renderFps) / 1_000_000;

  return {
    width,
    height,
    rotation,
    isRotated90,
    needsEvenPad,
    colorTransfer,
    colorSpace,
    colorPrimaries,
    isHdr,
    startOffsetSec,
    duration,
    durationUs,
    sourceRFps: rFps ? Math.round(rFps * 1000) / 1000 : null,
    sourceAvgFps: avgFps ? Math.round(avgFps * 1000) / 1000 : null,
    isVfr,
    vfrReason,
    renderFps,
    renderFpsExpr,
    totalFrames,
    outputDurationSec,
    ptsJitterRatio: ptsCheck.jitterRatio,
  };
}

/**
 * Computes exact integer-microsecond timestamp for frame `frameIdx` on a CFR timeline.
 */
export function frameIndexToTimestampUs(frameIdx, renderFps) {
  const safeFps = Number.isFinite(renderFps) && renderFps > 0 ? renderFps : 30;
  return Math.round((frameIdx * 1_000_000) / safeFps);
}

export function timestampUsToSec(timestampUs) {
  return timestampUs / 1_000_000;
}

/**
 * Builds the FFmpeg `-filter_complex` expression that locks `[0:v]` and `[1:v]` (or optional
 * intermediate `E-*` transparent WebM layers `[1:v]..[N:v]` + final Skia subtitle pipe `[N+1:v]`)
 * onto the exact same CFR PTS grid with zero subtitle drift, optional odd-size padding,
 * optional 10-bit HDR-to-BT.709 tonemapping, and optional premultiplied-alpha / eval=init fast path.
 */
export function buildFfmpegCompositeFilter({
  bandY = 0,
  isVfr = false,
  renderFpsExpr = '30',
  premultipliedAlpha = false,
  extraElements = [],
  bt709Color = false,
  needsEvenPad = false,
  hdrTonemap = false,
  hdrAssumeBt2020 = '',
  evalInit = false,
}) {
  const safeY = Math.max(0, Math.round(Number(bandY) || 0));
  const safeFpsExpr = String(renderFpsExpr || '30').replace(/[^0-9./]/g, '') || '30';
  const parts = [];

  const preFilters = [];
  if (needsEvenPad) {
    preFilters.push('pad=ceil(iw/2)*2:ceil(ih/2)*2');
  }
  if (isVfr) {
    preFilters.push(`fps=fps=${safeFpsExpr}:round=near`);
  }
  preFilters.push('setpts=PTS-STARTPTS');
  if (hdrTonemap) {
    const safeTrc = hdrAssumeBt2020 === 'arib-std-b67' || hdrAssumeBt2020 === 'smpte2084' ? hdrAssumeBt2020 : '';
    if (safeTrc) {
      preFilters.push(`setparams=color_primaries=bt2020:colorspace=bt2020nc:color_trc=${safeTrc}`);
    }
    preFilters.push(
      'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p'
    );
  }
  parts.push(`[0:v]${preFilters.join(',')}[base0]`);

  const evalOpt = evalInit ? ':eval=init' : '';
  let curBg = 'base0';
  const els = Array.isArray(extraElements) ? extraElements : [];
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    const inIdx = i + 1;
    const nextBg = `base${i + 1}`;
    if (el.isFrame) {
      parts.push(`[${inIdx}:v][${curBg}]scale2ref=w=iw:h=ih[el_fg_${i}][el_bg_${i}]`);
      parts.push(`[el_bg_${i}][el_fg_${i}]overlay=0:0:format=auto${evalOpt}:shortest=1[${nextBg}]`);
    } else {
      const s = Number.isFinite(Number(el.scale)) && Number(el.scale) > 0 ? Number(el.scale) : 1;
      const ox = Math.round(Number(el.ox) || 0);
      const oy = Math.round(Number(el.oy) || 0);
      if (s === 1) {
        parts.push(`[${curBg}][${inIdx}:v]overlay=(W-w)/2+(${ox}):(H-h)/2+(${oy}):format=auto${evalOpt}:shortest=1[${nextBg}]`);
      } else {
        parts.push(`[${inIdx}:v]scale=iw*${s}:ih*${s}[el_sc_${i}]`);
        parts.push(`[${curBg}][el_sc_${i}]overlay=(W-w)/2+(${ox}):(H-h)/2+(${oy}):format=auto${evalOpt}:shortest=1[${nextBg}]`);
      }
    }
    curBg = nextBg;
  }

  const subInputIdx = els.length + 1;
  const alphaOpt = premultipliedAlpha ? ':alpha=premultiplied' : '';
  parts.push(`[${subInputIdx}:v]setpts=PTS-STARTPTS[sub]`);
  if (bt709Color) {
    parts.push(`[${curBg}][sub]overlay=0:${safeY}:format=auto${alphaOpt}${evalOpt}:shortest=1,scale=in_color_matrix=auto:out_color_matrix=bt709,format=yuv420p`);
  } else {
    parts.push(`[${curBg}][sub]overlay=0:${safeY}:format=auto${alphaOpt}${evalOpt}:shortest=1`);
  }
  return parts.join(';');
}

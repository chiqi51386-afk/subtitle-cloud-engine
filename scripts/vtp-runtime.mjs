/**
 * Unified VTP Runtime v9 (Browser + Node Skia Pure ES Module)
 * Zero DOM dependencies, zero Node built-ins, zero external relative imports outside public/.
 *
 * Exports:
 *   VtpRuntime, VtpRegistry, prepareUnifiedPlan, renderUnifiedFrame,
 *   buildCharTimeline, buildTimelinePlan, resolveTimelineAt,
 *   frameTimeUs, frameTimeSec, secToUs, usToSec, segmentGraphemes,
 *   createDemoFixture, FAMILY_IDS, ENGINE_MANIFESTS, getEngineManifest, detectFamilyId,
 *   normalizeSubtitleOverrides, normalizeAdventAdj, computeSilenceEnvelope
 */

export const UNIFIED_CORE_VERSION = '9.0.0';
export const UNIFIED_CORE_SEQ = 90000;

export const FAMILY_IDS = Object.freeze({
  VK_STANDARD: 'vk-standard',
  VK_AE: 'vk-ae',
  VK_OVERLAY: 'vk-overlay',
  ADVENT_CLASSIC: 'advent-classic',
  NOEL_FAMILY: 'noel-family',
  MARIA19: 'maria19',
});

export const ENGINE_MANIFESTS = Object.freeze({
  [FAMILY_IDS.VK_STANDARD]: Object.freeze({
    familyId: FAMILY_IDS.VK_STANDARD,
    designSize: Object.freeze({ width: 720, height: 1280 }),
    supportsRoiCrop: true,
    temporalPaddingMs: Object.freeze({ leadIn: 400, tailOut: 500 }),
    charTimelineSupport: true,
  }),
  [FAMILY_IDS.VK_AE]: Object.freeze({
    familyId: FAMILY_IDS.VK_AE,
    designSize: Object.freeze({ width: 720, height: 1280 }),
    supportsRoiCrop: true,
    temporalPaddingMs: Object.freeze({ leadIn: 400, tailOut: 500 }),
    charTimelineSupport: true,
  }),
  [FAMILY_IDS.VK_OVERLAY]: Object.freeze({
    familyId: FAMILY_IDS.VK_OVERLAY,
    designSize: Object.freeze({ width: 720, height: 1280 }),
    supportsRoiCrop: true,
    temporalPaddingMs: Object.freeze({ leadIn: 400, tailOut: 500 }),
    charTimelineSupport: true,
  }),
  [FAMILY_IDS.ADVENT_CLASSIC]: Object.freeze({
    familyId: FAMILY_IDS.ADVENT_CLASSIC,
    designSize: Object.freeze({ width: 720, height: 1280 }),
    supportsRoiCrop: false,
    temporalPaddingMs: Object.freeze({ leadIn: 400, tailOut: 500 }),
    charTimelineSupport: true,
  }),
  [FAMILY_IDS.NOEL_FAMILY]: Object.freeze({
    familyId: FAMILY_IDS.NOEL_FAMILY,
    designSize: Object.freeze({ width: 720, height: 1280 }),
    supportsRoiCrop: false,
    temporalPaddingMs: Object.freeze({ leadIn: 400, tailOut: 500 }),
    charTimelineSupport: true,
  }),
  [FAMILY_IDS.MARIA19]: Object.freeze({
    familyId: FAMILY_IDS.MARIA19,
    designSize: Object.freeze({ width: 720, height: 1280 }),
    supportsRoiCrop: false,
    temporalPaddingMs: Object.freeze({ leadIn: 400, tailOut: 500 }),
    charTimelineSupport: true,
  }),
});

export function getEngineManifest(familyId) {
  return ENGINE_MANIFESTS[String(familyId || '')] || ENGINE_MANIFESTS[FAMILY_IDS.VK_STANDARD];
}

import { detectFamilyId, autoHealSrtCues, resolveStaticFontWeight } from './vn-style-merge.js';
export { detectFamilyId };

const KHMER_COENG = '\u17D2';
const KHMER_CHAR_RE = /[\u1780-\u17FF\u19E0-\u19FF]/;
const SILENCE_FADE_SEC = 0.08;
const SILENCE_MIN_GAP_SEC = 0.40;
const FLOAT_EPS = 1e-6;

export function secToUs(sec) {
  const n = Number(sec);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 1_000_000);
}

export function usToSec(us) {
  const n = Number(us);
  if (!Number.isFinite(n)) return 0;
  return n / 1_000_000;
}

export function frameTimeUs(frameIndex, fpsNum = 30, fpsDen = 1) {
  const idx = Math.max(0, Math.round(Number(frameIndex) || 0));
  const num = Number(fpsNum) > 0 ? Number(fpsNum) : 30;
  const den = Number(fpsDen) > 0 ? Number(fpsDen) : 1;
  return Math.round((idx * 1_000_000 * den) / num);
}

export function frameTimeSec(frameIndex, fpsNum = 30, fpsDen = 1) {
  return frameTimeUs(frameIndex, fpsNum, fpsDen) / 1_000_000;
}

export function segmentGraphemes(text, locale = 'vi') {
  const nfc = String(text ?? '').normalize('NFC');
  if (!nfc) return [];

  const resolvedLocale = locale === 'km' || KHMER_CHAR_RE.test(nfc) ? 'km' : 'vi';
  let rawClusters = [];

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(resolvedLocale, { granularity: 'grapheme' });
    for (const part of seg.segment(nfc)) {
      if (part.segment) rawClusters.push(part.segment);
    }
  } else {
    rawClusters = Array.from(nfc);
  }

  if (nfc.includes(KHMER_COENG) && rawClusters.length > 1) {
    const fused = [];
    for (let i = 0; i < rawClusters.length; i++) {
      const cur = rawClusters[i];
      if (fused.length > 0 && (fused[fused.length - 1].endsWith(KHMER_COENG) || cur.startsWith(KHMER_COENG))) {
        fused[fused.length - 1] += cur;
      } else {
        fused.push(cur);
      }
    }
    return fused;
  }

  return rawClusters;
}

function distributeClustersInUs(clusters, startUs, endUs, wordIndex = 0) {
  const count = clusters.length;
  if (!count) return [];
  const sUs = Math.max(0, Math.round(startUs));
  const eUs = Math.max(sUs, Math.round(endUs));
  const spanUs = eUs - sUs;
  const out = [];
  for (let i = 0; i < count; i++) {
    const cStartUs = sUs + Math.floor((spanUs * i) / count);
    const cEndUs = i === count - 1 ? eUs : sUs + Math.floor((spanUs * (i + 1)) / count);
    out.push({
      text: clusters[i],
      start: cStartUs / 1_000_000,
      end: cEndUs / 1_000_000,
      startUs: cStartUs,
      endUs: cEndUs,
      wordIndex,
    });
  }
  return out;
}

export function buildCharTimeline(cue, locale = 'vi') {
  const c = cue && typeof cue === 'object' ? cue : {};
  const nfcText = String(c.text ?? '').normalize('NFC');
  const startUs = secToUs(c.start ?? 0);
  const rawEndUs = secToUs(c.end ?? c.start ?? 0);
  const endUs = Math.max(startUs + 1, rawEndUs);
  const effLocale = locale === 'km' || KHMER_CHAR_RE.test(nfcText) ? 'km' : 'vi';

  if (Array.isArray(c.chars) && c.chars.length > 0) {
    const joined = c.chars.map((ch) => String(ch?.text ?? '').normalize('NFC')).join('');
    if (joined === nfcText) {
      let prevEndUs = startUs;
      const chars = c.chars.map((ch, idx) => {
        const chStartUs = Math.min(endUs, Math.max(prevEndUs, secToUs(ch.start ?? usToSec(prevEndUs))));
        const chEndUs = Math.min(endUs, Math.max(chStartUs, secToUs(ch.end ?? usToSec(chStartUs))));
        prevEndUs = chEndUs;
        return {
          text: String(ch.text ?? '').normalize('NFC'),
          start: chStartUs / 1_000_000,
          end: chEndUs / 1_000_000,
          startUs: chStartUs,
          endUs: chEndUs,
          wordIndex: Number.isFinite(Number(ch.wordIndex)) ? Number(ch.wordIndex) : 0,
          index: idx,
        };
      });
      const words = Array.isArray(c.words)
        ? c.words.map((w) => {
            const wStartUs = secToUs(w.start ?? 0);
            const wEndUs = Math.max(wStartUs + 1, secToUs(w.end ?? w.start ?? 0));
            return {
              text: String(w.text ?? w.word ?? '').normalize('NFC'),
              start: wStartUs / 1_000_000,
              end: wEndUs / 1_000_000,
              startUs: wStartUs,
              endUs: wEndUs,
            };
          })
        : [];
      return {
        text: nfcText,
        start: startUs / 1_000_000,
        end: endUs / 1_000_000,
        startUs,
        endUs,
        words,
        chars,
      };
    }
  }

  if (Array.isArray(c.words) && c.words.length > 0 && nfcText.length > 0) {
    const chars = [];
    const normalizedWords = [];
    let cursor = 0;
    let prevTimeUs = startUs;
    let matchedAll = true;

    for (let wi = 0; wi < c.words.length; wi++) {
      const w = c.words[wi];
      const wText = String(w?.text ?? w?.word ?? '').normalize('NFC');
      const wStartUs = Math.min(endUs, Math.max(prevTimeUs, secToUs(w?.start ?? usToSec(prevTimeUs))));
      const wEndUs = Math.min(endUs, Math.max(wStartUs, secToUs(w?.end ?? usToSec(wStartUs))));

      const foundIdx = wText ? nfcText.indexOf(wText, cursor) : cursor;
      if (foundIdx < 0) {
        matchedAll = false;
        break;
      }

      if (foundIdx > cursor) {
        const gapText = nfcText.slice(cursor, foundIdx);
        const gapClusters = segmentGraphemes(gapText, effLocale);
        const gapStartUs = prevTimeUs;
        const gapEndUs = Math.max(gapStartUs, wStartUs);
        const gapChars = distributeClustersInUs(gapClusters, gapStartUs, gapEndUs, Math.max(0, wi - 1));
        for (const gc of gapChars) {
          gc.index = chars.length;
          chars.push(gc);
        }
      }

      const charStart = chars.length;
      const wordClusters = segmentGraphemes(wText, effLocale);
      const wordChars = distributeClustersInUs(wordClusters, wStartUs, wEndUs, wi);
      for (const wc of wordChars) {
        wc.index = chars.length;
        chars.push(wc);
      }
      const charEnd = chars.length;

      normalizedWords.push({
        text: wText,
        start: wStartUs / 1_000_000,
        end: wEndUs / 1_000_000,
        startUs: wStartUs,
        endUs: wEndUs,
        charStart,
        charEnd,
      });

      cursor = foundIdx + wText.length;
      prevTimeUs = chars.length > 0 ? chars[chars.length - 1].endUs : wEndUs;
    }

    if (matchedAll) {
      if (cursor < nfcText.length) {
        const tailText = nfcText.slice(cursor);
        const tailClusters = segmentGraphemes(tailText, effLocale);
        const tailEndUs = endUs;
        const tailChars = distributeClustersInUs(tailClusters, prevTimeUs, tailEndUs, Math.max(0, normalizedWords.length - 1));
        for (const tc of tailChars) {
          tc.index = chars.length;
          chars.push(tc);
        }
      }

      if (chars.map((ch) => ch.text).join('') === nfcText) {
        return {
          text: nfcText,
          start: startUs / 1_000_000,
          end: endUs / 1_000_000,
          startUs,
          endUs,
          words: normalizedWords,
          chars,
        };
      }
    }
  }

  const allClusters = segmentGraphemes(nfcText, effLocale);
  const chars = distributeClustersInUs(allClusters, startUs, endUs, 0).map((ch, idx) => ({
    ...ch,
    index: idx,
  }));

  return {
    text: nfcText,
    start: startUs / 1_000_000,
    end: endUs / 1_000_000,
    startUs,
    endUs,
    words: Array.isArray(c.words) ? c.words.map((w) => ({
      text: String(w?.text ?? w?.word ?? '').normalize('NFC'),
      start: Number(w?.start) || (startUs / 1_000_000),
      end: Number(w?.end) || (endUs / 1_000_000),
      startUs: secToUs(w?.start ?? startUs / 1_000_000),
      endUs: secToUs(w?.end ?? endUs / 1_000_000),
    })) : [],
    chars,
  };
}

export function buildTimelinePlan(cues = [], locale = 'vi') {
  const list = Array.isArray(cues) ? cues : [];
  const enriched = list.map((cue, index) => {
    const tl = buildCharTimeline(cue, locale);
    return {
      ...cue,
      index,
      text: tl.text,
      start: tl.start,
      end: tl.end,
      startUs: tl.startUs,
      endUs: tl.endUs,
      words: tl.words.length ? tl.words.map((word, i) => ({ ...cue.words?.[i], ...word })) : (Array.isArray(cue?.words) ? cue.words : []),
      chars: tl.chars,
    };
  });
  return { locale: locale === 'km' ? 'km' : 'vi', cues: enriched };
}

export function resolveTimelineAt(planOrCues, timeSec, opts = {}) {
  const cues = Array.isArray(planOrCues)
    ? planOrCues
    : (Array.isArray(planOrCues?.cues) ? planOrCues.cues : []);
  const tUs = secToUs(timeSec);
  const fadeSec = Number.isFinite(Number(opts?.fadeSec)) ? Number(opts.fadeSec) : SILENCE_FADE_SEC;
  const minGapSec = Number.isFinite(Number(opts?.minGapSec)) ? Number(opts.minGapSec) : SILENCE_MIN_GAP_SEC;
  const exitHoldUs = secToUs(Number.isFinite(Number(opts?.exitHoldSec)) ? Number(opts.exitHoldSec) : 0.25);

  if (!cues.length) {
    return {
      cueIndex: -1,
      cue: null,
      wordIndex: -1,
      word: null,
      charIndex: -1,
      char: null,
      charProgress: 0,
      revealedText: '',
      activeText: '',
      exitCue: null,
      silenceAlpha: 0,
    };
  }

  let cueIndex = -1;
  let exitCue = null;

  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    const sUs = Number.isFinite(c?.startUs) ? c.startUs : secToUs(c?.start ?? 0);
    const eUs = Number.isFinite(c?.endUs) ? c.endUs : secToUs(c?.end ?? c?.start ?? 0);
    if (tUs >= sUs && tUs < eUs) {
      cueIndex = i;
      break;
    }
    if (tUs >= eUs && tUs < eUs + exitHoldUs) {
      exitCue = c;
    }
  }

  if (cueIndex < 0) {
    return {
      cueIndex: -1,
      cue: null,
      wordIndex: -1,
      word: null,
      charIndex: -1,
      char: null,
      charProgress: 0,
      revealedText: '',
      activeText: '',
      exitCue,
      silenceAlpha: 0,
    };
  }

  const cue = cues[cueIndex];
  const words = Array.isArray(cue.words) ? cue.words : [];
  const chars = Array.isArray(cue.chars) && cue.chars.length
    ? cue.chars
    : buildCharTimeline(cue).chars;

  let wordIndex = -1;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const ws = Number.isFinite(w?.startUs) ? w.startUs : secToUs(w?.start ?? 0);
    const we = Number.isFinite(w?.endUs) ? w.endUs : secToUs(w?.end ?? w?.start ?? 0);
    if (tUs >= ws && tUs < we) {
      wordIndex = i;
      break;
    }
  }

  let charIndex = -1;
  let charProgress = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cs = Number.isFinite(ch?.startUs) ? ch.startUs : secToUs(ch?.start ?? 0);
    const ce = Number.isFinite(ch?.endUs) ? ch.endUs : secToUs(ch?.end ?? ch?.start ?? 0);
    if (tUs >= cs && tUs < ce) {
      charIndex = i;
      const span = Math.max(1, ce - cs);
      charProgress = Math.max(0, Math.min(1, (tUs - cs) / span));
      break;
    }
  }

  const cueEndUs = Number.isFinite(cue?.endUs) ? cue.endUs : secToUs(cue?.end ?? cue?.start ?? 0);
  let revealedText = '';
  let lastVisibleStartUs = -1;
  for (let i = 0; i < chars.length; i++) {
    const cs = Number.isFinite(chars[i]?.startUs) ? chars[i].startUs : secToUs(chars[i]?.start ?? 0);
    const ce = Number.isFinite(chars[i]?.endUs) ? chars[i].endUs : secToUs(chars[i]?.end ?? chars[i]?.start ?? 0);
    if (cs < cueEndUs) lastVisibleStartUs = cs;
    const isZeroDurTail = cs === ce && cs >= cueEndUs && lastVisibleStartUs >= 0 && lastVisibleStartUs <= tUs;
    if (cs <= tUs || isZeroDurTail) revealedText += chars[i].text;
  }

  const cStart = Number(cue.start) || 0;
  const cEnd = Number(cue.end) || cStart;
  const t = tUs / 1_000_000;
  let silenceAlpha = 1;
  const prevEnd = cueIndex > 0 ? (Number(cues[cueIndex - 1].end) || 0) : null;
  const nextStart = cueIndex < cues.length - 1 ? (Number(cues[cueIndex + 1].start) || cEnd) : null;
  const hasLeadingSilence = cueIndex === 0 || (prevEnd !== null && (cStart - prevEnd) > minGapSec);
  const hasTrailingSilence = cueIndex === cues.length - 1 || (nextStart !== null && (nextStart - cEnd) > minGapSec);
  if (hasLeadingSilence && fadeSec > 0 && t - cStart < fadeSec) {
    silenceAlpha = Math.min(silenceAlpha, Math.max(0, (t - cStart) / fadeSec));
  }
  if (hasTrailingSilence && fadeSec > 0 && cEnd - t < fadeSec) {
    silenceAlpha = Math.min(silenceAlpha, Math.max(0, (cEnd - t) / fadeSec));
  }

  return {
    cueIndex,
    cue,
    wordIndex,
    word: wordIndex >= 0 ? words[wordIndex] : null,
    charIndex,
    char: charIndex >= 0 ? chars[charIndex] : null,
    charProgress,
    revealedText,
    activeText: String(cue.text ?? ''),
    exitCue: null,
    silenceAlpha: Math.max(0, Math.min(1, silenceAlpha)),
  };
}

function smoothstep01(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x * x * (3 - 2 * x);
}

export function computeSilenceEnvelope(
  cues,
  timeSec,
  { fadeInSec = 0.18, fadeOutSec = 0.24, gapThresholdSec = 0.40 } = {}
) {
  const t = Number(timeSec);
  if (!Array.isArray(cues) || cues.length === 0 || !Number.isFinite(t)) return 0;
  const fIn = Math.max(0, Number.isFinite(Number(fadeInSec)) ? Number(fadeInSec) : 0.18);
  const fOut = Math.max(0, Number.isFinite(Number(fadeOutSec)) ? Number(fadeOutSec) : 0.24);
  const gapThresh = Math.max(0, Number.isFinite(Number(gapThresholdSec)) ? Number(gapThresholdSec) : 0.40);

  const valid = cues
    .filter((c) => c && Number.isFinite(Number(c.start)) && Number.isFinite(Number(c.end)))
    .map((c) => ({ start: Number(c.start), end: Math.max(Number(c.start), Number(c.end)) }))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  if (!valid.length) return 0;

  const first = valid[0];
  const last = valid[valid.length - 1];
  if (t < first.start) {
    if (fIn <= 0 || t <= first.start - fIn) return 0;
    return smoothstep01((t - (first.start - fIn)) / fIn);
  }
  if (t > last.end) {
    if (fOut <= 0 || t >= last.end + fOut) return 0;
    return 1 - smoothstep01((t - last.end) / fOut);
  }
  let prevEnd = first.end;
  if (t >= first.start && t <= first.end) return 1;
  for (let i = 1; i < valid.length; i++) {
    const cur = valid[i];
    if (t >= cur.start && t <= cur.end) return 1;
    if (t < cur.start) {
      const gap = cur.start - prevEnd;
      if (gap <= gapThresh + FLOAT_EPS) return 1;
      const totalFade = fOut + fIn;
      const scale = totalFade > 0 && totalFade >= gap * 0.92 ? (gap * 0.92) / totalFade : 1;
      const effOut = fOut * scale;
      const effIn = fIn * scale;
      if (effOut > 0 && t < prevEnd + effOut) return 1 - smoothstep01((t - prevEnd) / effOut);
      if (effIn > 0 && t > cur.start - effIn) return smoothstep01((t - (cur.start - effIn)) / effIn);
      return 0;
    }
    if (cur.end > prevEnd) prevEnd = cur.end;
  }
  return 1;
}

// ============================================================================
// Parameter Normalizers (bo: 0..100, stroke_on=false/sw=0 preserved)
// ============================================================================

const HEX_COLOR_RE = /^#?([0-9a-fA-F]{6})$/;
const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function clampOptNumber(raw, min, max, decimals = null) {
  if (raw === undefined || raw === null || raw === '' || typeof raw === 'boolean') return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const clamped = clamp(n, min, max);
  if (decimals === null) return clamped;
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

function clampDefNumber(raw, min, max, defaultValue, decimals = null) {
  const parsed = clampOptNumber(raw, min, max, decimals);
  return parsed === null ? defaultValue : parsed;
}

function parseOptBool(val) {
  if (typeof val === 'boolean') return val;
  if (val === 1 || val === '1' || val === 'true') return true;
  if (val === 0 || val === '0' || val === 'false') return false;
  return null;
}

export function normalizeHexColor(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const m = String(value).trim().match(HEX_COLOR_RE);
  return m ? `#${m[1].toUpperCase()}` : null;
}

export function normalizeSubtitleOverrides(adj = {}) {
  const a = adj && typeof adj === 'object' ? adj : {};
  const font = typeof a.font === 'string' ? a.font.replace(CONTROL_CHARS_RE, '').trim() : '';
  const bold = parseOptBool(a.bold);
  const italic = parseOptBool(a.italic);
  const scale = clampDefNumber(a.scale, 0.3, 2.0, 1, 2);
  const dx = clampDefNumber(a.dx, -45, 45, 0, 1);
  const dy = clampDefNumber(a.dy, -45, 45, 0, 1);
  const lh = clampDefNumber(a.lh, 0.45, 2.8, 1, 2);
  const ls = clampDefNumber(a.ls, -6, 30, 0, 1);
  const tc = normalizeHexColor(a.tc);
  const hc = normalizeHexColor(a.hc);
  const stroke_on = parseOptBool(a.stroke_on);
  const sc = normalizeHexColor(a.sc);
  const sw = clampOptNumber(a.sw, 0, 24, 1);
  const box = parseOptBool(a.box);
  const bc = normalizeHexColor(a.bc);
  const bo = clampOptNumber(a.bo, 0, 100, 0);
  const br = clampOptNumber(a.br, 0, 36, 0);
  const ov_w = clampDefNumber(a.ov_w, 0.4, 1.35, 1, 2);
  const ov_h = clampDefNumber(a.ov_h, 0.3, 1.6, 1, 2);
  const wrap_w = clampOptNumber(a.wrap_w, 35, 96, 0);
  const anim = typeof a.anim === 'string' && a.anim.trim() ? a.anim.trim() : 'default';
  const textCleaned = typeof a.text === 'string'
    ? a.text.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS_RE, '').trim()
    : '';
  const text = textCleaned.length > 500 ? textCleaned.slice(0, 500) : textCleaned;
  return {
    font, bold, italic, scale, dx, dy, lh, ls, tc, hc,
    stroke_on, sc, sw, box, bc, bo, br, ov_w, ov_h, wrap_w, anim, text,
  };
}

export function normalizeAdventAdj(adj = {}, baseAdj = null) {
  const merged = {
    ...(baseAdj && typeof baseAdj === 'object' ? baseAdj : {}),
    ...(adj && typeof adj === 'object' ? adj : {}),
  };
  const out = {};
  if (typeof merged.font === 'string' && merged.font.trim()) out.font = merged.font.trim();
  const bold = parseOptBool(merged.bold);
  if (bold !== null) out.bold = bold;
  const italic = parseOptBool(merged.italic);
  if (italic !== null) out.italic = italic;
  const tc = normalizeHexColor(merged.tc);
  if (tc !== null) out.tc = tc;
  const hc = normalizeHexColor(merged.hc);
  if (hc !== null) out.hc = hc;
  const sc = normalizeHexColor(merged.sc);
  if (sc !== null) out.sc = sc;
  const sw = clampOptNumber(merged.sw, 0, 24, 1);
  if (sw !== null) out.sw = sw;
  const strokeOn = parseOptBool(merged.stroke_on);
  if (strokeOn !== null) out.stroke_on = strokeOn;
  const bc = normalizeHexColor(merged.bc);
  if (bc !== null) out.bc = bc;
  const bo = clampOptNumber(merged.bo, 0, 100, 0);
  if (bo !== null) out.bo = bo;
  const br = clampOptNumber(merged.br, 0, 36, 0);
  if (br !== null) out.br = br;
  const box = parseOptBool(merged.box !== undefined ? merged.box : merged.box_on);
  if (box !== null) out.box = box;
  const lh = clampOptNumber(merged.lh, 0.45, 2.8, 2);
  if (lh !== null) out.lh = lh;
  const ls = clampOptNumber(merged.ls, -6, 30, 1);
  if (ls !== null) out.ls = ls;
  const wrapW = clampOptNumber(merged.wrap_w, 35, 96, 0);
  if (wrapW !== null) out.wrap_w = wrapW;
  const dx = clampOptNumber(merged.dx, -45, 45, 1);
  if (dx !== null) out.dx = dx;
  const dy = clampOptNumber(merged.dy, -45, 45, 1);
  if (dy !== null) out.dy = dy;
  const scale = clampOptNumber(merged.scale, 0.3, 2.0, 2);
  if (scale !== null && scale > 0) out.scale = scale;
  const fs = clampOptNumber(merged.fs ?? merged.font_size ?? merged.fontSize, 16, 240, 0);
  if (fs !== null) out.fs = fs;
  if (typeof merged.text === 'string' && merged.text.trim()) {
    out.text = merged.text.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS_RE, '').trim().slice(0, 500);
  }
  return out;
}

// ============================================================================
// Demo Fixture & Unified Plan / Render Registry
// ============================================================================

export function createDemoFixture(locale = 'vi', itemOrStyle = null) {
  const isKm = locale === 'km';
  const custom = String(itemOrStyle?.demo_text || itemOrStyle?.sample_text || '').trim();
  if (custom) {
    return buildTimelinePlan([{ start: 0.0, end: 3.6, text: custom }], isKm ? 'km' : 'vi').cues;
  }
  const rows = isKm
    ? [
        { start: 0.0, end: 1.8, text: 'ព្រះយេស៊ូស្រឡាញ់អ្នក' },
        { start: 1.8, end: 3.6, text: 'សុខសាន្តជានិច្ចនឹងអ្នក' },
      ]
    : [
        { start: 0.0, end: 1.8, text: 'Chúa luôn ở bên con!' },
        { start: 1.8, end: 3.6, text: 'Bình an luôn ở cùng.' },
      ];
  return buildTimelinePlan(rows, isKm ? 'km' : 'vi').cues;
}

const customAdapters = new Map();

export const VtpRegistry = Object.freeze({
  detectFamilyId,
  getManifest: getEngineManifest,
  listFamilies: () => Object.values(FAMILY_IDS),
  register(familyId, adapter) {
    if (!familyId || !adapter || typeof adapter.renderFrame !== 'function') {
      throw new TypeError('Invalid VTP family adapter');
    }
    customAdapters.set(String(familyId), adapter);
  },
  get(familyId) {
    return customAdapters.get(String(familyId)) || null;
  },
});

export function prepareUnifiedPlan(item, cues = null, adj = {}, opts = {}) {
  const familyId = opts?.familyId || detectFamilyId(item);
  const manifest = getEngineManifest(familyId);
  const styleObj = item?.style && typeof item.style === 'object' ? item.style : (item || {});
  const locale = (opts?.lang || opts?.locale || item?.locale || styleObj?.language || 'vi') === 'km' ? 'km' : 'vi';
  const custom = VtpRegistry.get(familyId);

  const hasCues = Array.isArray(cues) && cues.length > 0;
  const timelinePlan = hasCues ? buildTimelinePlan(cues, locale) : { locale, cues: [] };
  const normAdj = { ...item?.adjustments, ...adj };

  const basePlan = custom && typeof custom.preparePlan === 'function'
    ? custom.preparePlan(item, timelinePlan.cues, normAdj, opts)
    : {};

  return {
    ...basePlan,
    familyId,
    manifest,
    supportsRoiCrop: basePlan?.supportsRoiCrop ?? manifest.supportsRoiCrop,
    designSize: basePlan?.designSize ?? manifest.designSize,
    temporalPaddingMs: basePlan?.temporalPaddingMs ?? manifest.temporalPaddingMs,
    locale,
    item: item || null,
    styleObj,
    adj: normAdj,
    cues: timelinePlan.cues,
    timelinePlan,
    explicit: Array.isArray(cues),
    duration: opts.duration || timelinePlan.cues.at(-1)?.end || 0,
  };
}

export function renderUnifiedFrame(canvas, plan, timeSec, opts = {}) {
  if (!canvas || !plan) return false;
  const custom = VtpRegistry.get(plan.familyId);
  if (custom && typeof custom.renderFrame === 'function') {
    return custom.renderFrame(canvas, plan, timeSec, opts);
  }

  const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (ctx && opts?.clear !== false && typeof ctx.clearRect === 'function') {
    ctx.clearRect(0, 0, canvas.width || 720, canvas.height || 1280);
  }

  const t = Number(timeSec) || 0;
  const cuesArg = plan.explicit ? plan.cues : undefined;
  if (plan.explicit && !cuesArg.length) return true;
  if (plan.explicit && (t < cuesArg[0].start - plan.temporalPaddingMs.leadIn / 1000 ||
      t >= cuesArg.at(-1).end + plan.temporalPaddingMs.tailOut / 1000)) return true;

  if (plan.familyId === FAMILY_IDS.MARIA19) {
    const noel = opts?.noel || globalThis.Noel;
    const cfg = opts?.maria19Cfg || plan.maria19Cfg;
    if (!noel || typeof noel.draw !== 'function' || !cfg || !ctx) return false;
    const effCfg = cuesArg && !cfg.srtCues ? { ...cfg, srtCues: cuesArg } : cfg;
    const hasSrt = Array.isArray(effCfg.srtCues) && effCfg.srtCues.length > 0;
    const dur = Math.max(0.5, typeof noel.duration === 'function' ? noel.duration(effCfg) : 4);
    const m19Time = hasSrt ? Math.max(0, t) : (((t % dur) + dur) % dur);
    noel.draw(ctx, m19Time, effCfg, opts?.mediaMap || plan.mediaMap || {});
    return true;
  }

  if (plan.familyId === FAMILY_IDS.ADVENT_CLASSIC || plan.familyId === FAMILY_IDS.NOEL_FAMILY) {
    const advent = opts?.advent || globalThis.Advent;
    if (!advent || typeof advent.draw !== 'function') return false;
    const advStyle = plan.styleObj?.advent && typeof plan.styleObj.advent === 'object'
      ? plan.styleObj.advent
      : plan.styleObj;
    advent.draw(canvas, advStyle, t, plan.locale, plan.adj || {}, cuesArg);
    return true;
  }

  if (plan.familyId === FAMILY_IDS.VK_OVERLAY) {
    const drawOv = opts?.drawVkOverlayPreviewFrame || globalThis.drawVkOverlayPreviewFrame;
    if (typeof drawOv !== 'function') return false;
    drawOv(canvas, plan.styleObj, Object.keys(plan.adj || {}).length ? plan.adj : null, t, opts?.fontsMap || {}, cuesArg, plan.duration);
    return true;
  }

  const drawSub = opts?.drawVkSubtitlePreviewFrame || globalThis.drawVkSubtitlePreviewFrame;
  if (typeof drawSub !== 'function') return false;
  drawSub(canvas, plan.styleObj.raw_style_params || plan.styleObj, Object.keys(plan.adj || {}).length ? plan.adj : null, t, Boolean(opts?.isStatic), cuesArg, plan.duration);
  return true;
}

const KHMER_FONT_RE = /(?:khmer|battambang|koulen|moul|bayon|dangrek|kantumruy|santepheap|nokora|siemreap|chenla|suwannaphum|hanuman|content|taprom|freehand|fasthand|angkor|bokor|metal|preahvihear|odor|kdam|konkhmer)/i;

/**
 * Single canonical Khmer font resolver shared across Web Preview, Culling Workbench, and Linux Skia CLI.
 */
export function resolveCanonicalKhmerFont(fontFamily, fallback = 'Kantumruy Pro') {
  const cur = String(fontFamily || '').trim();
  if (cur && KHMER_FONT_RE.test(cur)) return cur;
  return fallback || 'Kantumruy Pro';
}

/**
 * Single canonical pre-processing pipeline shared by Web Preview, AI Workbench, and Linux Skia CLI.
 * Normalizes raw cues, respects template `srtMode` (exact vs healed), resolves locale & Khmer font,
 * and returns a unified plan ready for `renderUnifiedFrame` / `drawVtpEffect`.
 */
export function prepareProjectPlan(item, rawCues = null, overrides = {}, opts = {}) {
  const styleObj = item?.style && typeof item.style === 'object' ? item.style : (item || {});
  const mergedAdj = { ...(item?.adjustments || {}), ...(overrides || {}) };
  let cues = null;
  if (Array.isArray(rawCues)) {
    const cleaned = rawCues
      .filter((c) => c && Number.isFinite(Number(c.start)) && Number.isFinite(Number(c.end)) && Number(c.end) > Number(c.start) && c.text != null)
      .map((c) => ({ ...c, start: Number(c.start), end: Number(c.end), text: String(c.text).normalize('NFC'), _timeUnit: 'sec' }))
      .sort((a, b) => a.start - b.start || a.end - b.end);

    const srtMode = opts?.srtMode || styleObj?.vtpMeta?.srtMode || (styleObj?.vtpEffect ? 'exact' : 'auto');
    if (
      srtMode === 'exact' ||
      styleObj?.engine === 'maria19' ||
      cleaned.some((c) => c.words?.length || c.chars?.length)
    ) {
      cues = cleaned;
    } else {
      cues = autoHealSrtCues(cleaned, {
        kind: item?.kind === 'overlay' ? 'overlay' : 'subtitle',
        splitKhmerWords: opts?.splitKhmerWords,
      });
    }
  }

  const probeText = [
    ...(Array.isArray(cues) ? cues.map((c) => c.text) : []),
    mergedAdj.text || '',
  ].join('\n');
  const hasKm = opts?.locale === 'km' || opts?.lang === 'km' || KHMER_CHAR_RE.test(probeText);
  const locale = hasKm ? 'km' : 'vi';

  if (hasKm) {
    mergedAdj.ls = 0;
    const curFont = mergedAdj.font || styleObj?.params?.font || styleObj?.raw_style_params?.font_family || item?.font_family || '';
    if (!KHMER_FONT_RE.test(String(curFont))) {
      mergedAdj.font = resolveCanonicalKhmerFont(curFont, styleObj?.params?.kmFont || 'Kantumruy Pro');
    }
  }

  return prepareUnifiedPlan(item, cues, mergedAdj, { ...opts, locale });
}

// ============================================================================
// Built-in Shared Typography & Caption Kit (`VtpKit`)
// Pure Canvas 2D (Browser Canvas + Linux @napi-rs/canvas Skia 1:1 parity).
// Automatically handles font, bold, italic, lh, ls, tc, hc, stroke, box, wrap_w,
// Vietnamese diacritics clearance, and Khmer Coeng ligature protection.
// ============================================================================

function measureWithSpacing(ctx, text, letterSpacing) {
  const s = String(text || '');
  if (!s) return 0;
  if (!letterSpacing || Math.abs(letterSpacing) < 0.05) {
    return ctx.measureText(s).width;
  }
  const clusters = segmentGraphemes(s, 'vi');
  let total = 0;
  for (let i = 0; i < clusters.length; i++) {
    total += ctx.measureText(clusters[i]).width;
    if (i < clusters.length - 1) total += letterSpacing;
  }
  return total;
}

function drawTextRun(ctx, method, text, x, y, letterSpacing) {
  const s = String(text || '');
  if (!s) return;
  if (!letterSpacing || Math.abs(letterSpacing) < 0.05) {
    ctx[method](s, x, y);
    return;
  }
  const clusters = segmentGraphemes(s, 'vi');
  let cx = x;
  for (let i = 0; i < clusters.length; i++) {
    ctx[method](clusters[i], cx, y);
    cx += ctx.measureText(clusters[i]).width + letterSpacing;
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function hexToRgba(hex, alpha01) {
  const norm = normalizeHexColor(hex) || '#000000';
  const n = parseInt(norm.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${clamp(alpha01, 0, 1).toFixed(3)})`;
}

export const VtpKit = Object.freeze({
  resolveStyle(params = {}, defaults = {}, { width = 1080, locale = 'vi', text = '' } = {}) {
    const p = params && typeof params === 'object' ? params : {};
    const d = defaults && typeof defaults === 'object' ? defaults : {};
    const isKm = locale === 'km' || KHMER_CHAR_RE.test(String(text || ''));

    const rawFont = String(p.font || d.font || 'Be Vietnam Pro').trim();
    const fontFamily = isKm ? resolveCanonicalKhmerFont(rawFont, p.kmFont || d.kmFont || 'Kantumruy Pro') : rawFont;

    const boldOpt = parseOptBool(p.bold);
    const baseWeight = Number(d.weight) || 800;
    const desiredWeight = boldOpt === true ? 800 : (boldOpt === false ? 400 : baseWeight);
    const fontWeight = resolveStaticFontWeight(fontFamily, desiredWeight, true);
    const fauxBoldStroke = boldOpt === true && fontWeight < 700 ? 1.6 : 0;

    const italicOpt = parseOptBool(p.italic);
    const fontStyle = (italicOpt !== null ? italicOpt : Boolean(d.italic)) ? 'italic' : 'normal';

    const fsOpt = clampOptNumber(p.fs ?? p.font_size ?? p.fontSize, 16, 240, 0);
    const baseFs = fsOpt !== null ? fsOpt : (Number(d.fontSize) || Math.round(width * 0.079));
    const fontSize = Math.max(20, Math.round(baseFs * (isKm ? 1.08 : 1)));

    const lhMul = clampDefNumber(p.lh, 0.45, 2.8, 1, 2);
    const baseLhRatio = Number(d.lineHeightRatio) || 1.28;
    const effLhRatio = isKm ? Math.max(1.54, baseLhRatio * lhMul) : Math.max(0.75, baseLhRatio * lhMul);
    const lineHeight = Math.round(fontSize * effLhRatio);

    const letterSpacing = isKm ? 0 : clampDefNumber(p.ls, -6, 30, Number(d.ls) || 0, 1);

    const wrapPct = clampOptNumber(p.wrap_w, 35, 96, 0) ?? Number(d.wrapW) ?? 86;
    const maxWidth = Math.max(180, Math.round(width * (wrapPct / 100)));

    const textColor = normalizeHexColor(p.tc) || normalizeHexColor(d.tc) || '#FFF1A6';
    const highlightColor = normalizeHexColor(p.hc) || normalizeHexColor(d.hc) || null;

    const sc = normalizeHexColor(p.sc) || normalizeHexColor(d.sc) || '#111827';
    const swOpt = clampOptNumber(p.sw, 0, 24, 1);
    const strokeOpt = parseOptBool(p.stroke_on);
    const hasStrokeOverride = strokeOpt !== null || swOpt !== null || Boolean(normalizeHexColor(p.sc));
    const strokeOn = strokeOpt !== null ? strokeOpt : (hasStrokeOverride ? (swOpt === null || swOpt > 0) : Boolean(d.strokeOn ?? (Number(d.sw) > 0)));
    const rawSw = swOpt !== null ? swOpt : (Number(d.sw) || (strokeOn ? 6 : 0));
    const strokeWidth = strokeOn ? (isKm ? Math.min(rawSw, Math.max(2, Math.round(fontSize * 0.14))) : rawSw) : 0;

    const bc = normalizeHexColor(p.bc) || normalizeHexColor(d.bc) || '#0B1020';
    const boOpt = clampOptNumber(p.bo, 0, 100, 0);
    const brOpt = clampOptNumber(p.br, 0, 36, 0);
    const boxOpt = parseOptBool(p.box);
    const hasBoxOverride = boxOpt !== null || boOpt !== null || brOpt !== null || Boolean(normalizeHexColor(p.bc));
    const boxOn = boxOpt !== null ? boxOpt : (hasBoxOverride ? (boOpt === null || boOpt > 0) : Boolean(d.boxOn));
    const boxOpacity = boOpt !== null ? boOpt : (Number.isFinite(Number(d.bo)) ? Number(d.bo) : 55);
    const boxRadius = brOpt !== null ? brOpt : (Number.isFinite(Number(d.br)) ? Number(d.br) : 18);

    return {
      isKm,
      fontFamily,
      fontWeight,
      fauxBoldStroke,
      fontStyle,
      fontSize,
      fontCss: `${fontStyle} ${fontWeight} ${fontSize}px "${fontFamily}"`,
      lineHeight,
      letterSpacing,
      maxWidth,
      textColor,
      highlightColor,
      strokeOn,
      strokeColor: sc,
      strokeWidth,
      boxOn,
      boxColor: bc,
      boxOpacity,
      boxRadius,
      padX: Math.round(fontSize * 0.42),
      padY: Math.round(fontSize * (isKm ? 0.30 : 0.24)),
    };
  },

  layoutLines(ctx, text, style) {
    const raw = String(text || '').normalize('NFC');
    if (!raw.trim()) return [];
    ctx.font = style.fontCss;
    const paragraphs = raw.split(/\r?\n/);
    const lines = [];
    const ls = style.letterSpacing || 0;
    const maxW = style.maxWidth || 920;

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;
      if (measureWithSpacing(ctx, trimmed, ls) <= maxW) {
        lines.push(trimmed);
        continue;
      }
      const tokens = style.isKm && typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter('km', { granularity: 'word' }).segment(trimmed)].map((s) => s.segment)
        : (style.isKm ? segmentGraphemes(trimmed, 'km') : trimmed.split(/(\s+)/).filter(Boolean));

      let cur = '';
      for (const tok of tokens) {
        const candidate = cur ? cur + tok : tok.replace(/^\s+/, '');
        if (!cur || measureWithSpacing(ctx, candidate, ls) <= maxW) {
          cur = candidate;
        } else {
          if (cur.trim()) lines.push(cur.trim());
          cur = tok.replace(/^\s+/, '');
        }
      }
      if (cur.trim()) lines.push(cur.trim());
    }
    return lines;
  },

  drawCaption(ctx, state, style, opts = {}) {
    const text = String(opts.text ?? state?.activeText ?? '').normalize('NFC');
    if (!text.trim()) return { lines: [], box: null };

    const x = Number.isFinite(Number(opts.x)) ? Number(opts.x) : 540;
    const y = Number.isFinite(Number(opts.y)) ? Number(opts.y) : 1210;

    ctx.save();
    ctx.font = style.fontCss;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const lines = VtpKit.layoutLines(ctx, text, style);
    if (!lines.length) {
      ctx.restore();
      return { lines: [], box: null };
    }

    const ls = style.letterSpacing || 0;
    const lineWidths = lines.map((ln) => measureWithSpacing(ctx, ln, ls));
    const maxLineW = Math.max(...lineWidths, 0);
    const totalH = lines.length * style.lineHeight;
    const topY = y - totalH / 2;

    let boxRect = null;
    if (style.boxOn && style.boxOpacity > 0) {
      const bx = x - maxLineW / 2 - style.padX;
      const by = topY - style.padY + (style.lineHeight - style.fontSize) * 0.25;
      const bw = maxLineW + style.padX * 2;
      const bh = totalH + style.padY * 2 - (style.lineHeight - style.fontSize) * 0.5;
      boxRect = { x: bx, y: by, w: bw, h: bh };
      ctx.save();
      ctx.fillStyle = hexToRgba(style.boxColor, style.boxOpacity / 100);
      drawRoundedRectPath(ctx, bx, by, bw, bh, style.boxRadius);
      ctx.fill();
      ctx.restore();
    }

    // Active highlight token (word or current revealed grapheme) when `hc` is enabled
    const activeWord = state?.word?.text ? String(state.word.text).normalize('NFC') : '';
    const revealedLen = state?.revealedText ? String(state.revealedText).normalize('NFC').length : 0;

    let charCursor = 0;
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      const lineW = lineWidths[li];
      const startX = x - lineW / 2;
      const lineY = topY + li * style.lineHeight + style.lineHeight / 2;

      const drawStroke = (seg, sx) => {
        if (style.strokeOn && style.strokeWidth > 0) {
          ctx.lineJoin = 'round';
          ctx.miterLimit = 2;
          ctx.lineWidth = style.strokeWidth * 2;
          ctx.strokeStyle = style.strokeColor;
          drawTextRun(ctx, 'strokeText', seg, sx, lineY, ls);
        }
      };

      const drawFill = (seg, sx, color) => {
        ctx.fillStyle = color;
        drawTextRun(ctx, 'fillText', seg, sx, lineY, ls);
        if (style.fauxBoldStroke > 0) {
          ctx.lineWidth = style.fauxBoldStroke;
          ctx.strokeStyle = color;
          drawTextRun(ctx, 'strokeText', seg, sx, lineY, ls);
        }
      };

      if (style.highlightColor && (activeWord || revealedLen > 0)) {
        // Split line into tokens so active spoken portion gets `style.highlightColor`
        const tokens = style.isKm
          ? segmentGraphemes(line, 'km')
          : line.split(/(\s+)/).filter(Boolean);
        let cx = startX;
        let tokPos = charCursor;
        for (const tok of tokens) {
          const isWordHit = activeWord && tok.trim() && tok.trim() === activeWord.trim();
          const isRevealHit = !activeWord && revealedLen > 0 && tokPos < revealedLen && tokPos + tok.length >= Math.max(1, revealedLen - 2);
          const col = (isWordHit || isRevealHit) ? style.highlightColor : style.textColor;
          drawStroke(tok, cx);
          drawFill(tok, cx, col);
          cx += measureWithSpacing(ctx, tok, ls) + (ls && tok.length ? ls : 0);
          tokPos += tok.length;
        }
      } else {
        drawStroke(line, startX);
        drawFill(line, startX, style.textColor);
      }
      charCursor += line.length + 1;
    }

    ctx.restore();
    return { lines, box: boxRect };
  },
});

/**
 * Single canonical sparse parameter merger for VTP templates (`templateDefaults -> savedPreset -> explicitOverrides`).
 * Omitted / undefined fields inherit lower layers; explicit `0`, `1`, `false` always override cleanly.
 */
export function resolveEffectiveVtpParams(templateDefaults = {}, savedPreset = null, explicitOverrides = null) {
  const out = {};
  const applyLayer = (layer, { isBase = false } = {}) => {
    if (!layer || typeof layer !== 'object') return;
    for (const key of Object.keys(layer)) {
      if (key === 'hasChanges' || key.startsWith('_')) continue;
      const val = layer[key];
      if (val === undefined || val === null) continue;
      // Ignore empty-string filler for `font` / `text` from legacy dense normalizers unless explicitly reset
      if (!isBase && val === '' && (key === 'font' || key === 'text' || key === 'anim')) continue;
      out[key] = val;
    }
  };
  applyLayer(templateDefaults, { isBase: true });
  applyLayer(savedPreset);
  applyLayer(explicitOverrides);
  for (const key of ['tc', 'hc', 'bc', 'sc']) {
    if (typeof out[key] === 'string' && /^[0-9a-f]{6}$/i.test(out[key])) {
      out[key] = '#' + out[key].toUpperCase();
    }
  }
  const rawFs = out.fs ?? out.font_size ?? out.fontSize;
  if (rawFs !== undefined && rawFs !== null && rawFs !== '') {
    const clampedFs = clampOptNumber(rawFs, 16, 240, 0);
    if (clampedFs !== null) out.fs = clampedFs;
  }
  return out;
}

export function drawVtpEffect({ canvas, item, plan, timeSec, effects }) {
  const effectId = item?.style?.vtpEffect;
  if (!effectId || !canvas) return false;
  if (!effects || !Object.hasOwn(effects, effectId)) {
    throw new Error('Unknown VTP effect ' + effectId);
  }
  const entry = effects[effectId];
  const drawFn = typeof entry === 'function' ? entry : entry?.draw;
  if (typeof drawFn !== 'function') {
    throw new Error('Invalid VTP effect entry ' + effectId);
  }
  const c = canvas.getContext('2d');
  const params = resolveEffectiveVtpParams(item.style?.params || {}, plan?.savedPreset || null, plan?.adj || null);
  const locale = plan?.locale || 'vi';
  const explicit = Boolean(plan?.explicit);
  let rows;
  if (explicit) {
    rows = plan.timelinePlan || plan.cues || [];
  } else if (typeof params.text === 'string' && params.text.trim()) {
    rows = buildTimelinePlan([{ start: 0.0, end: 3.6, text: params.text.trim() }], locale).cues;
  } else {
    rows = createDemoFixture(locale, item);
  }
  const time = explicit ? Number(timeSec || 0) : (Number(timeSec || 0) % 3.6);
  const state = resolveTimelineAt(rows, time);
  const hasKm = locale === 'km' || KHMER_CHAR_RE.test(String(state?.activeText || ''));
  if (hasKm && (!params.font || !KHMER_FONT_RE.test(String(params.font).trim()))) {
    params.font = resolveCanonicalKhmerFont(params.font, params.kmFont || 'Kantumruy Pro');
    params.ls = 0;
  }
  if (typeof c.setTransform === 'function') c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.save();
  try {
    const w = 1080;
    const h = Math.round((w * canvas.height) / Math.max(1, canvas.width));
    c.scale(canvas.width / w, canvas.height / h);
    c.translate(w * (0.5 + (Number(params.dx) || 0) / 100), h * (0.5 + (Number(params.dy) || 0) / 100));
    const sc = Number.isFinite(Number(params.scale)) ? Number(params.scale) : 1;
    c.scale(sc, sc);
    c.translate(-w / 2, -h / 2);
    const result = drawFn({
      ctx: c,
      width: w,
      height: h,
      time,
      state,
      params,
      locale: hasKm ? 'km' : locale,
      cues: explicit ? (plan.cues || []) : rows,
      kit: VtpKit,
      easeOut: (x) => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3,
    });
    if (result && typeof result.then === 'function') {
      throw new Error('VTP draw must be synchronous');
    }
  } finally {
    c.restore();
  }
  return true;
}

export const VtpRuntime = Object.freeze({
  version: UNIFIED_CORE_VERSION,
  seq: UNIFIED_CORE_SEQ,
  FAMILY_IDS,
  ENGINE_MANIFESTS,
  getEngineManifest,
  detectFamilyId,
  resolveCanonicalKhmerFont,
  Registry: VtpRegistry,
  Kit: VtpKit,
  prepareProjectPlan,
  prepareUnifiedPlan,
  renderUnifiedFrame,
  resolveEffectiveVtpParams,
  drawVtpEffect,
  buildCharTimeline,
  buildTimelinePlan,
  resolveTimelineAt,
  frameTimeUs,
  frameTimeSec,
  secToUs,
  usToSec,
  segmentGraphemes,
  createDemoFixture,
  normalizeSubtitleOverrides,
  normalizeAdventAdj,
  computeSilenceEnvelope,
});

export default VtpRuntime;

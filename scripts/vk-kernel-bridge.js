/**
 * VideoKit Native Kernel Bridge (`vk-kernel-bridge.js`)
 * Mounts VideoKit's unmodified `ReelsCanvasRenderer`, `ReelsSubtitleProcessor`,
 * `ReelsScrollTiming`, and `ReelsOverlay` for 100% lossless Web Preview.
 */
import {
  FONT_ZH_NAMES,
  formatFontLabelZh,
  formatFontShortZh,
  ensureFontLoaded,
  onAnyFontLoaded,
  mergeStyleWithOverrides,
  drawVnSubtitleFrame,
} from './vn-subtitle-renderer.js?v=8.2.23';
import {
  OVERLAY_ANIM_OPTIONS,
  OVERLAY_SCROLL_ANIM_OPTIONS,
  OVERLAY_CARD_ANIM_OPTIONS,
  OVERLAY_DECOR_ANIM_OPTIONS,
  extractOverlayDefaults,
  mergeOverlayWithOverrides,
  drawVnOverlayFrame,
  ensureOverlayFontsLoaded,
} from './vn-overlay-renderer.js?v=8.2.23';
import {
  FAMILY_IDS,
  detectFamilyId,
  getParamCapabilities,
  resolveMaria19Config,
  MARIA19_FONT_KEY_TO_FAMILY,
  normalizeOverrides,
  computeOverlayCycleDur,
  prepareOverlayLayersForRender,
} from './vn-style-merge.js?v=8.2.23';

export {
  FAMILY_IDS,
  detectFamilyId,
  getParamCapabilities,
  resolveMaria19Config,
  MARIA19_FONT_KEY_TO_FAMILY,
  normalizeOverrides,
  FONT_ZH_NAMES,
  formatFontLabelZh,
  formatFontShortZh,
  ensureFontLoaded,
  onAnyFontLoaded,
  OVERLAY_ANIM_OPTIONS,
  OVERLAY_SCROLL_ANIM_OPTIONS,
  OVERLAY_CARD_ANIM_OPTIONS,
  OVERLAY_DECOR_ANIM_OPTIONS,
  extractOverlayDefaults,
  mergeOverlayWithOverrides,
  ensureOverlayFontsLoaded,
};

const DESIGN_W = 1080;
const DESIGN_H = 1920;
const VN_WORDS_PER_SEC = 180 / 60;      // 3.0 words/sec
const KM_CHARS_PER_SEC = 105 / 8;       // 13.125 chars/sec
const DEFAULT_OV_PREVIEW_CYCLE = 7.5;

const SAMPLE_SRT_STANDARD_VI = [
  { start: 0.0, end: 1.67, text: 'Hãy giữ tâm bình an', _timeUnit: 'sec' },
  { start: 1.67, end: 3.33, text: 'Ánh nắng bình minh luôn', _timeUnit: 'sec' },
  { start: 3.33, end: 5.0, text: 'nâng đỡ cuộc đời bạn', _timeUnit: 'sec' },
];

const SAMPLE_SRT_MULTI_VI = [
  { start: 0.0, end: 1.67, text: 'Hãy giữ tâm bình an', _timeUnit: 'sec' },
  { start: 1.67, end: 3.33, text: 'Ánh nắng bình minh luôn', _timeUnit: 'sec' },
  { start: 3.33, end: 5.0, text: 'nâng đỡ cuộc đời bạn', _timeUnit: 'sec' },
  { start: 5.0, end: 6.67, text: 'Ánh sáng mở lối đi', _timeUnit: 'sec' },
];

let activePreviewLocale = 'vi';
let SAMPLE_SRT_STANDARD = SAMPLE_SRT_STANDARD_VI;
let SAMPLE_SRT_MULTI = SAMPLE_SRT_MULTI_VI;

export function setPreviewLocale(locale, sampleTexts = null) {
  activePreviewLocale = locale === 'km' ? 'km' : 'vi';
  if (activePreviewLocale === 'km' && sampleTexts) {
    if (Array.isArray(sampleTexts.subtitle_standard) && sampleTexts.subtitle_standard.length) {
      SAMPLE_SRT_STANDARD = sampleTexts.subtitle_standard;
    }
    if (Array.isArray(sampleTexts.subtitle_multi) && sampleTexts.subtitle_multi.length) {
      SAMPLE_SRT_MULTI = sampleTexts.subtitle_multi;
    }
  } else {
    SAMPLE_SRT_STANDARD = SAMPLE_SRT_STANDARD_VI;
    SAMPLE_SRT_MULTI = SAMPLE_SRT_MULTI_VI;
  }
  segCache.clear();
  ovPreparedCache.clear();
}

const MAX_SEG_CACHE_ENTRIES = 96;
const MAX_OV_PREPARED_CACHE_ENTRIES = 64;
const MAX_SCRATCH_CANVAS_SLOTS = 3;
// Pooled ReelsCanvasRenderer: each on-screen canvas owns a dedicated renderer (98%+ `_seCache` hits),
// released renderers are recycled through a bounded free list (max 16) to avoid allocation churn.
const MAX_FREE_RENDERERS = 16;
const MAX_ACTIVE_RENDERERS = 40;

const activeRendererMap = new Map();
const freeRenderers = [];
const baseStyleCache = new WeakMap();
const segCache = new Map();
const ovPreparedCache = new Map();
const styleObjUidMap = new WeakMap();
let nextStyleObjUid = 1;

// Bounded 3-slot shared offscreen scratch canvas pool with explicit 0x0 GPU texture eviction
const scratchCanvasPool = [];

export function acquireScratchCanvas(width, height) {
  const w = Math.max(1, Math.round(Number(width) || 1));
  const h = Math.max(1, Math.round(Number(height) || 1));
  for (let i = 0; i < scratchCanvasPool.length; i++) {
    const slot = scratchCanvasPool[i];
    if (!slot.inUse) {
      slot.inUse = true;
      if (slot.canvas.width !== w || slot.canvas.height !== h) {
        slot.canvas.width = w;
        slot.canvas.height = h;
      }
      return slot.canvas;
    }
  }
  if (typeof document === 'undefined') return null;
  if (scratchCanvasPool.length < MAX_SCRATCH_CANVAS_SLOTS) {
    const cvs = document.createElement('canvas');
    cvs.width = w;
    cvs.height = h;
    scratchCanvasPool.push({ canvas: cvs, inUse: true });
    return cvs;
  }
  // Pool saturated: recycle oldest slot (evict backing texture cleanly first)
  const oldest = scratchCanvasPool.shift();
  oldest.canvas.width = 0;
  oldest.canvas.height = 0;
  oldest.canvas.width = w;
  oldest.canvas.height = h;
  oldest.inUse = true;
  scratchCanvasPool.push(oldest);
  return oldest.canvas;
}

export function releaseScratchCanvas(canvas) {
  if (!canvas) return;
  for (let i = 0; i < scratchCanvasPool.length; i++) {
    if (scratchCanvasPool[i].canvas === canvas) {
      scratchCanvasPool[i].inUse = false;
      return;
    }
  }
}

export function evictScratchCanvasPool() {
  for (let i = 0; i < scratchCanvasPool.length; i++) {
    const cvs = scratchCanvasPool[i]?.canvas;
    if (cvs) {
      cvs.width = 0;
      cvs.height = 0;
    }
  }
  scratchCanvasPool.length = 0;
}

function lruGet(map, key) {
  if (!map.has(key)) return undefined;
  const val = map.get(key);
  map.delete(key);
  map.set(key, val);
  return val;
}

function lruSet(map, key, val, maxEntries) {
  if (map.has(key)) map.delete(key);
  map.set(key, val);
  while (map.size > maxEntries) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

function shrinkRendererSurfaces(renderer) {
  if (!renderer) return;
  try {
    if (typeof renderer.dispose === 'function') renderer.dispose();
  } catch {
    // dispose is best-effort
  }
  for (const key of ['_ambientLightingLayer', '_writingCursorMeasureCanvas', '_threeWordAlphaCanvas']) {
    const cvs = renderer[key];
    if (cvs && typeof cvs === 'object' && 'width' in cvs) {
      try {
        cvs.width = 0;
        cvs.height = 0;
      } catch {
        // ignore
      }
    }
    renderer[key] = null;
  }
  if (renderer._seCache) renderer._seCache = { key: null, img: null };
}

function detachRenderer(renderer) {
  renderer.canvas = null;
  renderer.ctx = null;
  renderer._contextSegments = null;
  renderer._rawContextSegmentsRef = null;
  if (renderer._seCache) renderer._seCache = { key: null, img: null };
  if (freeRenderers.length < MAX_FREE_RENDERERS) {
    freeRenderers.push(renderer);
  } else {
    shrinkRendererSurfaces(renderer);
  }
}

/**
 * Releases the dedicated ReelsCanvasRenderer slot bound to `canvas` (call when the card leaves the
 * viewport / unmounts). The renderer is detached and recycled into the bounded free pool.
 */
export function releaseCanvasRendererSlot(canvas) {
  if (!canvas) return;
  const renderer = activeRendererMap.get(canvas);
  if (!renderer) return;
  activeRendererMap.delete(canvas);
  detachRenderer(renderer);
}

function evictAllRendererOffscreenSurfaces() {
  for (const renderer of freeRenderers) shrinkRendererSurfaces(renderer);
  freeRenderers.length = 0;
  for (const renderer of activeRendererMap.values()) shrinkRendererSurfaces(renderer);
}

export function invalidatePreviewCaches(fontFamily = '') {
  const fam = String(fontFamily || '').trim();
  if (!fam) {
    segCache.clear();
    ovPreparedCache.clear();
    evictScratchCanvasPool();
    evictAllRendererOffscreenSurfaces();
    return;
  }
  const needle = `|${fam}|`;
  for (const key of Array.from(segCache.keys())) {
    if (key.includes(needle)) segCache.delete(key);
  }
  ovPreparedCache.clear();
}

function getStyleObjUid(obj) {
  if (!obj || typeof obj !== 'object') return '0';
  let uid = styleObjUidMap.get(obj);
  if (!uid) {
    uid = String(nextStyleObjUid++);
    styleObjUidMap.set(obj, uid);
  }
  return uid;
}

function getCanvasRenderer(canvas, ctx = null) {
  const existing = activeRendererMap.get(canvas);
  if (existing) {
    // LRU bump (Map preserves insertion order)
    activeRendererMap.delete(canvas);
    activeRendererMap.set(canvas, existing);
    const liveCtx = ctx || canvas.getContext('2d');
    if (existing.ctx !== liveCtx) existing.ctx = liveCtx;
    return existing;
  }
  if (typeof window.ReelsCanvasRenderer !== 'function') return null;

  let renderer = freeRenderers.pop();
  if (renderer) {
    renderer.canvas = canvas;
    renderer.ctx = ctx || canvas.getContext('2d');
  } else {
    renderer = new window.ReelsCanvasRenderer(canvas);
    if (ctx) renderer.ctx = ctx;
  }
  activeRendererMap.set(canvas, renderer);

  // Safety valve: callers that never release (e.g. detached canvases) cannot grow the map unbounded
  while (activeRendererMap.size > MAX_ACTIVE_RENDERERS) {
    const oldestCanvas = activeRendererMap.keys().next().value;
    if (oldestCanvas === undefined || oldestCanvas === canvas) break;
    const oldest = activeRendererMap.get(oldestCanvas);
    activeRendererMap.delete(oldestCanvas);
    if (oldest) detachRenderer(oldest);
  }
  return renderer;
}

export function buildVkSubtitleStyle(baseRaw = {}, adj = null) {
  const hasEngineDefaults = Boolean(window.ReelsStyleEngine?.DEFAULT_SUBTITLE_STYLE);
  if (!adj && hasEngineDefaults && baseRaw && typeof baseRaw === 'object') {
    const cached = baseStyleCache.get(baseRaw);
    if (cached) return cached;
  }
  const defStyle = window.ReelsStyleEngine?.DEFAULT_SUBTITLE_STYLE || {};
  const merged = mergeStyleWithOverrides(baseRaw, adj, defStyle);
  if (!adj && hasEngineDefaults && baseRaw && typeof baseRaw === 'object') {
    baseStyleCache.set(baseRaw, merged);
  }
  return merged;
}

function getPreviewSegments(style, customText = '', cues, duration, designW) {
  const proc = window.ReelsSubtitleProcessor;
  if (!proc?.srtToSegmentsWithWords || !proc?.smartSegmentation) return null;

  const isMulti = Boolean(
    style.scrolling_mode ||
    style.fullpage_typewriter ||
    String(style.anim_in_type || '').startsWith('rolling_')
  );
  const customCopy = typeof customText === 'string' ? customText.trim() : '';
  const key = [
    cues ? getStyleObjUid(cues) : 'demo', duration, designW,
    isMulti ? 'M' : 'S',
    customCopy,
    style.font_family || '',
    style.fontsize || 84,
    style.font_weight || 700,
    style.bold ? 1 : 0,
    style.italic ? 1 : 0,
    style.letter_spacing || 0,
    style.wrap_width_percent || 85,
    style.wrap_lines || 2,
    style.max_words_per_segment || 0,
    style.max_words_per_line || 0,
    style.anim_in_type || '',
    style.letter_jump_scale || '',
    style.word_pop_random_max_scale || '',
    style.word_pop_random_pulse_max_scale || '',
    style.box_padding_x ?? '',
    style.border_width ?? '',
    style.balanced_two_line_wrap ? 1 : 0,
    style.use_box ? 1 : 0,
    style.use_stroke !== false ? 1 : 0,
  ].join('|');

  const cachedSeg = lruGet(segCache, key);
  if (cachedSeg) return cachedSeg;

  let rawCues;
  if (cues) rawCues = cues;
  else if (customCopy) {
    const lines = customCopy.split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      rawCues = [{ start: 0.0, end: 5.0, text: lines[0] || customCopy, _timeUnit: 'sec' }];
    } else {
      const totalDur = Math.max(5.0, +(lines.length * 1.67).toFixed(2));
      const step = totalDur / lines.length;
      rawCues = lines.map((line, idx) => ({
        start: +(idx * step).toFixed(3),
        end: +((idx + 1) * step).toFixed(3),
        text: line,
        _timeUnit: 'sec',
      }));
    }
  } else {
    rawCues = isMulti ? SAMPLE_SRT_MULTI : SAMPLE_SRT_STANDARD;
  }
  const cycleDur = Math.max(1.0, Number(rawCues[rawCues.length - 1]?.end) || 5.0);
  const locked = rawCues.map(c => ({ ...c, text: c.text.replace(/(?<=\p{L})-(?=\p{L})/gu, '\uE01F') }));
  const withWords = proc.srtToSegmentsWithWords(locked);
  // Preserve authored sentence boundaries, while keeping the word-SRT grouping mode.
  const sentences = cues && locked.some(c=>/\s/.test(c.text.trim()) || c.words?.length>1);
  const segmented = sentences ? locked.flatMap(c=>{
    const source = c.words?.length ? [{...c, words:c.words.map(w=>({...w,word:w.word??w.text}))}] : proc.srtToSegmentsWithWords([c]);
    const parts=proc.smartSegmentation(source,style,designW,duration||cycleDur);
    return parts.map((part,i)=>({...part,start:i?Math.max(c.start,part.start):c.start,
      end:i===parts.length-1?c.end:Math.min(c.end,part.end)}));
  }) : proc.smartSegmentation(withWords, style, designW, duration || cycleDur);
  const restore = s => typeof s === 'string' ? s.replaceAll('\uE01F', '-') : s;
  for (const seg of segmented) {
    seg.text = restore(seg.text);
    if (seg.lines) seg.lines = seg.lines.map(restore);
    for (const word of seg.words || []) {
      if (word.word) word.word = restore(word.word);
      if (word.text) word.text = restore(word.text);
    }
  }
  const lt = window.ReelsLocaleText;
  const fullJoined = rawCues.map((c) => c.text).join('');
  const joiner = lt && typeof lt.getJoiner === 'function' ? lt.getJoiner(fullJoined) : ' ';
  const script = rawCues.map((c) => c.text).join(joiner);
  const entry = { segments: segmented, script, cycleDur };

  lruSet(segCache, key, entry, MAX_SEG_CACHE_ENTRIES);
  return entry;
}

export function drawVkSubtitlePreviewFrame(canvas, baseRaw, adj, elapsedSec, isStaticThumb = false, cues, duration) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const merged = buildVkSubtitleStyle(baseRaw, adj);
  const customText = typeof adj?.text === 'string' ? adj.text.trim() : '';

  const renderer = getCanvasRenderer(canvas, ctx);
  const segBundle = getPreviewSegments(merged, customText, cues, duration, DESIGN_W);
  if (!renderer || !segBundle || !segBundle.segments?.length) {
    drawVnSubtitleFrame(ctx, W, H, customText ? { ...merged, text: customText } : merged, elapsedSec);
    return;
  }

  const isStaticMode = merged.anim_in_type === 'none';
  const renderStyle = isStaticMode
    ? { ...merged, anim_in_type: 'none', anim_in_duration: 0, anim_out_type: 'none', anim_out_duration: 0 }
    : merged;
  const vStyle = typeof window.getWritingVisualStyle === 'function'
    ? window.getWritingVisualStyle(renderStyle)
    : renderStyle;

  const cycleDur = Math.max(1.0, Number(segBundle.cycleDur) || 5.0);
  const loopT = cues ? elapsedSec : isStaticThumb
    ? Math.min(cycleDur * 0.55, 2.8)
    : (Math.max(0, Number(elapsedSec) || 0) % cycleDur);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  try {
    if (W !== DESIGN_W || H !== DESIGN_H) {
      ctx.scale(W / DESIGN_W, H / DESIGN_H);
    }

    if (vStyle.global_mask_enabled && Number(vStyle.global_mask_opacity ?? 0.5) > 0) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, Number(vStyle.global_mask_opacity ?? 0.5)));
      ctx.fillStyle = vStyle.global_mask_color || '#000000';
      ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
      ctx.restore();
    }

    renderer.renderAmbientLightingBase?.(vStyle, DESIGN_W, DESIGN_H);

    const hasKinetic = vStyle.anim_in_type === 'kinetic_glow_stack'
      && typeof renderer.renderKineticGlowBackdrop === 'function';
    if (hasKinetic) {
      renderer.renderKineticGlowBackdrop(vStyle, DESIGN_W, DESIGN_H);
    }

    const segments = segBundle.segments;
    renderer.setContextSegments(segments, segBundle.script);

    let activeSeg = segments.find((seg) => loopT >= (seg.start || 0) && loopT < (seg.end || 0));
    if (!activeSeg && !cues && segments.length > 0) {
      let best = segments[0];
      for (const seg of segments) {
        if ((seg.start || 0) <= loopT) best = seg;
      }
      activeSeg = best;
    }

    if (activeSeg) {
      renderer.renderSubtitle(vStyle, activeSeg, loopT, DESIGN_W, DESIGN_H, false, hasKinetic);
    }
  } finally {
    ctx.restore();
  }
}

function getPreparedOverlayLayers(mergedStyleObj, adjKey, customText = '', cues, duration) {
  const cachedOv = lruGet(ovPreparedCache, adjKey);
  if (cachedOv) return cachedOv;
  const { layers: basePrepared, cycleDur: ovCycle } = prepareOverlayLayersForRender(mergedStyleObj, {
    customText,
    defaultCycle: DEFAULT_OV_PREVIEW_CYCLE,
    bodyDuration: duration || undefined,
    hasSpeechSegments: Boolean(cues?.length),
  });
  let prepared = basePrepared;

  if (window.ReelsScrollTiming?.renderingOverlay) {
    prepared = prepared.map((ov) =>
      window.ReelsScrollTiming.renderingOverlay(ov, cues ? { segments: cues } : null, { bodyDuration: duration || ovCycle })
    );
  }

  if (cues) for (const ov of prepared) {
    if (ov.type === 'scroll' && !ov._taskSegments) Object.defineProperty(ov, '_taskSegments', { value: cues, configurable:true });
  }
  const bundle = { layers: prepared, cycleDur: duration || ovCycle };
  lruSet(ovPreparedCache, adjKey, bundle, MAX_OV_PREPARED_CACHE_ENTRIES);
  return bundle;
}

export function drawVkOverlayPreviewFrame(canvas, baseStyleObj, adj, elapsedSec, fontsMap = null, cues, duration) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  if (fontsMap) ensureOverlayFontsLoaded(baseStyleObj, fontsMap);

  if (!window.ReelsOverlay?.drawOverlay) {
    const merged = mergeOverlayWithOverrides(baseStyleObj, adj);
    drawVnOverlayFrame(ctx, W, H, merged, elapsedSec, fontsMap);
    return;
  }

  const cacheKey = JSON.stringify([getStyleObjUid(baseStyleObj), adj, cues && getStyleObjUid(cues), duration]);
  let ovBundle = lruGet(ovPreparedCache, cacheKey);
  if (!ovBundle) {
    const customText = cues ? cues.map(c=>c.text).join('\n') : (adj?.text || '').trim();
    const already = baseStyleObj._adjMerged || baseStyleObj.layers?.some(l=>l && ('_overlayAnim' in l || '_textScale' in l));
    const merged = already ? baseStyleObj : mergeOverlayWithOverrides(baseStyleObj, adj);
    ovBundle = getPreparedOverlayLayers(merged, cacheKey, customText, cues, duration);
  }
  const taskOverlays = ovBundle.layers || [];
  const ovCycle = Math.max(2.0, Number(ovBundle.cycleDur) || DEFAULT_OV_PREVIEW_CYCLE);

  const isStatic = adj?.anim === 'none';
  const loopT = cues ? elapsedSec : isStatic ? Math.min(2.4, ovCycle * 0.45) : (Math.max(0, Number(elapsedSec) || 0) % ovCycle);

  const sorted = taskOverlays
    .filter((ov) => ov && !ov.disabled)
    .slice()
    .sort((a, b) => (Number(a.z_index) || 0) - (Number(b.z_index) || 0));
  const middleOvs = sorted.filter((ov) => ov.type === 'decor');
  const regularOvs = sorted.filter((ov) => ov.type !== 'decor');

  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  if (W !== DESIGN_W || H !== DESIGN_H) {
    ctx.scale(W / DESIGN_W, H / DESIGN_H);
  }

  for (const group of [middleOvs, regularOvs]) {
    for (const ov of group) {
      ov._allOverlays = taskOverlays;
      const ovStart = parseFloat(ov.start || 0);
      const ovEnd = parseFloat(ov.end || 9999);
      if (loopT >= ovStart && (ov.type === 'scroll' || loopT < ovEnd)) {
        ov._selected = false;
        ov._exporting = true;
        ov._exportDuration = ovCycle;
        window.ReelsOverlay.drawOverlay(ctx, ov, loopT, DESIGN_W, DESIGN_H);
      }
    }
  }

  ctx.restore();
}

/**
 * Unified Engine Entry unifying all 5 rendering families:
 *   - `vk-standard`
 *   - `vk-ae`
 *   - `vk-overlay`
 *   - `advent-classic`
 *   - `noel-family`
 * Uses canonical override normalization from `vn-style-merge.js` (unified-core aligned).
 */
export function renderUnifiedPreviewFrame(canvas, itemOrStyle, adj = null, elapsedSec = 0, opts = {}) {
  if (!canvas || !itemOrStyle || canvas.width <= 0 || canvas.height <= 0) return false;
  const familyId = opts?.familyId || detectFamilyId(itemOrStyle);
  const normAdj = adj && typeof adj === 'object' ? normalizeOverrides(adj) : null;
  const effectiveAdj = normAdj && normAdj.hasChanges ? normAdj : null;
  const isStatic = Boolean(opts?.isStatic);
  const lang = opts?.lang || activePreviewLocale || 'vi';
  const styleObj = itemOrStyle?.style && typeof itemOrStyle.style === 'object'
    ? itemOrStyle.style
    : itemOrStyle;

  if (familyId === FAMILY_IDS.ADVENT_CLASSIC || familyId === FAMILY_IDS.NOEL_FAMILY) {
    const advent = typeof window !== 'undefined' ? window.Advent : null;
    if (!advent || typeof advent.draw !== 'function') return false;
    advent.draw(canvas, styleObj, isStatic ? 1.62 : Math.max(0, Number(elapsedSec) || 0), lang, effectiveAdj ?? undefined);
    return true;
  }

  if (familyId === FAMILY_IDS.VK_OVERLAY) {
    drawVkOverlayPreviewFrame(canvas, styleObj, effectiveAdj, isStatic ? 2.6 : elapsedSec, opts?.fontsMap ?? null);
    return true;
  }

  if (familyId === FAMILY_IDS.VK_STANDARD || familyId === FAMILY_IDS.VK_AE) {
    const baseRaw = styleObj?.raw_style_params && typeof styleObj.raw_style_params === 'object'
      ? styleObj.raw_style_params
      : styleObj;
    drawVkSubtitlePreviewFrame(canvas, baseRaw, effectiveAdj, elapsedSec, isStatic);
    return true;
  }

  return false;
}

export const UnifiedEngine = Object.freeze({
  VERSION: '9.0.0',
  FAMILY_IDS,
  detectFamilyId,
  getParamCapabilities,
  normalizeOverrides,
  buildVkSubtitleStyle,
  renderFrame: renderUnifiedPreviewFrame,
  drawSubtitle: drawVkSubtitlePreviewFrame,
  drawOverlay: drawVkOverlayPreviewFrame,
  invalidateCaches: invalidatePreviewCaches,
  acquireScratchCanvas,
  releaseScratchCanvas,
  evictScratchCanvasPool,
  releaseCanvasRendererSlot,
  setPreviewLocale,
  listFamilies: () => [
    FAMILY_IDS.VK_STANDARD,
    FAMILY_IDS.VK_AE,
    FAMILY_IDS.VK_OVERLAY,
    FAMILY_IDS.ADVENT_CLASSIC,
    FAMILY_IDS.NOEL_FAMILY,
  ],
  getCacheStats: () => ({
    segCacheSize: segCache.size,
    segCacheCap: MAX_SEG_CACHE_ENTRIES,
    ovPreparedCacheSize: ovPreparedCache.size,
    ovPreparedCacheCap: MAX_OV_PREPARED_CACHE_ENTRIES,
    scratchPoolSize: scratchCanvasPool.length,
    scratchPoolCap: MAX_SCRATCH_CANVAS_SLOTS,
    activeRenderers: activeRendererMap.size,
    freeRenderers: freeRenderers.length,
    freeRendererCap: MAX_FREE_RENDERERS,
  }),
});

if (typeof window !== 'undefined') {
  window.UnifiedEngine = UnifiedEngine;
}

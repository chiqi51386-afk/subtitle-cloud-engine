/**
 * 越南语字幕库 — Single Source of Truth Style Merge & Font Variant Classifier
 * Shared identically by:
 *   1. Web Browser Preview (`public/vn-subtitle-renderer.js`, `public/vn-overlay-renderer.js`, `public/vk-kernel-bridge.js`)
 *   2. Node Headless Skia CLI (`public/vn_sub_render.mjs`)
 *   3. Cloudflare Worker Backend (`src/worker.js`)
 *
 * Pure ES Module — zero DOM globals, zero Node built-ins.
 */

import { effectMetas } from './vtp-extensions.mjs';

export const VIRTUAL_W = 1080;
export const VIRTUAL_H = 1920;

export const FAMILY_IDS = Object.freeze({
  VK_STANDARD: 'vk-standard',
  VK_AE: 'vk-ae',
  VK_OVERLAY: 'vk-overlay',
  ADVENT_CLASSIC: 'advent-classic',
  NOEL_FAMILY: 'noel-family',
  MARIA19: 'maria19',
  ELEMENT: 'element',
});

/**
 * Resolve which Unified Core family handles a given catalog item / style object.
 */
export function detectFamilyId(itemOrStyle) {
  if (!itemOrStyle || typeof itemOrStyle !== 'object') return FAMILY_IDS.VK_STANDARD;
  const style = itemOrStyle.style && typeof itemOrStyle.style === 'object'
    ? itemOrStyle.style
    : itemOrStyle;

  if (style.engine === 'maria19' || style.sub_engine === 'maria19' || itemOrStyle.kind === 'combo' || /^(?:K?T)-/i.test(String(itemOrStyle.id || ''))) {
    return FAMILY_IDS.MARIA19;
  }

  const kind = String(itemOrStyle.kind || '').trim().toLowerCase();
  const idStr = String(itemOrStyle.id || '').trim().toUpperCase();
  if (kind === 'element' || idStr.startsWith('E-')) {
    return FAMILY_IDS.ELEMENT;
  }

  if (
    style.schema === 'universal-overlay-style/1.0' &&
    Array.isArray(style.layers) &&
    style.layers.length > 0 &&
    style.engine !== 'advent-1'
  ) {
    return FAMILY_IDS.VK_OVERLAY;
  }

  if (
    style.engine === 'advent-1' ||
    style.sub_engine === 'noel-family' ||
    style.sub_engine === 'noel-type' ||
    Boolean(style.noel_vi || style.noel_km) ||
    Boolean(style.selection || style.advent)
  ) {
    const adv = style.advent && typeof style.advent === 'object' ? style.advent : style;
    const sel = String(adv.selection || '');
    const fam = String(adv.family || style.family || style.sub_engine || '');
    if (
      fam === 'noel' ||
      fam === 'noel-family' ||
      fam === 'noel-type' ||
      /^(DN|RN|NF|RF|FN)/i.test(sel) ||
      Boolean(adv.noel_cfg || adv.family_cfg || style.noel_vi || style.noel_km)
    ) {
      return FAMILY_IDS.NOEL_FAMILY;
    }
    return FAMILY_IDS.ADVENT_CLASSIC;
  }

  if (kind === 'overlay' || idStr.startsWith('O-') || Array.isArray(style.layers)) {
    return FAMILY_IDS.VK_OVERLAY;
  }

  const raw = style.raw_style_params && typeof style.raw_style_params === 'object'
    ? style.raw_style_params
    : style;
  if (
    style.ae_mode ||
    style.ae_preset ||
    raw.ae_mode ||
    raw.ae_preset ||
    raw.kinetic_glow_stack ||
    String(raw.anim_in_type || '').startsWith('ae_') ||
    raw.anim_in_type === 'kinetic_glow_stack' ||
    (raw.mixed_layout && raw.mixed_layout !== 'none')
  ) {
    return FAMILY_IDS.VK_AE;
  }

  return FAMILY_IDS.VK_STANDARD;
}

/**
 * Parameter Capability Matrix for InspectorDialog so users never touch a dead slider.
 * Returns top-level booleans (`font, bold, italic, scale, dx, dy, lh, ls, tc, hc, stroke,
 * box, ov_w, ov_h, wrap_w, fade, anim, text`) plus `family`, `capabilities`, `reasons`, and `ranges`.
 */
export function getParamCapabilities(item, opts = {}) {
  const family = detectFamilyId(item);
  const style = item?.style && typeof item.style === 'object' ? item.style : (item || {});
  const layers = Array.isArray(style.layers) ? style.layers.filter((l) => l && !l.disabled) : [];

  const caps = {
    font: true,
    bold: true,
    italic: true,
    fs: false,
    scale: true,
    dx: true,
    dy: true,
    lh: true,
    ls: true,
    tc: true,
    hc: true,
    stroke: true,
    box: true,
    ov_w: false,
    ov_h: false,
    wrap_w: true,
    fade: false,
    anim: true,
    text: true,
  };
  const reasons = {};

  const resolveActiveFont = () => {
    const raw = opts?.activeFont
      || item?.adjustments?.font
      || style?.params?.font
      || style?.raw_style_params?.font_family
      || (layers.find((l) => l.type === 'scroll' || l.type === 'textcard')?.font_family)
      || style?.font
      || item?.font_family
      || '';
    const key = String(raw).trim();
    return MARIA19_FONT_KEY_TO_FAMILY[key] || key;
  };

  const finalizeCaps = (resolvedFamily) => {
    const activeFont = resolveActiveFont();
    const fontSingleWeight = Boolean(activeFont && isSingleWeightStaticFont(activeFont));
    if (opts?.respectSingleWeightFont && caps.bold && fontSingleWeight) {
      caps.bold = false;
      reasons.bold = `当前字体（${activeFont}）仅含单字重静态文件，切换可变/多字重字体（如 League Spartan）可调粗细`;
    }
    return {
      ...caps,
      family: resolvedFamily,
      activeFont,
      fontSingleWeight,
      capabilities: { ...caps },
      reasons,
      ranges: { lh: { min: 0.55, max: 2.4, step: 0.05 } },
    };
  };

  // Self-declared VTP Extension capability contract (inverts control: template meta is the source of truth)
  if (style.vtpEffect) {
    const meta = style.vtpMeta || effectMetas?.[style.vtpEffect] || null;
    if (Array.isArray(meta?.params)) {
      const declared = new Set(meta.params);
      for (const k of Object.keys(caps)) {
        caps[k] = declared.has(k);
        if (!caps[k]) reasons[k] = `VTP 模板 ${style.vtpEffect} 未声明此参数`;
      }
    } else {
      caps.fs = false;
      caps.ov_w = false;
      caps.ov_h = false;
      caps.fade = false;
      caps.anim = false;
      reasons.ov_w = '仅滚动字幕覆层支持容器宽调节';
      reasons.ov_h = '仅滚动字幕覆层支持容器高调节';
      reasons.fade = '仅滚动字幕覆层支持上下羽化';
      reasons.anim = 'VTP 扩展动效由脚本自身控制';
    }
    return {
      ...finalizeCaps('vtp-extension'),
      defaults: meta?.defaults || null,
    };
  }

  if (family === FAMILY_IDS.MARIA19) {
    const m19Code = String(style.maria_code || style.code || style.selection || '').trim().toUpperCase();
    const isCurvedO01 = m19Code === 'O01';
    caps.font = true;
    caps.bold = true;
    caps.italic = true;
    caps.scale = true;
    caps.dx = true;
    caps.dy = true;
    caps.lh = true;
    caps.ls = true;
    caps.tc = true;
    caps.hc = true;
    caps.stroke = true;
    caps.wrap_w = true;
    caps.text = true;
    caps.box = !isCurvedO01;
    caps.ov_w = false;
    caps.ov_h = false;
    caps.fade = false;
    caps.anim = false;
    if (isCurvedO01) {
      reasons.box = '弧形文字排版分支 (O01) 不绘制矩形文字底板';
    }
    reasons.ov_w = '仅滚动字幕覆层支持容器宽调节';
    reasons.ov_h = '仅滚动字幕覆层支持容器高调节';
    reasons.fade = '仅滚动字幕覆层支持上下羽化';
    reasons.anim = '组合模板动效轨迹由原设计内核锁定';
  } else if (family === FAMILY_IDS.ELEMENT) {
    for (const k of Object.keys(caps)) {
      caps[k] = k === 'scale' || k === 'dx' || k === 'dy';
      if (!caps[k]) reasons[k] = '预渲染透明层已烘焙，不可修改';
    }
  } else if (family === FAMILY_IDS.VK_OVERLAY) {
    const hasScroll = layers.some((l) => l.type === 'scroll');
    const hasTextCard = layers.some((l) => l.type === 'textcard' || l.type === 'text');
    const hasText = hasScroll || hasTextCard || layers.length === 0;
    caps.font = hasText;
    caps.bold = hasText;
    caps.italic = hasText;
    caps.scale = hasText;
    caps.lh = hasText;
    caps.ls = hasText;
    caps.tc = hasText;
    caps.hc = hasScroll;
    caps.stroke = hasText;
    caps.box = hasText;
    caps.ov_w = true;
    caps.ov_h = true;
    caps.wrap_w = false;
    caps.fade = hasScroll;
    caps.anim = true;
    caps.text = hasText;
    reasons.wrap_w = '滚动/卡片覆层由容器宽度 (ov_w) 控制换行';
    if (!hasScroll) {
      reasons.hc = '当前覆层不含高亮滚动轨道';
      reasons.fade = '仅滚动字幕覆层支持上下羽化';
    }
    if (!hasText) {
      for (const k of ['font', 'bold', 'italic', 'scale', 'lh', 'ls', 'tc', 'stroke', 'box', 'text']) {
        reasons[k] = '当前覆层为纯装饰图元，无文本层';
      }
    }
  } else if (family === FAMILY_IDS.VK_AE) {
    caps.ov_w = false;
    caps.ov_h = false;
    caps.fade = false;
    caps.anim = false;
    reasons.ov_w = '仅滚动字幕覆层支持容器宽调节';
    reasons.ov_h = '仅滚动字幕覆层支持容器高调节';
    reasons.fade = '仅滚动字幕覆层支持上下羽化';
    reasons.anim = 'AE 特效预设已烘焙专属动效曲线';
  } else if (family === FAMILY_IDS.ADVENT_CLASSIC) {
    caps.bold = true;
    caps.italic = true;
    caps.box = true;
    caps.ov_w = false;
    caps.ov_h = false;
    caps.fade = false;
    caps.anim = false;
    reasons.ov_w = '仅滚动字幕覆层支持容器宽调节';
    reasons.ov_h = '仅滚动字幕覆层支持容器高调节';
    reasons.fade = '仅滚动字幕覆层支持上下羽化';
    reasons.anim = 'Advent 电影引擎动效由模板内核锁定';
  } else if (family === FAMILY_IDS.NOEL_FAMILY) {
    caps.bold = false;
    caps.italic = false;
    caps.ls = false;
    caps.box = false;
    caps.ov_w = false;
    caps.ov_h = false;
    caps.wrap_w = false;
    caps.fade = false;
    caps.anim = false;
    reasons.bold = 'Noel 引擎字重由模板烘焙锁定';
    reasons.italic = 'Noel 引擎字形由模板烘焙锁定';
    reasons.ls = 'Noel 引擎字距由矢量排版锁定';
    reasons.box = 'Noel 引擎不使用文字底框';
    reasons.ov_w = '仅滚动字幕覆层支持容器宽调节';
    reasons.ov_h = '仅滚动字幕覆层支持容器高调节';
    reasons.wrap_w = 'Noel 引擎按短语块自动分块换行';
    reasons.fade = '仅滚动字幕覆层支持上下羽化';
    reasons.anim = 'Noel 引擎动效由模板内核锁定';
  } else {
    // vk-standard
    reasons.ov_w = '仅滚动字幕覆层支持容器宽调节';
    reasons.ov_h = '仅滚动字幕覆层支持容器高调节';
    reasons.fade = '仅滚动字幕覆层支持上下羽化';
  }

  return finalizeCaps(family);
}

export const MARIA19_FONT_KEY_TO_FAMILY = Object.freeze({
  Be: 'Be Vietnam Pro',
  BeBlack: 'Be Vietnam Pro',
  MontBlack: 'Montserrat',
  Lora: 'Lora',
  Anton: 'Anton',
  Khmer: 'Noto Sans Khmer',
  Battambang: 'Battambang',
  Kantum: 'Kantumruy Pro',
});

/**
 * Canonical Maria19 (Noel.js) config resolver shared across Browser Preview and Node Skia CLI.
 * Translates unified overrides (`font`, `scale`, `dx`, `dy`, `bo`, `text`) cleanly with zero drift.
 */
export function autoSplitMaria19SrtCues(srtCues, code = '', lang = 'vi') {
  if (!Array.isArray(srtCues) || !srtCues.length) return [];
  const isKm = lang === 'km';
  const maxChars = isKm ? 20 : 24;
  const maxWords = isKm ? 6 : 5;
  const out = [];

  for (const rawCue of srtCues) {
    if (!rawCue || !rawCue.text) continue;
    const text = String(rawCue.text).replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const start = Number(rawCue.start) || 0;
    const end = Math.max(start + 0.05, Number(rawCue.end) || start + 0.5);

    let tokens;
    if (isKm && typeof Intl !== 'undefined' && Intl.Segmenter) {
      tokens = [...new Intl.Segmenter('km', { granularity: 'word' }).segment(text)]
        .map((s) => s.segment)
        .filter((s) => s.trim().length > 0);
    } else if (isKm) {
      tokens = Array.from(text);
    } else {
      tokens = text.split(/\s+/).filter(Boolean);
    }

    if (tokens.length <= maxWords && text.length <= maxChars) {
      out.push({ ...rawCue, start, end, text });
      continue;
    }

    // Keep original timed words attached to their own text and timestamps.
    if (rawCue.words?.length) {
      out.push({ ...rawCue, start, end, text });
      continue;
    }
    const gap = isKm ? '' : ' ';
    const estChunks = Math.max(
      2,
      Math.ceil(text.length / (isKm ? 16 : 20)),
      Math.ceil(tokens.length / (isKm ? 5 : 4))
    );
    const chunkCount = Math.min(tokens.length, estChunks);
    const chunks = [];
    let idx = 0;
    for (let ci = 0; ci < chunkCount; ci++) {
      const remTokens = tokens.length - idx;
      const remChunks = chunkCount - ci;
      const take = Math.max(1, Math.ceil(remTokens / remChunks));
      const slice = tokens.slice(idx, idx + take);
      idx += take;
      const chunkText = slice.join(gap).trim();
      if (chunkText) chunks.push(chunkText);
    }
    if (chunks.length <= 1) {
      out.push({ ...rawCue, start, end, text });
      continue;
    }

    const totalWeight = chunks.reduce((s, c) => s + Math.max(1, c.length), 0);
    let cursor = start;
    const totalDur = Math.max(0.05 * chunks.length, end - start);
    for (let ci = 0; ci < chunks.length; ci++) {
      const w = Math.max(1, chunks[ci].length);
      const subEnd = ci === chunks.length - 1 ? end : Math.min(end, cursor + (totalDur * w) / totalWeight);
      out.push({
        start: Math.round(cursor * 1000) / 1000,
        end: Math.round(Math.max(cursor + 0.05, subEnd) * 1000) / 1000,
        text: chunks[ci],
      });
      cursor = subEnd;
    }
  }
  return out;
}

export function resolveMaria19Config(styleObj = {}, adj = null, locale = 'vi', noelApi = null, opts = {}) {
  const st = styleObj && typeof styleObj === 'object' ? styleObj : {};
  const lang = locale === 'km' ? 'km' : 'vi';
  const code = String(st.maria_code || st.code || st.selection || 'H01').trim().toUpperCase();
  const baseCfg = noelApi?.config ? noelApi.config(code, lang) : {
    code,
    lang,
    font: lang === 'km' ? 'Battambang' : 'Be',
    parts: [],
    lines: lang === 'km' ? ['ឱព្រះយេស៊ូ'] : ['Bình an'],
    beat: 1.5,
    size: 1,
    opacity: 0.49,
    roll: /^H/i.test(code),
    year: 2027,
    layer: 'all',
  };
  const cfg = {
    ...baseCfg,
    ...(st.layer ? { layer: st.layer } : {}),
    ...(Array.isArray(st.parts) ? { parts: st.parts.slice() } : {}),
    ...(Number.isFinite(Number(st.beat)) ? { beat: Number(st.beat) } : {}),
    ...(Number.isFinite(Number(st.size)) ? { size: Number(st.size) } : {}),
    ...(Number.isFinite(Number(st.opacity)) ? { opacity: Number(st.opacity) } : {}),
    ...(st.roll !== undefined ? { roll: Boolean(st.roll) } : {}),
    ...(Number.isFinite(Number(st.year)) ? { year: Number(st.year) } : {}),
    ...(Array.isArray(st.lines) && st.lines.length ? { lines: st.lines.slice() } : {}),
    ...(st.font ? { font: st.font } : {}),
    lang,
  };
  const a = adj && typeof adj === 'object' ? adj : {};
  if (a.font && String(a.font).trim()) {
    cfg.font = String(a.font).trim();
  }
  const scaleFactor = Number.isFinite(Number(a.scale)) && Number(a.scale) > 0 ? Number(a.scale) : 1;
  cfg.size = clamp(Math.round((Number(cfg.size) || 1) * scaleFactor * 1000) / 1000, 0.6, 1.6);
  cfg.dx = Number.isFinite(Number(a.dx)) ? clamp(Number(a.dx), -50, 50) : 0;
  cfg.dy = Number.isFinite(Number(a.dy)) ? clamp(Number(a.dy), -50, 50) : 0;
  const tcHex = normalizeHexColor(a.tc);
  if (tcHex) cfg.tc = tcHex;
  const hcHex = normalizeHexColor(a.hc);
  if (hcHex) cfg.hc = hcHex;
  const strokeOn = parseOptBool(a.stroke_on);
  if (strokeOn !== null) cfg.strokeOn = strokeOn;
  const scHex = normalizeHexColor(a.sc);
  if (scHex) cfg.sc = scHex;
  if (a.sw != null && a.sw !== '' && Number.isFinite(Number(a.sw))) {
    cfg.sw = clamp(Math.round(Number(a.sw) * 10) / 10, 0, 24);
  }
  const boldOpt = parseOptBool(a.bold);
  if (boldOpt !== null) cfg.bold = boldOpt;
  const italicOpt = parseOptBool(a.italic);
  if (italicOpt !== null) cfg.italic = italicOpt;
  if (a.ls != null && a.ls !== '' && Number.isFinite(Number(a.ls))) {
    cfg.ls = clamp(Math.round(Number(a.ls) * 10) / 10, -6, 30);
  }
  if (a.lh != null && a.lh !== '' && Number.isFinite(Number(a.lh))) {
    cfg.lh = clamp(Math.round(Number(a.lh) * 100) / 100, 0.55, 2.4);
  }
  if (a.wrap_w != null && a.wrap_w !== '' && Number.isFinite(Number(a.wrap_w))) {
    const rawW = Number(a.wrap_w);
    const ratio = rawW <= 1.2 ? rawW : (rawW / 85);
    cfg.wrapW = clamp(Math.round(ratio * 1000) / 1000, 0.5, 1.15);
  }
  const bcHex = normalizeHexColor(a.bc);
  if (bcHex) cfg.bc = bcHex;
  if (a.br != null && a.br !== '' && Number.isFinite(Number(a.br))) {
    cfg.br = clamp(Math.round(Number(a.br)), 0, 28);
  }
  if (cfg.roll) {
    if (a.box === 0 || a.box === false || a.box === '0') {
      cfg.opacity = 0;
    } else if (a.bo !== undefined && a.bo !== null && a.bo !== '' && Number.isFinite(Number(a.bo))) {
      cfg.opacity = clamp(Number(a.bo) / 100, 0, 0.95);
    }
  } else {
    const boxOpt = parseOptBool(a.box);
    if (boxOpt !== null) cfg.boxOn = boxOpt;
    if (a.bo !== undefined && a.bo !== null && a.bo !== '' && Number.isFinite(Number(a.bo))) {
      cfg.bo = clamp(Math.round(Number(a.bo)), 0, 100);
    }
  }
  const srtCues = Array.isArray(opts?.srtCues) ? opts.srtCues.filter((c) => c && c.text) : null;
  const srtLines = Array.isArray(opts?.srtLines) ? opts.srtLines.filter(Boolean) : null;
  if (srtCues && srtCues.length) {
    const splitCues = autoSplitMaria19SrtCues(srtCues, code, lang);
    cfg.lines = splitCues.map((c) => c.text);
    cfg.srtCues = splitCues;
  } else if (srtLines && srtLines.length) {
    cfg.lines = srtLines;
    if (Number(opts.outputDuration) > 0) {
      cfg.beat = clamp(Math.round((Number(opts.outputDuration) / srtLines.length) * 100) / 100, 0.28, 3.0);
    }
  } else if (typeof a.text === 'string' && a.text.trim()) {
    const customLines = a.text.replace(/\r\n?/g, '\n').split(/\n+/).map((s) => s.trim()).filter(Boolean);
    if (customLines.length) cfg.lines = customLines;
  }
  return cfg;
}

export const AE_SCROLL_MODES = new Set([
  'ae_dof_karaoke_scroll',
  'ae_word_bounce_scroll',
  'ae_3d_drum_scroll',
  'ae_spark_quill_scroll',
  'ae_ribbon_track_scroll',
  'left_apple_lyric_scroll',
  'karaoke_flame_blade',
  'capsule_word_jump_scroll',
  'drum_3d_cylinder_scroll',
  'brush_highlighter_scroll',
  'stagger_side_glide_scroll',
  'laser_underline_bounce',
  'torn_paper_ribbon_scroll',
  'neon_quill_spark_scroll',
  'cinema_dual_focus_scroll',
]);

export const ALLOWED_ANIM_MODES = new Set([
  'default', 'fade', 'pop', 'slide_up', 'slide_down', 'slide_left', 'slide_right',
  'blur_sharp', 'zoom_bounce', 'typewriter', 'zoom_typewriter', 'char_wave', 'char_wave_pop',
  'char_bounce', 'char_drop_bounce', 'char_float_up', 'char_pop_elastic', 'char_squash_bounce',
  'char_center_spread', 'char_mist_blur_dissolve', 'letter_jump', 'box_wipe', 'pulse', 'feather_wipe', 'speech_feather_wipe',
  'holy_glow', 'floating', 'underline_sweep', 'bullet_reveal', 'metronome', 'flash_highlight',
  'scatter_pop', 'word_pop_random', 'word_pop_random_pulse', 'word_random_position',
  'three_word_focus_stack', 'line_focus', 'kinetic_glow_stack',
  'rolling_quill_karaoke', 'rolling_rainbow_karaoke',
  'scroll_sync', 'scroll_tw', 'focus_flow',
  'particle_morph_gold', 'extruded_3d_gold', 'extruded_3d_flip', 'saber_light_trace', 'liquid_molten_gold',
  'magnetic_wave_karaoke', 'gold_foil_emboss_card', 'motion_blur_whip_slam', 'underline_brush_draw',
  'sticker_word_zoom',
  'aura_cloud_glow', 'neon_flip_bloom', 'whip_streak_sticker', 'gold_bar_editorial_pop', 'word_stack_radiant',
  'ae_jelly_cascade', 'ae_split_curtain', 'ae_swing_drop', 'ae_prism_wave',
  'ae_magnetic_karaoke', 'ae_whip_slam', 'ae_gold_sweep', 'ae_saber_glow', 'ae_holy_rays',
  'ae_brush_reveal', 'ae_3d_extrude', 'ae_particle_sparkle',
  'fb_whip_blur_sticker', 'fb_cloud_feather_wipe',
  ...AE_SCROLL_MODES,
  'none',
]);

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Proxy-safe deep clone helper.
 * Svelte 5 `$state` wraps objects in ES Proxies which throw `DataCloneError` on native `structuredClone`.
 * Uses fast native `structuredClone` first and transparently falls back to recursive plain cloning.
 */
export function safeDeepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Fall through to Proxy-safe recursive plain clone
    }
  }
  return _clonePlainRecursive(value, seen);
}

function _clonePlainRecursive(value, seen) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (Array.isArray(value)) {
    const arr = new Array(value.length);
    seen.set(value, arr);
    for (let i = 0; i < value.length; i++) {
      arr[i] = _clonePlainRecursive(value[i], seen);
    }
    return arr;
  }
  if (value instanceof Map) {
    const map = new Map();
    seen.set(value, map);
    value.forEach((v, k) => {
      map.set(_clonePlainRecursive(k, seen), _clonePlainRecursive(v, seen));
    });
    return map;
  }
  if (value instanceof Set) {
    const set = new Set();
    seen.set(value, set);
    value.forEach((v) => {
      set.add(_clonePlainRecursive(v, seen));
    });
    return set;
  }
  try {
    const out = {};
    seen.set(value, out);
    for (const key of Object.keys(value)) {
      out[key] = _clonePlainRecursive(value[key], seen);
    }
    return out;
  } catch {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return { ...value };
    }
  }
}

export function normalizeHexColor(hex, fallback = null) {
  const m = String(hex || '').trim().match(/^#?([0-9a-fA-F]{6})$/);
  return m ? `#${m[1].toUpperCase()}` : fallback;
}

export function normalizeHexBare(hex) {
  const m = String(hex || '').replace('#', '').trim().match(/^([0-9a-fA-F]{6})$/);
  return m ? m[1].toUpperCase() : null;
}

export function parseOptBool(v) {
  if (typeof v === 'boolean') return v;
  if (v === 1 || v === '1' || v === 'true') return true;
  if (v === 0 || v === '0' || v === 'false') return false;
  return null;
}

/**
 * Canonical override normalizer shared across Worker, Web UI, and CLI.
 */
export function normalizeOverrides(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const font = String(r.font || '').trim();
  const scale = r.scale != null && r.scale !== '' && Number.isFinite(Number(r.scale))
    ? clamp(Math.round(Number(r.scale) * 100) / 100, 0.3, 2.0)
    : 1;
  const rawFsInput = r.fs ?? r.font_size ?? r.fontSize;
  const fsVal = rawFsInput != null && rawFsInput !== '' && Number.isFinite(Number(rawFsInput))
    ? clamp(Math.round(Number(rawFsInput)), 16, 240)
    : null;
  const dx = r.dx != null && r.dx !== '' && Number.isFinite(Number(r.dx))
    ? clamp(Math.round(Number(r.dx) * 10) / 10, -50, 50)
    : 0;
  const dy = r.dy != null && r.dy !== '' && Number.isFinite(Number(r.dy))
    ? clamp(Math.round(Number(r.dy) * 10) / 10, -50, 50)
    : 0;
  const posX = r.pos_x != null && r.pos_x !== '' && Number.isFinite(Number(r.pos_x))
    ? clamp(Math.round(Number(r.pos_x) * 1000) / 1000, 0.08, 0.92)
    : null;
  const posY = r.pos_y != null && r.pos_y !== '' && Number.isFinite(Number(r.pos_y))
    ? clamp(Math.round(Number(r.pos_y) * 1000) / 1000, 0.08, 0.92)
    : null;
  const alignRaw = String(r.align || '').trim().toLowerCase();
  const align = ['center', 'left', 'right', 'smart_left_center'].includes(alignRaw) ? alignRaw : '';
  const wrapW = r.wrap_w != null && r.wrap_w !== '' && Number.isFinite(Number(r.wrap_w))
    ? clamp(Math.round(Number(r.wrap_w) <= 1.2 && Number(r.wrap_w) > 0 ? Number(r.wrap_w) * 100 : Number(r.wrap_w)), 35, 100)
    : null;
  const wrapLines = r.wrap_lines != null && r.wrap_lines !== '' && Number.isFinite(Number(r.wrap_lines))
    ? clamp(Math.round(Number(r.wrap_lines)), 1, 5)
    : null;
  const maxWords = r.max_words != null && r.max_words !== '' && Number.isFinite(Number(r.max_words))
    ? clamp(Math.round(Number(r.max_words)), 1, 12)
    : null;
  const tc = normalizeHexBare(r.tc);
  const hc = normalizeHexBare(r.hc);
  const lh = r.lh != null && r.lh !== '' && Number.isFinite(Number(r.lh))
    ? clamp(Math.round(Number(r.lh) * 100) / 100, 0.45, 2.8)
    : 1;
  const ls = r.ls != null && r.ls !== '' && Number.isFinite(Number(r.ls))
    ? clamp(Math.round(Number(r.ls) * 10) / 10, -6, 30)
    : 0;
  const bold = parseOptBool(r.bold);
  const italic = parseOptBool(r.italic);
  const ovW = r.ov_w != null && r.ov_w !== '' && Number.isFinite(Number(r.ov_w))
    ? clamp(Math.round(Number(r.ov_w) * 100) / 100, 0.4, 1.35)
    : 1;
  const ovH = r.ov_h != null && r.ov_h !== '' && Number.isFinite(Number(r.ov_h))
    ? clamp(Math.round(Number(r.ov_h) * 100) / 100, 0.3, 1.6)
    : 1;
  const featherOn = parseOptBool(r.feather_on);
  const featherTopOn = parseOptBool(r.feather_top_on);
  const featherBottomOn = parseOptBool(r.feather_bottom_on);
  const strokeOn = parseOptBool(r.stroke_on);
  const sw = r.sw != null && r.sw !== '' && Number.isFinite(Number(r.sw))
    ? clamp(Math.round(Number(r.sw) * 10) / 10, 0, 24)
    : null;
  const sc = normalizeHexBare(r.sc);
  const box = r.box === undefined || r.box === null || r.box === ''
    ? null
    : (r.box === 1 || r.box === true || r.box === '1' ? 1 : 0);
  const boxStyle = String(r.box_style || 'connected_pill').trim();
  const bc = normalizeHexBare(r.bc);
  const bo = r.bo !== undefined && r.bo !== null && r.bo !== '' && Number.isFinite(Number(r.bo))
    ? clamp(Math.round(Number(r.bo)), 0, 100)
    : null;
  const br = r.br != null && r.br !== '' && Number.isFinite(Number(r.br))
    ? clamp(Math.round(Number(r.br)), 0, 36)
    : null;
  const animCand = String(r.anim || 'default').trim();
  const anim = ALLOWED_ANIM_MODES.has(animCand) ? animCand : 'default';
  const aeScrollCand = String(r.ae_scroll_mode || '').trim();
  const aeScrollMode = AE_SCROLL_MODES.has(aeScrollCand) ? aeScrollCand : '';
  const textRaw = typeof r.text === 'string'
    ? r.text.replace(/\r\n?/g, '\n').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim()
    : '';
  const text = textRaw.length > 500 ? textRaw.slice(0, 500) : textRaw;

  const hasChanges = Boolean(
    font || bold !== null || italic !== null || fsVal !== null || scale !== 1 || dx !== 0 || dy !== 0 ||
    posX !== null || posY !== null || align || wrapW !== null || wrapLines !== null || maxWords !== null ||
    tc !== null || hc !== null || lh !== 1 || ls !== 0 ||
    ovW !== 1 || ovH !== 1 || featherOn !== null || featherTopOn !== null || featherBottomOn !== null ||
    strokeOn !== null || sw !== null || sc !== null ||
    box !== null || bc !== null || bo !== null || br !== null || anim !== 'default' || aeScrollMode || text
  );

  const res = {
    font,
    ...(bold !== null ? { bold } : {}),
    ...(italic !== null ? { italic } : {}),
    ...(fsVal !== null ? { fs: fsVal } : {}),
    scale, dx, dy, lh, ls,
    ...(posX !== null ? { pos_x: posX } : {}),
    ...(posY !== null ? { pos_y: posY } : {}),
    ...(align ? { align } : {}),
    ...(wrapW !== null ? { wrap_w: wrapW } : {}),
    ...(wrapLines !== null ? { wrap_lines: wrapLines } : {}),
    ...(maxWords !== null ? { max_words: maxWords } : {}),
    ...(tc !== null ? { tc } : {}),
    ...(hc !== null ? { hc } : {}),
    ...(ovW !== 1 ? { ov_w: ovW } : {}),
    ...(ovH !== 1 ? { ov_h: ovH } : {}),
    ...(featherOn !== null ? { feather_on: featherOn } : {}),
    ...(featherTopOn !== null ? { feather_top_on: featherTopOn } : {}),
    ...(featherBottomOn !== null ? { feather_bottom_on: featherBottomOn } : {}),
    stroke_on: strokeOn, sw, sc, box, box_style: boxStyle, bc, bo, br, anim,
    ...(aeScrollMode ? { ae_scroll_mode: aeScrollMode } : {}),
    ...(text ? { text } : {}),
    hasChanges,
  };
  // Attach non-enumerable sparse view of explicitly provided keys so VTP & Worker never clobber template defaults
  const hasRaw = (k) => Object.prototype.hasOwnProperty.call(r, k) && r[k] !== undefined && r[k] !== null && r[k] !== '';
  const sparse = {};
  for (const k of [
    'font', 'bold', 'italic', 'fs', 'scale', 'dx', 'dy', 'pos_x', 'pos_y', 'align',
    'wrap_w', 'wrap_lines', 'max_words', 'tc', 'hc', 'lh', 'ls', 'ov_w', 'ov_h',
    'feather_on', 'feather_top_on', 'feather_bottom_on', 'stroke_on', 'sw', 'sc',
    'box', 'box_style', 'bc', 'bo', 'br', 'anim', 'ae_scroll_mode', 'text',
  ]) {
    if (!hasRaw(k)) continue;
    const v = res[k];
    if (v !== undefined && v !== null && (k !== 'font' || v !== '')) {
      sparse[k] = v;
    } else if (k === 'ov_w') {
      sparse[k] = ovW;
    } else if (k === 'ov_h') {
      sparse[k] = ovH;
    }
  }
  Object.defineProperty(res, '_sparse', { value: sparse, enumerable: false, configurable: true });
  return res;
}

/**
 * Sparse override normalizer — preserves key presence so omitted fields inherit template defaults
 * while explicit `0`, `1`, `false` values are preserved losslessly across Web, Workbench, Worker, and Linux CLI.
 */
export function normalizeSparseOverrides(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const has = (k) => Object.prototype.hasOwnProperty.call(r, k) && r[k] !== undefined && r[k] !== null && r[k] !== '';
  const full = normalizeOverrides(r);
  const out = {};

  if (has('font') && full.font) out.font = full.font;
  if (has('bold') && full.bold !== undefined) out.bold = full.bold;
  if (has('italic') && full.italic !== undefined) out.italic = full.italic;
  if ((has('fs') || has('font_size') || has('fontSize')) && full.fs !== undefined) out.fs = full.fs;
  if (has('scale')) out.scale = full.scale;
  if (has('dx')) out.dx = full.dx;
  if (has('dy')) out.dy = full.dy;
  if (has('pos_x') && full.pos_x !== undefined) out.pos_x = full.pos_x;
  if (has('pos_y') && full.pos_y !== undefined) out.pos_y = full.pos_y;
  if (has('align') && full.align) out.align = full.align;
  if (has('wrap_w') && full.wrap_w !== undefined) out.wrap_w = full.wrap_w;
  if (has('wrap_lines') && full.wrap_lines !== undefined) out.wrap_lines = full.wrap_lines;
  if (has('max_words') && full.max_words !== undefined) out.max_words = full.max_words;
  if (has('tc') && full.tc !== undefined) out.tc = full.tc;
  if (has('hc') && full.hc !== undefined) out.hc = full.hc;
  if (has('lh')) out.lh = full.lh;
  if (has('ls')) out.ls = full.ls;
  if (has('ov_w')) out.ov_w = full.ov_w ?? 1;
  if (has('ov_h')) out.ov_h = full.ov_h ?? 1;
  if (has('feather_on') && full.feather_on !== undefined) out.feather_on = full.feather_on;
  if (has('feather_top_on') && full.feather_top_on !== undefined) out.feather_top_on = full.feather_top_on;
  if (has('feather_bottom_on') && full.feather_bottom_on !== undefined) out.feather_bottom_on = full.feather_bottom_on;
  if (has('stroke_on') && full.stroke_on !== null) out.stroke_on = full.stroke_on;
  if (has('sw') && full.sw !== null) out.sw = full.sw;
  if (has('sc') && full.sc !== null) out.sc = full.sc;
  if (has('box') && full.box !== null) out.box = full.box;
  if (has('box_style') && full.box_style) out.box_style = full.box_style;
  if (has('bc') && full.bc !== null) out.bc = full.bc;
  if (has('bo') && full.bo !== null) out.bo = full.bo;
  if (has('br') && full.br !== null) out.br = full.br;
  if (has('anim')) out.anim = full.anim;
  if (has('ae_scroll_mode') && full.ae_scroll_mode) out.ae_scroll_mode = full.ae_scroll_mode;
  if (has('text') && full.text) out.text = full.text;
  return out;
}

export const STATIC_SINGLE_WEIGHT_MAP = Object.freeze({
  'arimo': 700,
  'asap condensed': 700,
  'barlow condensed': 700,
  'be vietnam pro': 700,
  'fira sans': 700,
  'fredoka': 700,
  'lato': 700,
  'liberationsans': 700,
  'liberation sans': 700,
  'lora': 700,
  'montserrat': 700,
  'open sans': 700,
  'oswald': 700,
  'roboto': 700,
  'rowdies': 700,
  'koh santepheap': 700,
  'battambang': 700,
  'suwannaphum': 700,
  'content': 700,
  'alfa slab one': 400,
  'allura': 400,
  'anton': 400,
  'bad script': 400,
  'calistoga': 400,
  'carattere': 400,
  'fjalla one': 400,
  'francois one': 400,
  'great vibes': 400,
  'lobster': 400,
  'pacifico': 400,
  'pinyon script': 400,
  'prata': 400,
  'road rage': 400,
  'tapestry': 400,
  'yeseva one': 400,
  'moul': 400,
  'moulpali': 400,
  'metal': 400,
  'odor mean chey': 400,
  'preahvihear': 400,
  'koulen': 400,
  'bayon': 400,
  'dangrek': 400,
  'kdam thmor pro': 400,
  'konkhmer sleokchher': 400,
  'bokor': 400,
  'siemreap': 400,
  'chenla': 400,
  'khmer': 400,
  'taprom': 400,
  'freehand': 400,
  'fasthand': 400,
  'angkor': 400,
});

/**
 * Clamp requested weight for single-TTF static font families so Skia never synthesizes faux-bold
 * or resolves a mismatched system weight while Browser uses its single registered TTF.
 */
export function isSingleWeightStaticFont(fontFamily) {
  const fam = String(fontFamily || '').split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
  return Boolean(fam && Object.prototype.hasOwnProperty.call(STATIC_SINGLE_WEIGHT_MAP, fam));
}

export function resolveStaticFontWeight(fontFamily, requestedWeight, clampUpperOnly = false) {
  const fam = String(fontFamily || '').split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
  if (fam && Object.prototype.hasOwnProperty.call(STATIC_SINGLE_WEIGHT_MAP, fam)) {
    const targetW = STATIC_SINGLE_WEIGHT_MAP[fam];
    if (clampUpperOnly) {
      const n = parseInt(requestedWeight, 10);
      return Number.isFinite(n) && n <= targetW ? n : targetW;
    }
    return targetW;
  }
  return requestedWeight;
}

/**
 * Unified Subtitle Style Merger — Single Source of Truth for BOTH Browser Preview & Node Skia CLI.
 * Preserves 100% of existing S-* style parameters while applying user/preset overrides identically.
 */
export function mergeSubtitleStyleWithOverrides(baseRaw = {}, adj = null, defaultStyle = null) {
  const p = defaultStyle ? { ...defaultStyle, ...baseRaw } : { ...baseRaw };
  if (defaultStyle) {
    p.box_connected = baseRaw?.box_connected === true;
  }
  if (p.font_weight !== undefined) {
    p.font_weight = resolveStaticFontWeight(p.font_family || p.font, p.font_weight, true);
  }
  const basePresetLhRaw = Number(p.line_height_scale);
  const basePresetLh = Number.isFinite(basePresetLhRaw) && basePresetLhRaw > 0
    ? clamp(basePresetLhRaw, 0.55, 2.4)
    : 1;
  if (basePresetLh !== 1 && p._lh_scale == null) {
    p._lh_scale = basePresetLh;
  }
  if (!adj || (adj.hasChanges === false)) return p;

  const scale = Number.isFinite(Number(adj.scale)) && Number(adj.scale) > 0
    ? clamp(Number(adj.scale), 0.3, 2.0)
    : 1;

  if (adj.font) p.font_family = String(adj.font).trim();

  const boldOpt = parseOptBool(adj.bold);
  if (boldOpt !== null) {
    p.bold = boldOpt;
    p.font_weight = resolveStaticFontWeight(p.font_family || p.font, boldOpt ? 800 : 400, true);
  } else if (p.font_weight !== undefined) {
    p.font_weight = resolveStaticFontWeight(p.font_family || p.font, p.font_weight, true);
  }
  const italicOpt = parseOptBool(adj.italic);
  if (italicOpt !== null) {
    p.italic = italicOpt;
  }

  if (scale !== 1) {
    p.fontsize = Math.round((Number(p.fontsize) || 84) * scale);
    if (p.border_width) p.border_width = Number(p.border_width) * scale;
    if (p.box_padding_x != null) p.box_padding_x = Number(p.box_padding_x) * scale;
    if (p.box_padding_y != null) p.box_padding_y = Number(p.box_padding_y) * scale;
    if (p.box_radius != null) p.box_radius = Number(p.box_radius) * scale;
    if (p.line_spacing != null && Number(p.line_spacing) > 4) {
      p.line_spacing = Number(p.line_spacing) * scale;
    }
  }

  // Composition X / Y (identical [0.08, 0.92] bounds in both Web & CLI)
  if (adj.pos_x != null && adj.pos_x !== '' && Number.isFinite(Number(adj.pos_x))) {
    p.pos_x = clamp(Number(adj.pos_x), 0.08, 0.92);
  } else if (adj.dx != null && adj.dx !== '' && Number.isFinite(Number(adj.dx)) && Number(adj.dx) !== 0) {
    const baseX = Number.isFinite(Number(p.pos_x)) ? Number(p.pos_x) : 0.5;
    p.pos_x = clamp(baseX + Number(adj.dx) / 100, 0.08, 0.92);
  }

  if (adj.pos_y != null && adj.pos_y !== '' && Number.isFinite(Number(adj.pos_y))) {
    p.pos_y = clamp(Number(adj.pos_y), 0.08, 0.92);
  } else if (adj.dy != null && adj.dy !== '' && Number.isFinite(Number(adj.dy)) && Number(adj.dy) !== 0) {
    const baseY = Number.isFinite(Number(p.pos_y)) ? Number(p.pos_y) : 0.7;
    p.pos_y = clamp(baseY + Number(adj.dy) / 100, 0.08, 0.92);
  }

  // Alignment & line-wrapping constraints
  if (adj.align) {
    const a = String(adj.align).trim().toLowerCase();
    if (['center', 'left', 'right', 'smart_left_center'].includes(a)) {
      p.text_align = a;
    }
  }
  if (adj.wrap_w != null && adj.wrap_w !== '' && Number.isFinite(Number(adj.wrap_w))) {
    p.wrap_width_percent = clamp(Math.round(Number(adj.wrap_w)), 35, 96);
  }
  if (adj.wrap_lines != null && adj.wrap_lines !== '' && Number.isFinite(Number(adj.wrap_lines))) {
    p.wrap_lines = clamp(Math.round(Number(adj.wrap_lines)), 1, 5);
  }
  if (adj.max_words != null && adj.max_words !== '' && Number.isFinite(Number(adj.max_words))) {
    p.max_words_per_line = clamp(Math.round(Number(adj.max_words)), 1, 12);
  }

  // Primary text color (tc) & highlight color (hc)
  const tcHex = normalizeHexColor(adj.tc);
  if (tcHex) {
    p.color_text = tcHex;
    p.text_gradient_enabled = false;
    // Clear baked per-line color palettes so explicit user `tc` override always wins (restores when `tc` is cleared)
    p.ph_line_colors = '';
    p.line_colors = '';
    if (p.tw_revealed_text_color) p.tw_revealed_text_color = tcHex;
    if (p.fullpage_typewriter_body_color) p.fullpage_typewriter_body_color = tcHex;
    if (p.fullpage_typewriter_title_color) p.fullpage_typewriter_title_color = tcHex;
  }
  const hcHex = normalizeHexColor(adj.hc);
  if (hcHex) {
    p.color_high = hcHex;
    p.high_gradient_enabled = false;
    if (p.highlight_color) p.highlight_color = hcHex;
  }

  // Stroke override (unified inference: stroke_on ?? (sw != null || sc ? true : null))
  const scHex = normalizeHexColor(adj.sc);
  const swNum = adj.sw != null && adj.sw !== '' && Number.isFinite(Number(adj.sw)) ? Number(adj.sw) : null;
  const parsedStrokeOn = parseOptBool(adj.stroke_on);
  const effStrokeOn = parsedStrokeOn !== null
    ? parsedStrokeOn
    : ((swNum !== null || scHex !== null) ? true : null);

  if (effStrokeOn !== null) {
    p.use_stroke = effStrokeOn;
    p.stroke = effStrokeOn;
    p.fullpage_typewriter_body_stroke_enabled = effStrokeOn;
    p.fullpage_typewriter_title_stroke_enabled = effStrokeOn;
    if (effStrokeOn) {
      if (!(Number(p.opacity_outline) > 20)) p.opacity_outline = 255;
      p.tw_revealed_stroke_opacity = 1.0;
      if (swNum !== null) {
        const effSw = Math.max(1, swNum) * scale;
        p.border_width = effSw;
        p.stroke_width = effSw;
        p.fullpage_typewriter_body_stroke_width = effSw;
        p.fullpage_typewriter_title_stroke_width = effSw;
        if (p.stroke_expand_enabled && !scHex) {
          p.stroke_expand_step = Math.max(1.5, Math.round(effSw * 0.75 * 10) / 10);
        }
      } else if (!(Number(p.border_width) > 0) && !p.stroke_expand_enabled) {
        p.border_width = 5 * scale;
        p.stroke_width = 5 * scale;
      }
      if (scHex) {
        p.color_outline = scHex;
        p.stroke_color = scHex;
        p.tw_revealed_stroke_color = scHex;
        p.fullpage_typewriter_body_stroke_color = scHex;
        p.fullpage_typewriter_title_stroke_color = scHex;
        p.stroke_expand_enabled = false;
        p.outline_gradient_enabled = false;
      }
    } else {
      p.border_width = 0;
      p.stroke_width = 0;
      p.opacity_outline = 0;
      p.stroke_expand_enabled = false;
      p.outline_gradient_enabled = false;
      p.extrude_3d_enabled = false;
      p.dynamic_box_stroke = false;
      p.tw_revealed_stroke_opacity = 0;
      p.tw_unrevealed_stroke_opacity = 0;
    }
  }

  // Background box override
  const bcHex = normalizeHexColor(adj.bc);
  const boNum = adj.bo !== undefined && adj.bo !== null && adj.bo !== '' && Number.isFinite(Number(adj.bo)) ? clamp(Number(adj.bo), 0, 100) : null;
  const brNum = adj.br != null && adj.br !== '' && Number.isFinite(Number(adj.br)) ? clamp(Number(adj.br), 0, 36) : null;
  const boxOpt = adj.box === null || adj.box === undefined || adj.box === ''
    ? null
    : (adj.box === 1 || adj.box === true || adj.box === '1');

  if (boxOpt !== null) {
    p.use_box = boxOpt;
    p.bg_enabled = boxOpt;
    p.fullpage_typewriter_body_box_enabled = boxOpt;
    p.fullpage_typewriter_title_box_enabled = boxOpt;
    if (!boxOpt) {
      p.box_wipe_enabled = false;
      if (p.anim_in_type === 'box_wipe') p.anim_in_type = 'fade';
      p.dynamic_box = false;
      p.adv_bg_enabled = false;
    } else {
      if (!(Number(p.box_padding_x) >= 10)) p.box_padding_x = Math.round(20 * scale);
      if (!(Number(p.box_padding_y) >= 6)) p.box_padding_y = Math.round(12 * scale);
      if (!baseRaw?.use_box && p.box_adaptive_width === undefined) p.box_adaptive_width = true;
      if (!(Number(p.opacity_bg) > 15)) p.opacity_bg = 217;
    }
  }

  if (p.use_box) {
    if (boNum !== null) {
      const op255 = Math.round((boNum / 100) * 255);
      p.opacity_bg = op255;
      p.bg_opacity = boNum / 100;
      p.fullpage_typewriter_body_box_opacity = op255;
      p.fullpage_typewriter_title_box_opacity = op255;
      if (p.dynamic_box) p.opacity_high_bg = op255;
    }
    if (brNum !== null) {
      const radPx = brNum * scale;
      p.box_radius = radPx;
      p.bg_radius = radPx;
      if (p.dynamic_box) p.dynamic_radius = radPx;
      if (p.box_brush_style && p.box_brush_style !== 'rect' && p.box_brush_style !== 'none') {
        p.box_brush_style = 'rect';
      }
    }
    if (bcHex) {
      p.color_bg = bcHex;
      p.bg_color = bcHex;
      p.fullpage_typewriter_body_box_color = bcHex;
      p.fullpage_typewriter_title_box_color = bcHex;
      p.bg_gradient_enabled = false;
      p.adv_bg_gradient_enabled = false;
      p.box_transition_enabled = false;
      if (p.box_brush_style && p.box_brush_style !== 'rect') {
        p.box_brush_color_mode = 'tint';
      }
      if (p.dynamic_box && !baseRaw?.use_box) {
        p.color_high_bg = bcHex;
      }
    }
  }

  // Animation override (unified between Web & CLI — clears conflicting special modes & guarantees anim_in_duration)
  if (adj.anim && adj.anim !== 'default') {
    p.anim_in_type = adj.anim;
    p.box_wipe_enabled = adj.anim === 'box_wipe';
    p.mixed_layout = 'none';
    p.fullpage_typewriter = false;
    p.scrolling_mode = false;
    if (adj.anim === 'none') {
      p.anim_in_duration = 0;
      p.anim_out_type = 'none';
      p.anim_out_duration = 0;
    } else {
      p.anim_in_duration = Math.max(Number(p.anim_in_duration) || 0, 0.45);
      if (adj.anim === 'box_wipe' && !p.use_box) {
        p.use_box = true;
        p.box_adaptive_width = true;
        if (!(Number(p.opacity_bg) > 15)) p.opacity_bg = 220;
        if (!(Number(p.box_padding_x) >= 10)) p.box_padding_x = 22;
        if (!(Number(p.box_padding_y) >= 6)) p.box_padding_y = 12;
      }
      if (adj.anim === 'word_pop_random') {
        p.word_pop_random_min_scale = Number(p.word_pop_random_min_scale) || 0.72;
        p.word_pop_random_max_scale = Math.max(1.38, Number(p.word_pop_random_max_scale) || 1.48);
        if (adj.wrap_w == null && (!p.wrap_width_percent || p.wrap_width_percent > 80)) {
          p.wrap_width_percent = 80;
        }
      }
    }
  }

  // Line height: apply BOTH VideoKit native `line_spacing` AND `_lh_scale` identically
  if (adj.lh != null && adj.lh !== '' && Number(adj.lh) !== 1) {
    const lhVal = Number(adj.lh);
    if (Number.isFinite(lhVal) && lhVal > 0) {
      const clampedLh = clamp(lhVal, 0.55, 2.4);
      const effLh = clamp(basePresetLh * clampedLh, 0.55, 2.4);
      p._lh_scale = effLh;
      const curLs = Number(p.line_spacing);
      if (curLs > 0 && curLs <= 4) {
        p.line_spacing = Math.round(curLs * clampedLh * 100) / 100;
      } else {
        const baseLs = Number.isFinite(curLs) ? curLs : 28;
        p.line_spacing = clampedLh < 1
          ? Math.round(baseLs * clampedLh)
          : Math.round(Math.max(12, baseLs) * clampedLh);
      }
    }
  }

  // Letter spacing
  if (adj.ls != null && adj.ls !== '' && Number(adj.ls) !== 0) {
    const lsVal = Number(adj.ls);
    if (Number.isFinite(lsVal)) {
      p.letter_spacing = (Number(p.letter_spacing) || 0) + lsVal;
    }
  }

  return p;
}

/**
 * Unified Overlay (`O-*`) Style Merger — Single Source of Truth for Browser Preview, Worker & CLI.
 */
export function mergeOverlayStyleWithOverrides(styleObj, adj = null) {
  let src = styleObj;
  if (typeof src === 'string') {
    try { src = JSON.parse(src); } catch { src = {}; }
  }
  if (!src || typeof src !== 'object') src = {};

  const out = {
    ...src,
    canvas: src.canvas ? { ...src.canvas } : { width: VIRTUAL_W, height: VIRTUAL_H },
    layers: Array.isArray(src.layers) ? src.layers.map((l) => (l && typeof l === 'object' ? { ...l } : l)) : [],
  };

  // Always propagate preset JSON `line_height_scale` (top-level or per-layer) into `lay._lh_scale` (0.55..2.4)
  const topPresetLhRaw = Number(src.line_height_scale);
  const topPresetLh = Number.isFinite(topPresetLhRaw) && topPresetLhRaw > 0
    ? clamp(topPresetLhRaw, 0.55, 2.4)
    : null;
  for (const lay of out.layers) {
    if (!lay || typeof lay !== 'object') continue;
    const layLhRaw = Number(lay._lh_scale ?? lay.line_height_scale);
    if (Number.isFinite(layLhRaw) && layLhRaw > 0) {
      lay._lh_scale = clamp(layLhRaw, 0.55, 2.4);
    } else if (topPresetLh !== null) {
      lay._lh_scale = topPresetLh;
    }
  }

  if (!adj || adj.hasChanges === false) return out;
  const alreadyMerged = Boolean(
    src._adjMerged ||
    out.layers.some((l) => l && typeof l === 'object' && ('_overlayAnim' in l || '_textScale' in l))
  );
  if (alreadyMerged) {
    out._adjMerged = true;
    return out;
  }
  out._adjMerged = true;

  const scale = Number.isFinite(Number(adj.scale)) && Number(adj.scale) > 0
    ? clamp(Number(adj.scale), 0.4, 2.0)
    : 1;
  const dx = Number.isFinite(Number(adj.dx)) ? clamp(Number(adj.dx), -45, 45) : 0;
  const dy = Number.isFinite(Number(adj.dy)) ? clamp(Number(adj.dy), -45, 45) : 0;
  const dxPx = Math.round((dx / 100) * VIRTUAL_W);
  const dyPx = Math.round((dy / 100) * VIRTUAL_H);
  const posX = adj.pos_x != null && adj.pos_x !== '' && Number.isFinite(Number(adj.pos_x))
    ? clamp(Number(adj.pos_x), 0.08, 0.92)
    : null;
  const posY = adj.pos_y != null && adj.pos_y !== '' && Number.isFinite(Number(adj.pos_y))
    ? clamp(Number(adj.pos_y), 0.08, 0.92)
    : null;
  const lh = Number.isFinite(Number(adj.lh)) && Number(adj.lh) > 0
    ? clamp(Number(adj.lh), 0.55, 2.4)
    : 1;
  const ls = Number.isFinite(Number(adj.ls)) ? clamp(Number(adj.ls), -6, 30) : 0;
  const font = String(adj.font || '').trim();
  const aeScrollMode = String(adj.ae_scroll_mode || '').trim();
  const anim = String(adj.anim || aeScrollMode || 'default').trim();
  const boldOpt = parseOptBool(adj.bold);
  const italicOpt = parseOptBool(adj.italic);
  const ovW = Number.isFinite(Number(adj.ov_w)) && Number(adj.ov_w) > 0
    ? clamp(Number(adj.ov_w), 0.4, 1.35)
    : 1;
  const ovH = Number.isFinite(Number(adj.ov_h)) && Number(adj.ov_h) > 0
    ? clamp(Number(adj.ov_h), 0.3, 1.6)
    : 1;
  const featherOpt = parseOptBool(adj.feather_on);
  const featherTopOpt = parseOptBool(adj.feather_top_on) ?? featherOpt;
  const featherBottomOpt = parseOptBool(adj.feather_bottom_on) ?? featherOpt;
  const tcHex = normalizeHexColor(adj.tc);
  const hcHex = normalizeHexColor(adj.hc);
  const alignRaw = String(adj.align || '').trim().toLowerCase();
  const align = ['center', 'left', 'right', 'smart_left_center'].includes(alignRaw) ? alignRaw : '';

  const sw = adj.sw != null && adj.sw !== '' && Number.isFinite(Number(adj.sw)) ? clamp(Number(adj.sw), 0, 24) : null;
  const sc = normalizeHexColor(adj.sc);
  const parsedStroke = parseOptBool(adj.stroke_on);
  const strokeOn = parsedStroke !== null ? parsedStroke : (sw != null || sc ? true : null);

  const bc = normalizeHexColor(adj.bc);
  const bo = adj.bo !== undefined && adj.bo !== null && adj.bo !== '' && Number.isFinite(Number(adj.bo)) ? clamp(Number(adj.bo), 0, 100) : null;
  const br = adj.br != null && adj.br !== '' && Number.isFinite(Number(adj.br)) ? clamp(Number(adj.br), 0, 36) : null;
  const box = adj.box === null || adj.box === undefined || adj.box === ''
    ? (bc != null || bo != null || br != null ? true : null)
    : (adj.box === 1 || adj.box === true || adj.box === '1');

  for (const lay of out.layers) {
    if (!lay || typeof lay !== 'object') continue;
    lay._overlayAnim = anim;
    const basePresetLh = Number.isFinite(Number(lay._lh_scale ?? lay.line_height_scale ?? topPresetLh)) && Number(lay._lh_scale ?? lay.line_height_scale ?? topPresetLh) > 0
      ? clamp(Number(lay._lh_scale ?? lay.line_height_scale ?? topPresetLh), 0.55, 2.4)
      : 1;
    lay._lh_scale = lh !== 1 ? clamp(basePresetLh * lh, 0.55, 2.4) : basePresetLh;
    lay._textScale = scale;

    const ltype = lay.type;
    const w = Number(lay.w || 0);
    const h = Number(lay.h || 0);
    const isFullScreen = (ltype === 'decor' && w >= 1060 && h >= 1880)
      || Boolean(lay.fullscreen_mask)
      || (ltype === 'solid_mask' && h >= 1800);

    if (ovW !== 1 && !isFullScreen && Number(lay.w) > 0) {
      const oldW = Number(lay.w);
      const centerX = Number(lay.x || 0) + oldW / 2;
      const newW = clamp(Math.round(oldW * ovW), 260, VIRTUAL_W - 24);
      lay.w = newW;
      lay.x = clamp(Math.round(centerX - newW / 2), 12, VIRTUAL_W - newW - 12);
    }
    if (ovH !== 1 && !isFullScreen && Number(lay.h) > 0) {
      const oldH = Number(lay.h);
      const centerY = Number(lay.y || 0) + oldH / 2;
      const newH = clamp(Math.round(oldH * ovH), 160, VIRTUAL_H - 40);
      lay.h = newH;
      lay.y = clamp(Math.round(centerY - newH / 2), 20, VIRTUAL_H - newH - 20);
    }

    if (!isFullScreen) {
      const effW = Number(lay.w) > 0 ? Number(lay.w) : 820;
      const effH = Number(lay.h) > 0 ? Number(lay.h) : 480;
      if (posX !== null) {
        lay.x = clamp(Math.round(posX * VIRTUAL_W - effW / 2), 12, Math.max(12, VIRTUAL_W - effW - 12));
      } else if (dxPx !== 0) {
        lay.x = clamp(Number(lay.x || 0) + dxPx, 12, Math.max(12, VIRTUAL_W - effW - 12));
      }
      if (posY !== null) {
        lay.y = clamp(Math.round(posY * VIRTUAL_H - effH / 2), 20, Math.max(20, VIRTUAL_H - effH - 20));
      } else if (dyPx !== 0) {
        lay.y = clamp(Number(lay.y || 0) + dyPx, 20, Math.max(20, VIRTUAL_H - effH - 20));
      }
    }

    if (align && (ltype === 'scroll' || ltype === 'textcard')) {
      const mapped = align === 'smart_left_center' ? 'left' : align;
      lay.text_align = mapped;
      lay.align = mapped;
    }

    if (tcHex && (ltype === 'scroll' || ltype === 'textcard')) {
      lay.color = tcHex;
      lay.text_color = tcHex;
      lay.body_color = tcHex;
      if (ltype === 'scroll') {
        lay.scroll_text_color = tcHex;
        // Clear baked gradient string so user `tc` override is never shadowed by gradient fill
        lay.scroll_text_gradient_colors = '';
        lay.scroll_text_gradient_enabled = false;
      }
    }
    if (hcHex && ltype === 'scroll') {
      lay.highlight_color = hcHex;
      lay.active_color = hcHex;
      lay.scroll_tw_active_color = hcHex;
      lay.scroll_highlight_color = hcHex;
      lay.scroll_highlight_gradient_colors = '';
      lay.scroll_highlight_gradient_enabled = false;
    }

    if (ltype === 'scroll') {
      const hasScrollTitle = Boolean(String(lay.scroll_title || '').trim());
      if (aeScrollMode && AE_SCROLL_MODES.has(aeScrollMode)) {
        lay.ae_scroll_mode = aeScrollMode;
        lay._overlayAnim = aeScrollMode;
        lay.scroll_static = false;
      } else if (anim && anim !== 'default') {
        if (AE_SCROLL_MODES.has(anim)) {
          lay.ae_scroll_mode = anim;
          lay.scroll_static = false;
        } else {
          lay.ae_scroll_mode = '';
          lay.scroll_anim = '';
        }
      }
      if (boldOpt !== null) {
        lay.bold = boldOpt;
        lay.font_weight = resolveStaticFontWeight(lay.font_family || lay.font, boldOpt ? 800 : 400, true);
        if (hasScrollTitle || lay.scroll_title_bold !== undefined) lay.scroll_title_bold = boldOpt;
      }
      for (const wk of ['font_weight', 'scroll_title_font_weight', 'title_font_weight', 'body_font_weight', 'footer_font_weight']) {
        if (lay[wk] !== undefined) {
          const wf = wk === 'scroll_title_font_weight'
            ? (lay.scroll_title_font_family || lay.font_family || lay.font)
            : (lay.font_family || lay.font);
          lay[wk] = resolveStaticFontWeight(wf, lay[wk], true);
        }
      }
      if (italicOpt !== null) {
        lay.italic = italicOpt;
        if (hasScrollTitle || lay.scroll_title_italic !== undefined) lay.scroll_title_italic = italicOpt;
      }
      if (featherTopOpt !== null) {
        lay.feather_top = featherTopOpt ? Math.max(72, Number(lay.feather_top || 0)) : 0;
      }
      if (featherBottomOpt !== null) {
        lay.feather_bottom = featherBottomOpt ? Math.max(72, Number(lay.feather_bottom || 0)) : 0;
      }
      if (featherTopOpt !== null || featherBottomOpt !== null) {
        const anyFeather = (featherTopOpt ?? Number(lay.feather_top || 0) > 0) || (featherBottomOpt ?? Number(lay.feather_bottom || 0) > 0);
        if (anyFeather) {
          if (lay.bg_enabled) lay.bg_edge_feather = Math.max(28, Number(lay.bg_edge_feather || 0));
        } else {
          lay.bg_edge_feather = 0;
          lay.card_feather_enabled = false;
        }
      }
      if (font) {
        lay.font_family = font;
        if (lay.scroll_title_font_family || hasScrollTitle) lay.scroll_title_font_family = font;
      }
      if (scale !== 1) {
        const baseFs = Number(lay.fontsize) || 76;
        lay.fontsize = clamp(Math.round(baseFs * scale), 24, 220);
        if (lay.scroll_title_fontsize != null || hasScrollTitle) {
          const baseTfs = Number(lay.scroll_title_fontsize) || Math.round(baseFs * 1.1);
          lay.scroll_title_fontsize = clamp(Math.round(baseTfs * scale), 26, 240);
        }
      }
      if (lh !== 1) {
        const rawLs = Number(lay.line_spacing ?? 14);
        const safeLs = Number.isFinite(rawLs) ? rawLs : 14;
        lay.line_spacing = lh < 1
          ? Math.round(safeLs * lh)
          : Math.round(Math.max(4, safeLs) * lh);
        if (lay.scroll_title_line_spacing != null) {
          const rawTls = Number(lay.scroll_title_line_spacing);
          const safeTls = Number.isFinite(rawTls) ? rawTls : 0;
          lay.scroll_title_line_spacing = lh < 1
            ? Math.round(safeTls * lh)
            : Math.round(Math.max(4, safeTls) * lh);
        }
        if (hasScrollTitle || lay.scroll_title_gap != null) {
          const rawGap = Number(lay.scroll_title_gap ?? 20);
          const safeGap = Number.isFinite(rawGap) ? rawGap : 20;
          lay.scroll_title_gap = lh < 1
            ? Math.max(0, Math.round(safeGap * lh))
            : Math.round(Math.max(8, safeGap) * lh);
        }
      }
      if (ls !== 0) {
        lay.scroll_letter_spacing = Number(lay.scroll_letter_spacing || 0) + ls;
        if (hasScrollTitle || lay.scroll_title_letter_spacing != null) {
          lay.scroll_title_letter_spacing = Number(lay.scroll_title_letter_spacing || 0) + ls;
        }
      }
      if (strokeOn !== null) {
        lay.use_stroke = strokeOn;
        lay.stroke_width = strokeOn ? (sw != null ? sw : Math.max(2, Number(lay.stroke_width || 4))) : 0;
        if (strokeOn && sc) lay.stroke_color = sc;
        if (hasScrollTitle || lay.scroll_title_use_stroke !== undefined) {
          lay.scroll_title_use_stroke = strokeOn;
          lay.scroll_title_stroke_width = lay.stroke_width;
          if (strokeOn && sc) lay.scroll_title_stroke_color = sc;
        }
      }
      if (box !== null) {
        if (!box) {
          lay.bg_enabled = false;
          lay.bg_border_enabled = false;
          lay.bg_bookmark_enabled = false;
          lay.scroll_body_bg_enabled = false;
          lay.scroll_title_bg_enabled = false;
        } else if (!lay.bg_enabled && lay.scroll_body_bg_enabled) {
          lay.scroll_body_bg_enabled = true;
        } else {
          const wasOff = !lay.bg_enabled;
          lay.bg_enabled = true;
          if (wasOff && (!lay.bg_edge_feather || Number(lay.bg_edge_feather) <= 0) && (br === null || br === 0)) {
            lay.bg_edge_feather = 36;
          }
        }
      }
      if (lay.bg_enabled) {
        if (bo != null) lay.bg_opacity = Math.round((bo / 100) * 255);
        if (br != null) {
          lay.bg_radius = Math.round(br);
          if (br > 0 && Number(lay.bg_edge_feather) > 0) lay.bg_edge_feather = 0;
        }
        if (bc) {
          lay.bg_color = bc;
          lay.bg_style = 'solid';
        }
      }
      if (lay.scroll_body_bg_enabled) {
        if (bo != null) lay.scroll_body_bg_opacity = Math.round(bo);
        if (br != null) lay.scroll_body_bg_radius = Math.round(br);
        if (bc) {
          lay.scroll_body_bg_color = bc;
          lay.scroll_body_bg_style = 'solid';
        }
      }
    } else if (ltype === 'textcard') {
      if (boldOpt !== null) {
        lay.bold = boldOpt;
        lay.title_bold = boldOpt;
        lay.body_bold = boldOpt;
      }
      if (italicOpt !== null) {
        lay.italic = italicOpt;
        lay.title_italic = italicOpt;
        lay.body_italic = italicOpt;
      }
      if (font) {
        lay.title_font_family = font;
        lay.body_font_family = font;
        lay.footer_font_family = font;
      }
      if (scale !== 1) {
        if (Number(lay.title_fontsize || 0) > 4) lay.title_fontsize = clamp(Math.round(Number(lay.title_fontsize) * scale), 24, 240);
        if (Number(lay.body_fontsize || 0) > 4) lay.body_fontsize = clamp(Math.round(Number(lay.body_fontsize) * scale), 22, 220);
        if (Number(lay.footer_fontsize || 0) > 4) lay.footer_fontsize = clamp(Math.round(Number(lay.footer_fontsize) * scale), 20, 200);
      }
      if (lh !== 1) {
        const rawTbg = Number(lay.title_body_gap ?? 20);
        const rawBfg = Number(lay.body_footer_gap ?? 20);
        lay.title_body_gap = lh < 1
          ? Math.max(0, Math.round((Number.isFinite(rawTbg) ? rawTbg : 20) * lh))
          : Math.round(Math.max(8, Number.isFinite(rawTbg) ? rawTbg : 20) * lh);
        lay.body_footer_gap = lh < 1
          ? Math.max(0, Math.round((Number.isFinite(rawBfg) ? rawBfg : 20) * lh))
          : Math.round(Math.max(8, Number.isFinite(rawBfg) ? rawBfg : 20) * lh);
      }
      if (ls !== 0) {
        lay.title_letter_spacing = Number(lay.title_letter_spacing || 0) + ls;
        lay.body_letter_spacing = Number(lay.body_letter_spacing || 0) + ls;
        lay.footer_letter_spacing = Number(lay.footer_letter_spacing || 0) + ls;
      }
      if (strokeOn !== null) {
        const effSw = strokeOn ? (sw ?? 4) : 0;
        lay.text_stroke_width = effSw;
        lay.title_stroke_width = effSw;
        lay.body_stroke_width = effSw;
        lay.footer_stroke_width = effSw;
        if (sc) {
          lay.text_stroke_color = sc;
          lay.title_stroke_color = sc;
          lay.body_stroke_color = sc;
          lay.footer_stroke_color = sc;
        }
      }
      if (box !== null) {
        lay.card_enabled = Boolean(box);
        if (!lay.card_enabled) {
          lay.card_border_width = 0;
          lay.title_bg_enabled = false;
          lay.body_bg_enabled = false;
          lay.footer_bg_enabled = false;
        }
      }
      if (lay.card_enabled) {
        if (bo != null) lay.card_opacity = Math.round(bo);
        if (br != null) {
          lay.radius_tl = lay.radius_tr = lay.radius_bl = lay.radius_br = Math.round(br);
        }
        if (bc) {
          lay.card_color = bc;
          if (lay.card_bg_style) lay.card_bg_style = 'solid';
        }
      }
    }

    if (anim && anim !== 'default') {
      lay.overlay_anim_mode = anim;
      const isEntranceAnim = anim === 'fade' || anim === 'slide_up' || anim === 'pop' || anim === 'zoom_bounce';
      if (anim === 'none') {
        lay.anim_in_type = 'none';
        lay.anim_out_type = 'none';
        lay.cta_loop_anim = 'none';
        if (ltype === 'scroll') {
          lay.scroll_static = true;
          lay.scroll_typewriter_enabled = false;
        }
        if (ltype === 'decor') {
          lay.decor_speed = 0;
        }
      } else if (isEntranceAnim && (ltype === 'scroll' || ltype === 'textcard')) {
        lay.anim_in_type = anim;
        lay.anim_in_duration = 0.5;
        lay.anim_out_type = 'fade';
        lay.anim_out_duration = 0.35;
        lay.cta_loop_anim = 'none';
      } else if (ltype === 'scroll') {
        if (AE_SCROLL_MODES.has(anim)) {
          lay.ae_scroll_mode = anim;
          lay.scroll_static = false;
          lay.scroll_typewriter_enabled = false;
        } else if (anim === 'scroll_sync') {
          lay.scroll_static = false;
          lay.scroll_typewriter_enabled = false;
        } else if (anim === 'scroll_tw') {
          lay.scroll_static = false;
          lay.scroll_typewriter_enabled = true;
          lay.scroll_tw_reveal_type = 'char';
          lay.scroll_tw_hide_unread = true;
          lay.scroll_tw_unrevealed_opacity = 0;
        } else if (anim === 'typewriter') {
          lay.scroll_static = true;
          lay.scroll_typewriter_enabled = true;
          lay.scroll_tw_reveal_type = 'char';
          lay.scroll_tw_hide_unread = true;
          lay.scroll_tw_unrevealed_opacity = 0;
          lay.scroll_tw_active_highlight = false;
          lay.scroll_tw_underline_enabled = false;
        } else if (anim === 'focus_flow') {
          lay.scroll_static = true;
          lay.scroll_typewriter_enabled = true;
          lay.scroll_tw_reveal_type = 'sentence';
          lay.scroll_tw_hide_unread = false;
          lay.scroll_tw_unrevealed_opacity = 45;
          lay.scroll_tw_active_highlight = true;
          lay.scroll_tw_underline_enabled = true;
        }
      }
    }
  }
  return out;
}

/**
 * Classifies a font TTF/OTF path so both browser `FontFace` and Node Skia `GlobalFonts`
 * load Variable Fonts (`100 900`) and static Bold/Italic weights consistently, eliminating
 * faux-bold / line-wrap mismatches between preview and CLI export.
 */
export function classifyFontFileVariant(filePath) {
  const base = String(filePath || '').split(/[\\/]/).pop() || '';
  const lower = base.toLowerCase();
  const isVariable = /variablefont|variable[-_]?wght|vf[-_.]|(?:^|[-_.])wght(?=[._-]|$)/.test(lower);
  const isItalic = /italic|oblique/.test(lower);

  let weight = 400;
  let weightRange = '400';
  if (isVariable) {
    weight = 400;
    weightRange = '100 900';
  } else if (/black|heavy|900/.test(lower)) {
    weight = 900;
    weightRange = '900';
  } else if (/extrabold|ultrabold|800/.test(lower)) {
    weight = 800;
    weightRange = '800';
  } else if (/semibold|demibold|600/.test(lower)) {
    weight = 600;
    weightRange = '600';
  } else if (/bold|700/.test(lower)) {
    weight = 700;
    weightRange = '700';
  } else if (/medium|500/.test(lower)) {
    weight = 500;
    weightRange = '500';
  } else if (/light|300/.test(lower)) {
    weight = 300;
    weightRange = '300';
  } else if (/thin|extralight|100|200/.test(lower)) {
    weight = 200;
    weightRange = '200';
  }

  // Prefer static weight files alongside variable fonts, with Regular/Bold registered in deterministic order
  const priority = isVariable ? 2 : (weight >= 700 ? 1 : 0);
  return {
    file: base,
    isVariable,
    isItalic,
    style: isItalic ? 'italic' : 'normal',
    weight,
    weightRange,
    priority,
  };
}

/**
 * Builds browser `FontFace` descriptors for a font family entry from `/api/v1/fonts`.
 * Ensures a single Bold-only static TTF (like `Montserrat-Bold.ttf` or `Lora-Bold.ttf`)
 * maps cleanly across `400` and `700`/`800` without triggering browser faux-bold inflation
 * that diverges from Skia!
 */
export function buildBrowserFontFaceSpecs(fontFamily, fontInfo) {
  if (!fontFamily || !fontInfo) return [];
  const rawList = Array.isArray(fontInfo.all_ttfs) && fontInfo.all_ttfs.length
    ? fontInfo.all_ttfs
    : (fontInfo.web_ttf ? [fontInfo.web_ttf] : []);
  const uniquePaths = [...new Set(rawList.filter(Boolean))];
  if (!uniquePaths.length) return [];

  const classified = uniquePaths.map((p) => ({ path: p, meta: classifyFontFileVariant(p) }));
  const hasMultipleWeights = new Set(classified.map((c) => `${c.meta.weight}:${c.meta.style}`)).size > 1;
  const specs = [];

  for (const { path: p, meta } of classified) {
    if (meta.isVariable) {
      specs.push({
        family: fontFamily,
        path: p,
        descriptors: { weight: '100 900', style: meta.style },
      });
    } else if (!hasMultipleWeights) {
      // Single static TTF for this family (e.g. Montserrat-Bold.ttf or Anton-Regular.ttf):
      // Register covering '100 900' so browser uses exact real glyph outlines at weight 700/800
      // without synthetic faux-bold widening, matching Skia GlobalFonts 1:1!
      specs.push({
        family: fontFamily,
        path: p,
        descriptors: { weight: '100 900', style: meta.style },
      });
    } else {
      specs.push({
        family: fontFamily,
        path: p,
        descriptors: { weight: String(meta.weight), style: meta.style },
      });
    }
  }
  return specs;
}

export const KHMER_SCRIPT_RE = /[\u1780-\u17FF\u19E0-\u19FF]/;

export function hasKhmerText(text) {
  return KHMER_SCRIPT_RE.test(String(text || ''));
}

/**
 * Khmer Typography & Layout Guardrails (`KHMER_PROFILE`).
 * Applied ONLY when rendering Khmer (`locale === 'km'` or Khmer text detected).
 * Leaves Vietnamese (`vi`) 100% untouched (zero regression).
 */
export function applyKhmerTypographyGuards(style = {}, opts = {}) {
  if (!style || typeof style !== 'object') return style;
  const p = { ...style };
  const fontScale = Number.isFinite(Number(opts.fontScale)) && Number(opts.fontScale) > 0
    ? clamp(Number(opts.fontScale), 0.96, 1.45)
    : (Number.isFinite(Number(p._km_font_scale)) ? clamp(Number(p._km_font_scale), 0.96, 1.45) : 1.24);
  const lhMin = Number.isFinite(Number(opts.lineHeightMin)) && Number(opts.lineHeightMin) > 1
    ? clamp(Number(opts.lineHeightMin), 1.48, 1.85)
    : (Number.isFinite(Number(p._km_line_height_min)) ? clamp(Number(p._km_line_height_min), 1.48, 1.85) : 1.54);

  // 1. Apply per-font calibrated visual scale once
  if (!p._km_guards_applied) {
    const baseFs = Math.max(20, Number(p.fontsize) || 84);
    p.fontsize = Math.max(20, Math.round(baseFs * fontScale));
    p._km_guards_applied = true;
  }
  const fs = Math.max(20, Number(p.fontsize) || 74);

  // 2. Khmer has no uppercase; force off so Latin fallback transforms never interfere
  p.uppercase = false;

  // 3. Force zero letter-spacing so OpenType Coeng subscripts & pre-base vowels never detach
  p.letter_spacing = 0;

  // 4. Vertical clearance for stacked Coeng subscripts + above vowels
  const curLs = Number(p.line_spacing);
  if (Number.isFinite(curLs) && curLs > 0 && curLs <= 4) {
    p.line_spacing = Math.max(curLs, lhMin);
  } else {
    const minExtraPx = Math.round(fs * (lhMin - 1.0));
    p.line_spacing = Math.max(Number.isFinite(curLs) ? curLs : 0, minExtraPx);
  }

  // 5. Stroke upper clamp so thin Khmer stacked glyphs never blob together
  const maxStroke = Math.max(2, Math.round(fs * 0.14 * 10) / 10);
  if (Number(p.border_width) > maxStroke) p.border_width = maxStroke;
  if (Number(p.stroke_width) > maxStroke) p.stroke_width = maxStroke;

  // 6. Box vertical padding floor so double subscripts never pierce the box bottom
  if (p.use_box || p.bg_enabled || p.box_wipe_enabled || p.dynamic_box) {
    const minPadTop = Math.round(fs * 0.22);
    const minPadBot = Math.round(fs * 0.28);
    p.box_padding_y = Math.max(Number(p.box_padding_y) || 0, minPadBot);
    p.box_padding_top = Math.max(Number(p.box_padding_top) || 0, minPadTop);
    p.box_padding_bottom = Math.max(Number(p.box_padding_bottom) || 0, minPadBot);
  }

  // 7. Pixel-driven wrapping (ignore Vietnamese word-count hard cap on no-space Khmer)
  if (Number(p.max_words_per_line) > 0) {
    p.max_words_per_line = 0;
  }

  return p;
}

const VN_WORDS_PER_SEC_EST = 180 / 60;      // 3.0 words/sec
const KM_CHARS_PER_SEC_EST = 105 / 8;       // 13.125 chars/sec
const DEFAULT_OV_PREVIEW_CYCLE_SEC = 7.5;

/**
 * Estimates natural scroll cycle duration for an overlay when explicit video duration is absent.
 */
export function computeOverlayCycleDur(mergedStyleObj, defaultCycle = DEFAULT_OV_PREVIEW_CYCLE_SEC) {
  const rawLayers = Array.isArray(mergedStyleObj?.layers) ? mergedStyleObj.layers : [];
  const scrollLay = rawLayers.find((l) => l && l.type === 'scroll');
  const txt = String(scrollLay?.content || scrollLay?.text || '').trim();
  if (!txt) return defaultCycle;
  if (KHMER_SCRIPT_RE.test(txt)) {
    const chars = txt.replace(/\s+/g, '').length;
    return Math.max(4.5, Math.min(18.0, Math.round((chars / KM_CHARS_PER_SEC_EST) * 100) / 100));
  }
  const words = txt.split(/\s+/).filter(Boolean).length;
  return Math.max(4.5, Math.min(18.0, Math.round((words / VN_WORDS_PER_SEC_EST) * 100) / 100));
}

/**
 * Single Source of Truth for preparing overlay layers (`O-*`) across Browser Preview & Headless CLI:
 *  - Protects header `textcard` layers when an editable `scroll` layer exists (`hasEditableScroll`)
 *  - Computes `ovCycle` BEFORE applying `_overlayAnim` (eliminating Browser TDZ crash & CLI missing anim override)
 *  - Maps `_overlayAnim` (`none`, `fade`, `slide_up`, `pop`, `zoom_bounce`, `scroll_sync`, `scroll_tw`, `typewriter`, `focus_flow`) identically
 */
export function prepareOverlayLayersForRender(mergedStyleObj, opts = {}) {
  const customCopy = typeof opts.customText === 'string' ? opts.customText.trim() : '';
  const explicitDuration = Number.isFinite(Number(opts.bodyDuration)) && Number(opts.bodyDuration) > 0
    ? Number(opts.bodyDuration)
    : null;
  const rawLayers = Array.isArray(mergedStyleObj?.layers) ? mergedStyleObj.layers : [];
  const hasEditableScroll = rawLayers.some((l) => l && !l.disabled && !l.fixed_text && l.type === 'scroll');

  // First pass: clone and inject custom text without corrupting header textcards
  const topLhScale = Number(mergedStyleObj?.line_height_scale);
  const seededLayers = rawLayers.map((ov) => {
    if (!ov || typeof ov !== 'object') return ov;
    const clone = safeDeepClone(ov);
    if (clone._lh_scale == null) {
      const rawLh = Number(clone.line_height_scale ?? topLhScale);
      if (Number.isFinite(rawLh) && rawLh > 0) {
        clone._lh_scale = clamp(rawLh, 0.55, 2.4);
      }
    }
    if (customCopy && !clone.fixed_text) {
      if (clone.type === 'scroll') {
        clone.content = customCopy;
      } else if (clone.type === 'textcard' && !hasEditableScroll) {
        clone.body_text = customCopy;
      }
    }
    return clone;
  });

  const ovCycle = explicitDuration || computeOverlayCycleDur({ ...mergedStyleObj, layers: seededLayers });

  // Second pass: apply `_overlayAnim` deterministically using resolved `ovCycle`
  const prepared = seededLayers.map((clone) => {
    if (!clone || typeof clone !== 'object') return clone;
    const anim = clone._overlayAnim || (opts.forceAnim && opts.forceAnim !== 'default' ? opts.forceAnim : 'default');
    const isEntranceAnim = anim === 'fade' || anim === 'slide_up' || anim === 'pop' || anim === 'zoom_bounce';

    if (anim && anim !== 'default') {
      if (anim === 'none') {
        clone.anim_in_type = 'none';
        clone.anim_out_type = 'none';
        clone.cta_loop_anim = 'none';
        if (clone.type === 'scroll') {
          clone.scroll_static = true;
          clone.scroll_typewriter_enabled = false;
          clone.ae_scroll_mode = '';
        }
        if (clone.type === 'decor') {
          clone.decor_speed = 0;
        }
      } else if (isEntranceAnim && (clone.type === 'scroll' || clone.type === 'textcard')) {
        clone.anim_in_type = anim;
        clone.anim_in_duration = 0.5;
        clone.anim_out_type = 'fade';
        clone.anim_out_duration = 0.35;
        clone.cta_loop_anim = 'none';
        clone.start = 0;
        clone.end = ovCycle;
      } else if (clone.type === 'scroll' && !AE_SCROLL_MODES.has(anim)) {
        if (anim === 'scroll_sync') {
          clone.scroll_static = false;
          clone.scroll_typewriter_enabled = false;
        } else if (anim === 'scroll_tw') {
          clone.scroll_static = false;
          clone.scroll_typewriter_enabled = true;
          clone.scroll_tw_reveal_type = 'char';
          clone.scroll_tw_hide_unread = true;
          clone.scroll_tw_unrevealed_opacity = 0;
          clone.scroll_tw_speech_sync = Boolean(opts.hasSpeechSegments);
          clone.scroll_tw_start = 0;
          clone.scroll_tw_end = ovCycle * 0.88;
        } else if (anim === 'typewriter') {
          clone.scroll_static = true;
          clone.scroll_typewriter_enabled = true;
          clone.scroll_tw_reveal_type = 'char';
          clone.scroll_tw_hide_unread = true;
          clone.scroll_tw_unrevealed_opacity = 0;
          clone.scroll_tw_active_highlight = false;
          clone.scroll_tw_underline_enabled = false;
          clone.scroll_tw_speech_sync = Boolean(opts.hasSpeechSegments);
          clone.scroll_tw_start = 0;
          clone.scroll_tw_end = ovCycle * 0.85;
        } else if (anim === 'focus_flow') {
          clone.scroll_static = true;
          clone.scroll_typewriter_enabled = true;
          clone.scroll_tw_reveal_type = 'sentence';
          clone.scroll_tw_hide_unread = false;
          clone.scroll_tw_unrevealed_opacity = 45;
          clone.scroll_tw_active_highlight = true;
          clone.scroll_tw_underline_enabled = true;
          clone.scroll_tw_speech_sync = Boolean(opts.hasSpeechSegments);
          clone.scroll_tw_start = 0;
          clone.scroll_tw_end = ovCycle * 0.9;
        }
      }
    }
    return clone;
  });

  return { layers: prepared, cycleDur: ovCycle, hasEditableScroll };
}

// Known ElevenLabs v3 / Gemini TTS inline vocal & emotion control tags
const TTS_BRACKET_TAG_RE = /\[(?:sigh|sighs|laugh|laughs|laughing|chuckle|chuckles|whisper|whispers|whispering|warm|warmly|soft|softly|gentle|gently|calm|calmly|sad|sadly|cry|crying|sob|sobs|tears|excited|excitedly|reverent|reverently|solemn|solemnly|prayerful|pause|short\s+pause|long\s+pause|breath|breathes|inhale|exhale|clears\s+throat|gasp|gasps|applause|music|silence)\]/giu;
const TTS_ANGLE_TAG_RE = /<(?:sigh|sighs|laugh|laughs|chuckle|whisper|whispers|pause|short\s+pause|long\s+pause|break(?:\s+[^>]*)?|breath|inhale|exhale|gasp|emphasis|\/emphasis|prosody(?:\s+[^>]*)?|\/prosody|speak|\/speak)>/giu;

export function cleanSubtitleCopyText(raw) {
  return String(raw || '')
    .normalize('NFC')
    .replace(TTS_BRACKET_TAG_RE, ' ')
    .replace(TTS_ANGLE_TAG_RE, ' ')
    .replace(/(?<!\p{L})Giê[\s\-]?su(?!\p{L})/giu, 'Giê-su')
    .replace(/(?<!\p{L})Ki[\s\-]?tô(?!\p{L})/giu, 'Ki-tô')
    .replace(/[ \t]{2,}/g, ' ')
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .filter(Boolean)
    .join('\n');
}

const _GRAPHEME_SEGMENTER = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
  ? new Intl.Segmenter('und', { granularity: 'grapheme' })
  : null;
const _KM_WORD_SEGMENTER = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
  ? new Intl.Segmenter('km', { granularity: 'word' })
  : null;

function roundCueSec(sec) {
  return Math.round((Number(sec) || 0) * 1000) / 1000;
}

function countGraphemesApprox(str) {
  const s = String(str || '').trim();
  if (!s) return 0;
  if (_GRAPHEME_SEGMENTER) {
    let n = 0;
    for (const _ of _GRAPHEME_SEGMENTER.segment(s)) n++;
    return n;
  }
  return [...s].length;
}

/**
 * Splits an overlay cue into word tokens for Vietnamese/Latin or Khmer (`splitKhmerFn` or `Intl.Segmenter`).
 */
function splitOverlayCueWords(text, isKm, splitKhmerFn) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (isKm) {
    if (splitKhmerFn) {
      const out = splitKhmerFn(clean).map((w) => String(w || '').trim()).filter(Boolean);
      if (out.length) return out;
    }
    if (_KM_WORD_SEGMENTER) {
      const out = [];
      let pendingPrefix = '';
      for (const seg of _KM_WORD_SEGMENTER.segment(clean)) {
        const s = seg.segment;
        if (!s || /^\s+$/.test(s)) continue;
        if (!seg.isWordLike && /^[«“‘(\[]+$/.test(s)) {
          pendingPrefix += s;
        } else if (!seg.isWordLike && out.length > 0 && !pendingPrefix) {
          out[out.length - 1] += s;
        } else {
          out.push(pendingPrefix + s);
          pendingPrefix = '';
        }
      }
      if (pendingPrefix) {
        if (out.length > 0) out[out.length - 1] += pendingPrefix;
        else out.push(pendingPrefix);
      }
      if (out.length) return out;
    }
  }
  return clean.split(/\s+/).filter(Boolean);
}

/**
 * Preserves existing `.words` timestamps on a cue or synthesizes grapheme-proportional
 * `{ word, text, start, end }` entries across `[cue.start, cue.end]` via `Intl.Segmenter`.
 */
function extractOrSynthesizeOverlayCueWords(cue, isKm, splitKhmerFn) {
  const cStart = roundCueSec(Number(cue?.start) || 0);
  const cEnd = roundCueSec(Math.max(cStart + 0.01, Number(cue?.end) || (cStart + 0.2)));
  if (Array.isArray(cue?.words) && cue.words.length > 0) {
    const preserved = [];
    for (const w of cue.words) {
      if (!w) continue;
      const wText = cleanSubtitleCopyText(String(w.word ?? w.text ?? '')).trim();
      if (!wText) continue;
      const ws = Number.isFinite(Number(w.start)) ? roundCueSec(Number(w.start)) : cStart;
      const weRaw = Number.isFinite(Number(w.end)) ? roundCueSec(Number(w.end)) : cEnd;
      const we = weRaw > ws ? weRaw : roundCueSec(Math.max(ws + 0.01, cEnd > ws ? cEnd : ws + 0.01));
      preserved.push({ word: wText, text: wText, start: ws, end: we });
    }
    if (preserved.length > 0) return preserved;
  }

  const cueText = String(cue?.text || '').trim();
  const tokens = splitOverlayCueWords(cueText, isKm, splitKhmerFn);
  if (!tokens.length) return [];
  if (tokens.length === 1) {
    return [{ word: tokens[0], text: tokens[0], start: cStart, end: cEnd }];
  }

  const weights = tokens.map((tok) => Math.max(1, countGraphemesApprox(tok)));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const dur = Math.max(0.01, cEnd - cStart);
  const out = [];
  let accWeight = 0;
  let prevEnd = cStart;
  for (let i = 0; i < tokens.length; i++) {
    const wText = tokens[i];
    const nextWeight = accWeight + weights[i];
    const rawS = cStart + dur * (accWeight / totalWeight);
    const rawE = (i === tokens.length - 1) ? cEnd : (cStart + dur * (nextWeight / totalWeight));
    const wStart = i === 0 ? cStart : Math.min(cEnd, Math.max(prevEnd, roundCueSec(rawS)));
    const wEnd = i === tokens.length - 1
      ? roundCueSec(Math.max(wStart + 0.001, cEnd))
      : Math.min(cEnd, Math.max(wStart + 0.001, roundCueSec(rawE)));
    out.push({ word: wText, text: wText, start: wStart, end: wEnd });
    accWeight = nextWeight;
    prevEnd = wEnd;
  }
  return out;
}

/**
 * SRT Auto-Doctor (`autoHealSrtCues`):
 * Deterministically heals common AI SRT pitfalls in <1ms without relying on LLM prompt memory:
 *  1. Strips leftover ElevenLabs/Gemini TTS vocal tags (`[sighs]`, `[warm]`, `<short pause>`) & NFC-normalizes
 *  2. Coalesces character-level SRT (`C` `h` `ú` `a`) into exact word-level cues for `S-*` / `Advent`
 *  3. Aggregates word-level SRT (1 word per cue) into natural phrase/sentence cues for `O-*` scrolling overlays
 */
export function autoHealSrtCues(rawCues, opts = {}) {
  if (!Array.isArray(rawCues) || rawCues.length === 0) return [];
  const targetKind = opts.kind === 'overlay' ? 'overlay' : 'subtitle';
  const splitKhmerFn = typeof opts.splitKhmerWords === 'function' ? opts.splitKhmerWords : null;

  // Step 1: Clean TTS tags & mark empty/whitespace/tag-only cues as word-break spaces (preserve raw whitespace & stripped-tag hints for char-SRT reconstruction)
  const preCleaned = [];
  for (const c of rawCues) {
    if (!c) continue;
    const rawStr = String(c.text ?? '');
    const withoutTags = rawStr
      .normalize('NFC')
      .replace(TTS_BRACKET_TAG_RE, ' ')
      .replace(TTS_ANGLE_TAG_RE, ' ');
    const hadLeadingSpace = /^\s/.test(withoutTags);
    const hadTrailingSpace = /\s$/.test(withoutTags);
    const isPureSpace = /^\s+$/.test(rawStr);
    const cleaned = cleanSubtitleCopyText(rawStr);
    const start = Number(c.start) || 0;
    const end = Math.max(start + 0.01, Number(c.end) || (start + 0.2));
    if (isPureSpace || !cleaned) {
      preCleaned.push({ start, end, text: '', _isSpaceCue: true });
    } else {
      preCleaned.push({
        ...c,
        start,
        end,
        text: cleaned,
        _timeUnit: 'sec',
        _leadSp: hadLeadingSpace,
        _trailSp: hadTrailingSpace,
      });
    }
  }

  const nonSpace = preCleaned.filter((c) => !c._isSpaceCue);
  if (!nonSpace.length) return [];

  // Step 2: Detect Character-Level SRT (e.g. ElevenLabs char alignment where >= 70% of cues are 1-2 graphemes)
  let shortCharCnt = 0;
  for (const c of nonSpace) {
    if (countGraphemesApprox(c.text) <= 2 && !/\s/.test(c.text)) shortCharCnt++;
  }
  const isCharLevel = nonSpace.length >= 6 && (shortCharCnt / nonSpace.length) >= 0.70;

  let cues = nonSpace;
  if (isCharLevel) {
    const sampleAll = nonSpace.map((c) => c.text).join('');
    const isKm = KHMER_SCRIPT_RE.test(sampleAll);
    if (isKm && splitKhmerFn) {
      // Group contiguous Khmer characters across short gaps (<0.28s), then segment via BPE dictionary and map timestamps
      const runs = [];
      let curRun = [];
      for (const item of preCleaned) {
        if (item._isSpaceCue) {
          if (curRun.length) { runs.push(curRun); curRun = []; }
          continue;
        }
        if (curRun.length > 0 && (item.start - curRun[curRun.length - 1].end) > 0.28) {
          runs.push(curRun);
          curRun = [];
        }
        curRun.push(item);
      }
      if (curRun.length) runs.push(curRun);
      const rebuilt = [];
      for (const run of runs) {
        const runText = run.map((r) => r.text).join('');
        const words = splitKhmerFn(runText).filter(Boolean);
        let charCursor = 0;
        const charTimeline = [];
        for (const r of run) {
          const chars = [...r.text];
          const dur = Math.max(0.01, r.end - r.start);
          chars.forEach((ch, idx) => {
            charTimeline.push({
              ch,
              start: r.start + (dur * idx) / chars.length,
              end: r.start + (dur * (idx + 1)) / chars.length,
            });
          });
        }
        for (const w of words) {
          const wLen = [...w].length;
          const c0 = charTimeline[Math.min(charCursor, charTimeline.length - 1)];
          const c1 = charTimeline[Math.min(charCursor + Math.max(0, wLen - 1), charTimeline.length - 1)];
          if (c0 && c1) {
            rebuilt.push({ start: Math.round(c0.start * 1000) / 1000, end: Math.round(c1.end * 1000) / 1000, text: w, _timeUnit: 'sec' });
          }
          charCursor += wLen;
        }
      }
      if (rebuilt.length) cues = rebuilt;
    } else {
      // Space-delimited scripts (Vietnamese / Latin): merge consecutive char cues until space cue, lead/trail space, or pause >= 0.14s
      const wordsOut = [];
      let buf = '';
      let wStart = 0;
      let wEnd = 0;
      const flushWord = () => {
        const t = buf.trim();
        if (t) {
          wordsOut.push({
            start: Math.round(wStart * 1000) / 1000,
            end: Math.round(Math.max(wStart + 0.02, wEnd) * 1000) / 1000,
            text: cleanSubtitleCopyText(t),
            _timeUnit: 'sec',
          });
        }
        buf = '';
      };
      for (const item of preCleaned) {
        if (item._isSpaceCue) {
          flushWord();
          continue;
        }
        if (buf && (item._leadSp || (item.start - wEnd) >= 0.14)) {
          flushWord();
        }
        if (!buf) wStart = item.start;
        buf += item.text;
        wEnd = item.end;
        if (item._trailSp || /[.!?;:,។៕]$/.test(item.text)) {
          flushWord();
        }
      }
      flushWord();
      if (wordsOut.length) cues = wordsOut;
    }
  } else {
    cues = nonSpace.map(({ _leadSp, _trailSp, _isSpaceCue, ...rest }) => rest);
  }

  // Step 3: For `O-*` Scrolling Overlays, aggregate word-level cues into natural phrase/sentence lines
  // while preserving/synthesizing per-word `{ word, text, start, end }` timestamps on every cue!
  if (targetKind === 'overlay') {
    const sampleJoined = cues.map((c) => c.text).join('');
    const isKm = KHMER_SCRIPT_RE.test(sampleJoined);
    if (cues.length >= 5) {
      let singleWordCnt = 0;
      for (const c of cues) {
        const wc = isKm
          ? (splitKhmerFn ? splitKhmerFn(c.text).length : (countGraphemesApprox(c.text) <= 7 ? 1 : 3))
          : c.text.split(/\s+/).filter(Boolean).length;
        if (wc <= 2 && !/\n/.test(c.text)) singleWordCnt++;
      }
      if ((singleWordCnt / cues.length) >= 0.72) {
        const joiner = isKm ? '' : ' ';
        const targetMaxUnits = isKm ? 26 : 8; // ~26 Khmer graphemes or ~8 Vietnamese words per scroll line
        const sentences = [];
        let curTokens = [];
        let curWords = [];
        let curUnits = 0;
        let sStart = 0;
        let sEnd = 0;
        const flushSentence = () => {
          if (!curTokens.length) return;
          const lineText = curTokens.join(joiner).trim();
          if (lineText) {
            sentences.push({
              start: roundCueSec(sStart),
              end: roundCueSec(Math.max(sStart + 0.08, sEnd)),
              text: lineText,
              words: curWords,
              _timeUnit: 'sec',
            });
          }
          curTokens = [];
          curWords = [];
          curUnits = 0;
        };
        for (const c of cues) {
          const gap = curTokens.length > 0 ? (c.start - sEnd) : 0;
          const trimmed = c.text.trim();
          const unitCost = isKm ? countGraphemesApprox(c.text) : trimmed.split(/\s+/).filter(Boolean).length;
          if (curTokens.length > 0 && (gap >= 0.34 || (curUnits + unitCost) > targetMaxUnits)) {
            flushSentence();
          }
          if (!curTokens.length) sStart = c.start;
          curTokens.push(trimmed);
          const cueIsKm = isKm || KHMER_SCRIPT_RE.test(trimmed);
          const cueWords = extractOrSynthesizeOverlayCueWords(c, cueIsKm, splitKhmerFn);
          for (const wObj of cueWords) {
            curWords.push(wObj);
          }
          curUnits += unitCost;
          sEnd = c.end;
          if (/[.!?;:។៕]$/.test(trimmed) || (curUnits >= (isKm ? 18 : 6) && /[,،]$/.test(trimmed))) {
            flushSentence();
          }
        }
        flushSentence();
        if (sentences.length) return sentences;
      }
    }

    return cues.map((c) => {
      const cueIsKm = isKm || KHMER_SCRIPT_RE.test(c.text);
      return {
        ...c,
        words: extractOrSynthesizeOverlayCueWords(c, cueIsKm, splitKhmerFn),
      };
    });
  }

  return cues;
}

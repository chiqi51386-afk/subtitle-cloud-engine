/**
 * Standalone HTML5 Canvas 2D Real-Time VideoKit Overlay (`覆层`) Renderer (v1.0)
 * - 100% Faithful Rendering of VideoKit Overlay Layer Types: `scroll`, `textcard`, `decor`, `solid_mask`
 * - Supports All 57+ Card Skins, 80+ Bookmarks, 70+ Top Mascots, and All 34 Built-In Decor Presets
 * - True Offscreen `destination-in` Top/Bottom Feathering + Fixed Header + Active-Line Highlight + Underline + Quill Cursor
 * - Overlay-Specific Non-Destructive Overrides (`scale` scales ONLY inner text font sizes & dynamically re-wraps inside card bounds!)
 */

import { ensureFontLoaded } from './vn-subtitle-renderer.js?v=8.2.23';
import { mergeOverlayStyleWithOverrides } from './vn-style-merge.js?v=8.2.23';

export const OVERLAY_SCROLL_ANIM_OPTIONS = [
  { value: 'default', label: '原版默认' },
  { value: 'scroll_sync', label: '持续向上滚动' },
  { value: 'scroll_tw', label: '滚动+逐字跟读' },
  { value: 'typewriter', label: '静卡逐字打字' },
  { value: 'focus_flow', label: '静卡逐句高亮' },
  { value: 'ae_dof_karaoke_scroll', label: '景深变焦卡拉OK滚屏' },
  { value: 'ae_word_bounce_scroll', label: '逐词弹跳波浪滚屏' },
  { value: 'ae_3d_drum_scroll', label: '3D透视翻页聚焦滚屏' },
  { value: 'ae_spark_quill_scroll', label: '光刃火花手写滚屏' },
  { value: 'ae_ribbon_track_scroll', label: '流光丝带动态追踪滚屏' },
  { value: 'none', label: '静态完整显示' },
];

export const OVERLAY_CARD_ANIM_OPTIONS = [
  { value: 'default', label: '原版默认' },
  { value: 'fade', label: '柔和淡入出场' },
  { value: 'slide_up', label: '底部上滑入场' },
  { value: 'pop', label: '弹性弹出入场' },
  { value: 'none', label: '静态直接显示' },
];

export const OVERLAY_DECOR_ANIM_OPTIONS = [
  { value: 'default', label: '原版动态' },
  { value: 'none', label: '静态静止' },
];

export const OVERLAY_ANIM_OPTIONS = OVERLAY_SCROLL_ANIM_OPTIONS;

const VIRTUAL_W = 1080;
const VIRTUAL_H = 1920;

// ═══════════════════════════════════════════════════════════════════
// 1. Color, Geometry & Text Helpers
// ═══════════════════════════════════════════════════════════════════

function normalizeHex(hex, fallback = '#FFFFFF') {
  const m = String(hex || '').trim().match(/^#?([0-9a-fA-F]{6})/);
  return m ? `#${m[1].toUpperCase()}` : fallback;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex, '#000000').slice(1);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbaStr(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  const a = Math.max(0, Math.min(1, Number(alpha) || 0));
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

function hash01(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function roundRectPath(ctx, x, y, w, h, radii) {
  const r = typeof radii === 'number'
    ? { tl: radii, tr: radii, br: radii, bl: radii }
    : {
        tl: Number(radii?.tl || 0),
        tr: Number(radii?.tr || 0),
        br: Number(radii?.br || 0),
        bl: Number(radii?.bl || 0),
      };
  const maxR = Math.min(w / 2, h / 2);
  const tl = clamp(r.tl, 0, maxR);
  const tr = clamp(r.tr, 0, maxR);
  const br = clamp(r.br, 0, maxR);
  const bl = clamp(r.bl, 0, maxR);

  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function traceHandTornPath(ctx, rx, ry, rw, rh, amp = 4.2, seedBase = 101) {
  const step = 22;
  const jit = (i, salt) => (hash01(i * 1.31 + seedBase * 7.1 + salt * 19.3) - 0.5) * 2 * amp;
  ctx.beginPath();
  ctx.moveTo(rx + jit(0, 1) * 0.4, ry + jit(0, 2) * 0.4);
  const topSteps = Math.max(4, Math.round(rw / step));
  for (let i = 1; i <= topSteps; i++) {
    ctx.lineTo(rx + (rw * i) / topSteps, ry + jit(i, 3));
  }
  const sideSteps = Math.max(4, Math.round(rh / step));
  for (let i = 1; i <= sideSteps; i++) {
    ctx.lineTo(rx + rw + jit(i, 4), ry + (rh * i) / sideSteps);
  }
  for (let i = topSteps - 1; i >= 0; i--) {
    ctx.lineTo(rx + (rw * i) / topSteps, ry + rh + jit(i, 5));
  }
  for (let i = sideSteps - 1; i >= 1; i--) {
    ctx.lineTo(rx + jit(i, 6), ry + (rh * i) / sideSteps);
  }
  ctx.closePath();
}

function buildFontSpec(family, sizePx, weight = 700, italic = false) {
  const fam = family || 'Lora';
  const w = Number(weight) || 700;
  const it = italic ? 'italic ' : '';
  return `${it}${w} ${Math.max(10, Math.round(sizePx))}px "${fam}", "Be Vietnam Pro", "Noto Sans", sans-serif`;
}

function measureTextWidth(ctx, text, fontSize, letterSpacing = 0) {
  const s = String(text || '').normalize('NFC');
  if (!s) return 0;
  const ls = Number(letterSpacing) || 0;
  const graphemes = splitVnGraphemes(s);
  if (ctx && typeof ctx.measureText === 'function') {
    if ('letterSpacing' in ctx && ctx.letterSpacing !== '0px') {
      try { ctx.letterSpacing = '0px'; } catch {}
    }
    if (!ls || Math.abs(ls) < 0.01 || graphemes.length <= 1) {
      return ctx.measureText(s).width;
    }
    let total = 0;
    for (let i = 0; i < graphemes.length; i++) {
      total += ctx.measureText(graphemes[i]).width;
      if (i < graphemes.length - 1) total += ls;
    }
    return total;
  }
  // Deterministic fallback for headless Node layout verification (conservative Vietnamese width factor)
  let sum = 0;
  for (let i = 0; i < graphemes.length; i++) {
    const ch = graphemes[i];
    if (ch === ' ') sum += fontSize * 0.28;
    else if ('ilI1|.,!:\';`'.includes(ch)) sum += fontSize * 0.32;
    else if ('mwMW@'.includes(ch)) sum += fontSize * 0.82;
    else if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) sum += fontSize * 0.66;
    else sum += fontSize * 0.56;
  }
  return sum + Math.max(0, graphemes.length - 1) * Math.max(0, ls);
}

function applyLetterSpacing(ctx, _ls) {
  if (!ctx) return;
  if ('letterSpacing' in ctx) {
    try {
      ctx.letterSpacing = '0px';
    } catch {}
  }
}

function drawGraphemesText(ctx, method, text, x, y, letterSpacing = 0) {
  const str = String(text || '').normalize('NFC');
  if (!str) return;
  const ls = Number(letterSpacing) || 0;
  if ('letterSpacing' in ctx && ctx.letterSpacing !== '0px') {
    try { ctx.letterSpacing = '0px'; } catch {}
  }
  if (!ls || Math.abs(ls) < 0.01) {
    ctx[method](str, x, y);
    return;
  }
  const graphemes = splitVnGraphemes(str);
  const align = ctx.textAlign || 'left';
  if (align === 'center' || align === 'right') {
    let totalW = 0;
    const widths = [];
    for (let i = 0; i < graphemes.length; i++) {
      const gw = ctx.measureText(graphemes[i]).width;
      widths.push(gw);
      totalW += gw + (i < graphemes.length - 1 ? ls : 0);
    }
    ctx.save();
    ctx.textAlign = 'left';
    let cx = align === 'center' ? x - totalW * 0.5 : x - totalW;
    for (let i = 0; i < graphemes.length; i++) {
      ctx[method](graphemes[i], cx, y);
      cx += widths[i] + ls;
    }
    ctx.restore();
    return;
  }
  let cx = x;
  for (const g of graphemes) {
    ctx[method](g, cx, y);
    cx += ctx.measureText(g).width + ls;
  }
}

function wrapTextLines(ctx, text, maxWidth, fontSize, letterSpacing = 0) {
  const safeMaxW = Math.max(80, Number(maxWidth) || 600);
  const raw = String(text || '');
  if (!raw) return [];
  const paragraphs = raw.split(/\r?\n/);
  const lines = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let cur = '';
    for (const word of words) {
      const candidate = cur ? `${cur} ${word}` : word;
      if (measureTextWidth(ctx, candidate, fontSize, letterSpacing) <= safeMaxW) {
        cur = candidate;
      } else {
        if (cur) {
          lines.push(cur);
          cur = '';
        }
        // Single long word fallback: character break if wider than maxWidth
        if (measureTextWidth(ctx, word, fontSize, letterSpacing) <= safeMaxW) {
          cur = word;
        } else {
          let chunk = '';
          for (const ch of Array.from(word)) {
            const next = chunk + ch;
            if (chunk && measureTextWidth(ctx, next, fontSize, letterSpacing) > safeMaxW) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk = next;
            }
          }
          cur = chunk;
        }
      }
    }
    if (cur) lines.push(cur);
  }
  return lines;
}

function fitFontSizeForSingleWords(ctx, text, maxWidth, fontFamily, fontSize, fontWeight, italic, letterSpacing, minSize = 16) {
  const safeMaxW = Math.max(80, Number(maxWidth) || 600);
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return fontSize;
  let fs = fontSize;
  while (fs > minSize) {
    if (ctx) {
      ctx.font = buildFontSpec(fontFamily, fs, fontWeight, italic);
      applyLetterSpacing(ctx, letterSpacing);
    }
    let widest = 0;
    for (const w of words) {
      const ww = measureTextWidth(ctx, w, fs, letterSpacing);
      if (ww > widest) widest = ww;
    }
    if (widest <= safeMaxW) break;
    fs = Math.max(minSize, fs - 2);
  }
  return fs;
}

function drawStyledTextLine(ctx, text, x, y, opts = {}) {
  const {
    color = '#FFFFFF',
    strokeWidth = 0,
    strokeColor = '#000000',
    shadowEnabled = false,
    shadowColor = '#000000',
    shadowBlur = 0,
    shadowX = 0,
    shadowY = 2,
    letterSpacing = 0,
  } = opts;
  if (!text) return;

  ctx.save();
  applyLetterSpacing(ctx, letterSpacing);

  if (shadowEnabled && (shadowBlur > 0 || shadowX || shadowY)) {
    ctx.shadowColor = shadowColor || 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = Math.max(0, Number(shadowBlur) || 0);
    ctx.shadowOffsetX = Number(shadowX) || 0;
    ctx.shadowOffsetY = Number(shadowY) || 0;
  }

  if (strokeWidth > 0.3) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = strokeWidth * 2;
    ctx.strokeStyle = strokeColor;
    drawGraphemesText(ctx, 'strokeText', text, x, y, letterSpacing);
  }

  // Fill cleanly (turn off shadow during fill if stroke already cast shadow to prevent muddiness)
  if (strokeWidth > 0.3) {
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }
  ctx.fillStyle = color;
  drawGraphemesText(ctx, 'fillText', text, x, y, letterSpacing);
  ctx.restore();
}

function createOffscreenCanvas(w = 4, h = 4) {
  const cw = Math.max(2, Math.ceil(Number(w) || 2));
  const ch = Math.max(2, Math.ceil(Number(h) || 2));
  if (typeof globalThis !== 'undefined' && typeof globalThis.__vnCreateCanvas === 'function') {
    const c = globalThis.__vnCreateCanvas(cw, ch);
    if (c) {
      if (c.width !== cw) c.width = cw;
      if (c.height !== ch) c.height = ch;
      return c;
    }
  }
  if (typeof document !== 'undefined' && document && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    return c;
  }
  return null;
}

function hasCanvasFactory() {
  return (typeof globalThis !== 'undefined' && typeof globalThis.__vnCreateCanvas === 'function')
    || (typeof document !== 'undefined' && document && typeof document.createElement === 'function');
}

let _cachedVnCtxFilterSupport = null;
function supportsCtxFilter(ctx) {
  if (!ctx || !('filter' in ctx)) return false;
  if (ctx.canvas && ctx.canvas.width <= 420) return false;
  if (_cachedVnCtxFilterSupport !== null) return _cachedVnCtxFilterSupport;
  try {
    const prev = ctx.filter;
    ctx.filter = 'blur(1px)';
    const ok = typeof ctx.filter === 'string' && ctx.filter.includes('blur');
    ctx.filter = prev || 'none';
    _cachedVnCtxFilterSupport = ok;
    return ok;
  } catch {
    _cachedVnCtxFilterSupport = false;
    return false;
  }
}

const _vnGraphemeSegmenter = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
  ? new Intl.Segmenter('vi', { granularity: 'grapheme' })
  : null;

function splitVnGraphemes(text) {
  const nfc = String(text || '').normalize('NFC');
  if (!nfc) return [];
  if (_vnGraphemeSegmenter) {
    return Array.from(_vnGraphemeSegmenter.segment(nfc), (s) => s.segment);
  }
  return Array.from(nfc);
}

const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (t) => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
function seeded01(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
function mixRgb(a, b, t) {
  const u = clamp01(t);
  return [
    Math.round(a[0] + (b[0] - a[0]) * u),
    Math.round(a[1] + (b[1] - a[1]) * u),
    Math.round(a[2] + (b[2] - a[2]) * u),
  ];
}
function rgbCss(rgb, a = 1) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp01(a).toFixed(3)})`;
}
function parseColorToRgb(colorStr, fallback = [244, 238, 226]) {
  const raw = String(colorStr || '').trim();
  if (!raw) return fallback.slice();
  if (raw.startsWith('#')) {
    let hex = raw.slice(1);
    if (hex.length === 3) hex = hex.split('').map((ch) => ch + ch).join('');
    if (hex.length >= 6) {
      const n = parseInt(hex.slice(0, 6), 16);
      if (Number.isFinite(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  const m = raw.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (m) {
    return [Math.round(Number(m[1])), Math.round(Number(m[2])), Math.round(Number(m[3]))];
  }
  return fallback.slice();
}
function parseColorStops(colorSpec, fallback = [244, 238, 226]) {
  const parts = String(colorSpec || '').split(/[,/|]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return [fallback.slice()];
  return parts.map((p) => parseColorToRgb(p, fallback));
}
function isLightSurfaceColor(colorStr) {
  const [r, g, b] = parseColorToRgb(colorStr || '#000000', [0, 0, 0]);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

function drawMiniStar4(ctx, cx, cy, r, rgb = [255, 250, 220], alpha = 0.9, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.globalAlpha *= clamp01(alpha);
  ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  const inner = r * 0.24;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const ang = (i * Math.PI) / 4;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniSnowCrystal(ctx, cx, cy, r, rot = 0, alpha = 0.85) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha *= clamp01(alpha);
  ctx.strokeStyle = '#E0F7FF';
  ctx.lineWidth = Math.max(1.2, r * 0.18);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniRosePetal(ctx, cx, cy, r, rot = 0, spinPhase = 0, alpha = 0.78) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const scaleY = 0.55 + 0.45 * Math.cos(spinPhase);
  ctx.scale(1, Math.abs(scaleY) < 0.2 ? 0.2 : scaleY);
  ctx.globalAlpha *= clamp01(alpha);
  const g = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 0, 0, 0, r);
  g.addColorStop(0, '#FFE4EE');
  g.addColorStop(0.55, '#F472B6');
  g.addColorStop(1, '#BE185D');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.9, -r * 0.5, r * 0.85, r * 0.75, 0, r);
  ctx.bezierCurveTo(-r * 0.85, r * 0.75, -r * 0.9, -r * 0.5, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLotusCornerMotif(ctx, cx, cy, scale = 1, angleRad = 0, colorHex = '#FDE047') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);
  ctx.strokeStyle = colorHex;
  ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
  ctx.lineWidth = 1.6;
  const petals = [
    { rx: 5, ry: 15, rot: 0, ox: 0, oy: -4 },
    { rx: 4.5, ry: 12, rot: -0.45, ox: -6, oy: -2 },
    { rx: 4.5, ry: 12, rot: 0.45, ox: 6, oy: -2 },
    { rx: 4, ry: 9, rot: -0.85, ox: -10, oy: 2 },
    { rx: 4, ry: 9, rot: 0.85, ox: 10, oy: 2 },
  ];
  for (const p of petals) {
    ctx.save();
    ctx.translate(p.ox, p.oy);
    ctx.rotate(p.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function renderEmbeddedScrollParticles(ctx, type, boxX, boxY, boxW, boxH, elapsedSec, isLightSurface = false) {
  const effType = String(type || '').trim();
  if (!effType || effType === 'none' || boxW <= 4 || boxH <= 4) return;
  const t = Math.max(0, Number(elapsedSec) || 0);
  const count = effType === 'warm_bokeh' ? 14 : (effType === 'rose_petals' ? 16 : 24);

  ctx.save();
  ctx.translate(boxX, boxY);
  if (!isLightSurface && (effType === 'gold_dust' || effType === 'festive_snow_sparks' || effType === 'warm_bokeh')) {
    ctx.globalCompositeOperation = 'lighter';
  }
  for (let i = 0; i < count; i++) {
    const x0 = seeded01(i * 11 + 1);
    const y0 = seeded01(i * 11 + 2);
    const sz = 2 + seeded01(i * 11 + 3) * 4;
    const spd = 0.55 + seeded01(i * 11 + 4) * 0.9;
    const ph = seeded01(i * 11 + 5) * Math.PI * 2;
    const extra = seeded01(i * 11 + 6);
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + ph);
    if (effType === 'snow_crystals') {
      const x = ((x0 * boxW + Math.sin(t * 0.8 + ph) * 32) % boxW + boxW) % boxW;
      const y = ((y0 * boxH + t * 48 * spd) % (boxH + 40)) - 20;
      drawMiniSnowCrystal(ctx, x, y, 4 + sz * 0.95, t * 0.7 + ph, 0.72 * tw);
    } else if (effType === 'festive_snow_sparks') {
      const x = ((x0 * boxW + Math.sin(t * 0.9 + ph) * 28) % boxW + boxW) % boxW;
      const y = ((y0 * boxH + t * 44 * spd) % (boxH + 40)) - 20;
      if (extra > 0.45) {
        drawMiniSnowCrystal(ctx, x, y, 4.2 + sz * 0.95, t * 0.6 + ph, 0.74 * tw);
      } else {
        drawMiniStar4(ctx, x, y, 5 + sz * 0.85, [255, 224, 96], 0.84 * tw, t * 0.9 + ph);
      }
    } else if (effType === 'rose_petals') {
      const x = ((x0 * boxW + Math.sin(t * 1.3 + ph) * 44 + t * 18) % (boxW + 40)) - 20;
      const y = ((y0 * boxH + t * 62 * spd) % (boxH + 40)) - 20;
      drawMiniRosePetal(ctx, x, y, 7 + sz * 0.95, t * 0.9 + ph, t * 1.8 + ph, 0.74);
    } else if (effType === 'warm_bokeh') {
      const x = ((x0 * boxW + Math.cos(t * 0.55 + ph) * 28) % boxW + boxW) % boxW;
      const y = ((y0 * boxH - t * 24 * spd) % (boxH + 60) + (boxH + 60)) % (boxH + 60) - 30;
      const r = 10 + sz * 2.2;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const col = isLightSurface ? '245,186,42' : '255,232,125';
      g.addColorStop(0, `rgba(${col},${(0.42 * tw).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(${col},${(0.18 * tw).toFixed(3)})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    } else {
      const x = ((x0 * boxW + Math.sin(t * 0.9 + ph) * 26) % boxW + boxW) % boxW;
      const y = ((y0 * boxH - t * 34 * spd) % (boxH + 40) + (boxH + 40)) % (boxH + 40) - 20;
      const r = 2.6 + sz * 0.55;
      const col = isLightSurface ? [218, 148, 22] : [255, 224, 96];
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
      g.addColorStop(0, rgbCss(col, 0.82 * tw));
      g.addColorStop(1, rgbCss(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
      if (extra > 0.72) drawMiniStar4(ctx, x, y, r * 1.9, col, 0.85 * tw, t * 0.8 + ph);
    }
  }
  ctx.restore();
}

function renderQuillCursorSparks(ctx, cx, cy, elapsedSec, coreRgb = [255, 255, 245], midRgb = [255, 212, 68], isLightSurface = false) {
  const t = Math.max(0, Number(elapsedSec) || 0);
  ctx.save();
  if (!isLightSurface) ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.82 + 0.18 * Math.sin(t * 14);
  const coreG = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28 * pulse);
  coreG.addColorStop(0, rgbCss(coreRgb, 0.96));
  coreG.addColorStop(0.4, rgbCss(midRgb, 0.65));
  coreG.addColorStop(1, rgbCss(midRgb, 0));
  ctx.fillStyle = coreG;
  ctx.beginPath(); ctx.arc(cx, cy, 28 * pulse, 0, Math.PI * 2); ctx.fill();

  const lg = ctx.createLinearGradient(cx - 26, cy, cx + 26, cy);
  lg.addColorStop(0, rgbCss(midRgb, 0));
  lg.addColorStop(0.5, rgbCss(coreRgb, 0.85));
  lg.addColorStop(1, rgbCss(midRgb, 0));
  ctx.fillStyle = lg;
  ctx.fillRect(cx - 26, cy - 1.5, 52, 3);
  drawMiniStar4(ctx, cx, cy, 15 * pulse, coreRgb, 0.96, t * 2.4);

  for (let i = 0; i < 18; i++) {
    const cycle = 0.65 + seeded01(i * 7 + 1) * 0.5;
    const age = (t + seeded01(i * 7 + 2) * cycle) % cycle;
    const u = age / cycle;
    const angle = -Math.PI * 0.95 + (seeded01(i * 7 + 3) - 0.5) * 1.85;
    const speed = 38 + seeded01(i * 7 + 4) * 62;
    const dx = Math.cos(angle) * speed * age;
    const dy = Math.sin(angle) * speed * age + 42 * age * age;
    const alpha = Math.pow(1 - u, 1.5) * 0.92;
    const rad = (1 - u * 0.6) * (2.2 + seeded01(i * 7 + 5) * 2.8);
    ctx.fillStyle = rgbCss(midRgb, alpha);
    ctx.beginPath(); ctx.arc(cx + dx, cy + dy, rad, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawChampagneGoldPillBar(ctx, centerX, baselineOrMidY, textW, fontSize, elapsedSec = 0, isActive = false, flashProgress = 0, lineIdx = 0, isMiddleBaseline = false) {
  if (!ctx || textW <= 0.5) return;
  const fs = Math.max(16, Number(fontSize) || 60);
  const barH = Math.max(8, fs * 0.44);
  const padX = Math.max(18, fs * 0.34);
  const barW = textW + padX * 2;
  const barX = centerX - barW * 0.5;
  const barY = isMiddleBaseline ? (baselineOrMidY + fs * 0.04) : (baselineOrMidY - barH * 0.82);
  const rad = Math.min(barH * 0.44, barW * 0.5);
  const t = Math.max(0, Number(elapsedSec) || 0);
  const flash = isActive ? Math.max(0, 1 - Math.abs(clamp01(flashProgress) - 0.18) * 3.4) : 0;

  ctx.save();
  ctx.shadowColor = isActive ? `rgba(255, 200, 56, ${(0.56 + flash * 0.36).toFixed(3)})` : 'rgba(217, 155, 38, 0.42)';
  ctx.shadowBlur = isActive ? (18 + flash * 14) : 11;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;

  const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY + barH);
  grad.addColorStop(0, '#FFF5CC');
  grad.addColorStop(0.45, '#F6CA5E');
  grad.addColorStop(1, '#D99B26');
  ctx.globalAlpha *= isActive ? 0.97 : 0.85;
  ctx.fillStyle = grad;
  roundRectPath(ctx, barX, barY, barW, barH, rad);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  roundRectPath(ctx, barX, barY, barW, barH, rad);
  ctx.clip();
  const cycle = ((t * 0.42 + lineIdx * 0.19) % 1.45) - 0.22;
  const sx = barX + barW * cycle;
  const sheen = ctx.createLinearGradient(sx - barW * 0.18, barY, sx + barW * 0.18, barY + barH);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.5, isActive ? 'rgba(255, 255, 245, 0.62)' : 'rgba(255, 255, 245, 0.34)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(barX, barY, barW, barH);
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(255, 250, 224, ${(flash * 0.42).toFixed(3)})`;
    ctx.fillRect(barX, barY, barW, barH);
  }
  ctx.restore();

  ctx.strokeStyle = isActive ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 252, 236, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(barX + rad * 0.75, barY + 1.0);
  ctx.lineTo(barX + barW - rad * 0.75, barY + 1.0);
  ctx.stroke();
  ctx.restore();
}

function drawAeRibbonTrackPill(ctx, cx, cy, w, h, rad, themeKind = 'frosted_glass', elapsedSec = 0) {
  if (!ctx || w <= 4 || h <= 4) return;
  const x = cx - w * 0.5;
  const y = cy - h * 0.5;
  const t = Math.max(0, Number(elapsedSec) || 0);
  ctx.save();
  let bgGrad;
  let shadowCol = 'rgba(255, 220, 120, 0.38)';
  if (themeKind === 'champagne_gold') {
    bgGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, 'rgba(255, 246, 204, 0.90)');
    bgGrad.addColorStop(0.5, 'rgba(246, 202, 94, 0.88)');
    bgGrad.addColorStop(1, 'rgba(217, 155, 38, 0.86)');
    shadowCol = 'rgba(250, 204, 21, 0.46)';
  } else if (themeKind === 'marian_blue') {
    bgGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, 'rgba(219, 234, 254, 0.88)');
    bgGrad.addColorStop(0.5, 'rgba(147, 197, 253, 0.84)');
    bgGrad.addColorStop(1, 'rgba(59, 130, 246, 0.82)');
    shadowCol = 'rgba(96, 165, 250, 0.48)';
  } else if (themeKind === 'crimson_gold') {
    bgGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, 'rgba(220, 38, 38, 0.88)');
    bgGrad.addColorStop(0.55, 'rgba(185, 28, 28, 0.88)');
    bgGrad.addColorStop(1, 'rgba(217, 119, 6, 0.85)');
    shadowCol = 'rgba(245, 158, 11, 0.42)';
  } else {
    bgGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, 'rgba(255, 252, 244, 0.40)');
    bgGrad.addColorStop(0.5, 'rgba(232, 244, 255, 0.30)');
    bgGrad.addColorStop(1, 'rgba(255, 245, 214, 0.36)');
    shadowCol = 'rgba(255, 236, 179, 0.40)';
  }

  ctx.shadowColor = shadowCol;
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = bgGrad;
  roundRectPath(ctx, x, y, w, h, rad);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, rad);
  ctx.clip();
  const sweepU = ((t * 0.48) % 1.45) - 0.22;
  const sx = x + w * sweepU;
  const sg = ctx.createLinearGradient(sx - w * 0.20, y, sx + w * 0.20, y + h);
  sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sg.addColorStop(0.5, 'rgba(255, 255, 255, 0.48)');
  sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, Math.max(2, rad - 0.75));
  ctx.stroke();
  ctx.restore();
}

// Reusable cached offscreen canvases (browser & headless Node __vnCreateCanvas safe)
const _scratchPool = {};
function getScratchCanvas(key, w, h) {
  if (!hasCanvasFactory()) return null;
  const cw = Math.max(2, Math.ceil(w));
  const ch = Math.max(2, Math.ceil(h));
  let entry = _scratchPool[key];
  if (!entry) {
    const canvas = createOffscreenCanvas(cw, ch);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    entry = { canvas, ctx };
    _scratchPool[key] = entry;
  } else if (entry.canvas.width !== cw || entry.canvas.height !== ch) {
    entry.canvas.width = cw;
    entry.canvas.height = ch;
  }
  entry.ctx.setTransform?.(1, 0, 0, 1, 0, 0);
  entry.ctx.globalCompositeOperation = 'source-over';
  entry.ctx.globalAlpha = 1;
  entry.ctx.clearRect(0, 0, cw, ch);
  return entry;
}

const AE_SCROLL_MODES = new Set([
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

// ═══════════════════════════════════════════════════════════════════
// 2. Card Skin Registry (All 57+ VideoKit Skins)
// ═══════════════════════════════════════════════════════════════════

const CARD_SKINS = {
  prayer_bookmark_green:     { base: '#153935', kind: 'prayer', feather: 38, accent: '#DEC075' },
  prayer_bookmark_brown:     { base: '#2D1D14', kind: 'prayer', feather: 38, accent: '#E5C165' },
  prayer_bookmark_navy:      { base: '#10243E', kind: 'prayer', feather: 38, accent: '#E2C779' },
  prayer_bookmark_burgundy:  { base: '#3A121C', kind: 'prayer', feather: 38, accent: '#E8C374' },
  veteran_shield_card:       { base: '#0E1E38', kind: 'prayer', feather: 38, accent: '#E5B94E' },
  vintage_wax_parchment:     { base: '#2E2318', kind: 'prayer', feather: 38, accent: '#D9A74A' },
  royal_olive_emerald:       { base: '#123326', kind: 'prayer', feather: 38, accent: '#DEC075' },
  editorial_quote_obsidian:  { base: '#16181F', kind: 'prayer', feather: 38, accent: '#E5C165' },
  sacred_ivory_crown:        { base: '#2B1A24', kind: 'prayer', feather: 38, accent: '#F0D580' },
  kraft_espresso_prayer:     { base: '#3A271B', kind: 'prayer', feather: 38, accent: '#D6B17E' },

  kraft_torn_note:           { base: '#CBA67A', kind: 'kraft', torn: true, stitch: true, accent: '#6B4423' },
  kraft_clipboard:           { base: '#C8A276', kind: 'kraft', torn: true, tape: true, accent: '#78522E' },
  kraft_stamped_letter:      { base: '#D2B087', kind: 'kraft', torn: false, rivets: true, accent: '#855832' },
  xmas_kraft_winter_botanical: { base: '#C59A6C', kind: 'kraft', torn: true, twine: '#B91C1C', accent: '#166534' },
  thx_heirloom_kraft_twine:  { base: '#CBB18D', kind: 'kraft', torn: false, twine: '#7C4D2B', accent: '#6E4121' },

  grid_notebook_page:        { base: '#FAF8F2', kind: 'notebook', accent: '#3B82F6' },
  newspaper_sepia_page:      { base: '#EADBC2', kind: 'parchment', torn: true, accent: '#785A3A' },
  vintage_aged_manuscript:   { base: '#EAD7B5', kind: 'parchment', torn: true, accent: '#6F4E2A' },
  vintage_botanical_herbarium: { base: '#F2EBD9', kind: 'parchment', torn: false, accent: '#5A6E4D' },
  vintage_hymnal_navy:       { base: '#172234', kind: 'framed_dark', accent: '#DEC075' },
  xmas_silent_night_hymnal:  { base: '#EDE0C8', kind: 'hymnal', torn: true, accent: '#7A542B' },

  minimal_ivory_stationery:  { base: '#FCF9F2', kind: 'minimal', accent: '#D4B475' },
  minimal_sage_linen:        { base: '#E5EEE6', kind: 'minimal', accent: '#6D8A73' },
  minimal_blush_vellum:      { base: '#FAF0EC', kind: 'minimal', accent: '#D99B8C' },
  minimal_slate_clean:       { base: '#1E2530', kind: 'framed_dark', accent: '#94A3B8' },

  plaid_buffalo_red:         { base: '#991B1B', kind: 'plaid', bandA: '#1E1B18', bandB: 'rgba(153,27,27,0.45)', inner: '#FCF8F0', frame: '#7F1D1D' },
  plaid_country_gingham:     { base: '#DCE8F5', kind: 'plaid', bandA: 'rgba(59,130,246,0.34)', bandB: 'rgba(30,64,175,0.18)', inner: '#FFFFFF', frame: '#3B82F6' },
  plaid_heritage_beige:      { base: '#D6BE96', kind: 'plaid', bandA: 'rgba(68,51,34,0.36)', bandB: 'rgba(185,28,28,0.42)', inner: '#FCF8EE', frame: '#78350F' },
  plaid_forest_tartan:       { base: '#14452B', kind: 'plaid', bandA: 'rgba(10,32,20,0.58)', bandB: 'rgba(217,172,66,0.42)', inner: '#102B1E', frame: '#DEC075' },
  plaid_pastel_lilac:        { base: '#EFE7FA', kind: 'plaid', bandA: 'rgba(167,139,250,0.36)', bandB: 'rgba(139,92,246,0.22)', inner: '#FFFFFF', frame: '#8B5CF6' },
  xmas_royal_tartan_plaid:   { base: '#7C131D', kind: 'plaid', bandA: 'rgba(20,83,45,0.56)', bandB: 'rgba(185,28,28,0.44)', inner: '#FCF7EC', frame: '#D4AF37' },
  xmas_evergreen_crimson_plaid: { base: '#143D28', kind: 'plaid', bandA: 'rgba(153,27,27,0.56)', bandB: 'rgba(15,23,42,0.35)', inner: '#FFFDF7', frame: '#B45309' },

  old_photo_sepia_mount:     { base: '#E3D4B7', kind: 'photo_mount', accent: '#231D18' },
  old_photo_polaroid_frame:  { base: '#231E1B', kind: 'polaroid', accent: '#FAF6EE' },
  old_photo_film_strip:      { base: '#1B1612', kind: 'film_strip', accent: '#D6B98C' },
  old_photo_archive_matte:   { base: '#1C1A17', kind: 'archive_matte', accent: '#DEC075' },

  xmas_candy_frame:          { base: '#6E0B14', kind: 'xmas_candy', accent: '#DC2626' },
  xmas_velvet_gold_board:    { base: '#7A0F1A', kind: 'xmas_velvet', accent: '#F5D061' },
  xmas_pine_snow_board:      { base: '#123F28', kind: 'xmas_pine_snow', accent: '#E0F2FE' },
  xmas_gingerbread_card:     { base: '#7C3F1C', kind: 'xmas_gingerbread', accent: '#FFFDF9' },
  xmas_starry_snow_night:    { base: '#0E243F', kind: 'xmas_starry', accent: '#7DD3FC' },
  xmas_cream_holly_letter:   { base: '#FCF8EE', kind: 'xmas_letter', accent: '#B91C1C' },
  xmas_burgundy_gold_foil:   { base: '#4A0B18', kind: 'xmas_velvet', accent: '#E8C374' },
  xmas_nativity_bethlehem:   { base: '#0A1935', kind: 'xmas_bethlehem', accent: '#FDE047' },
  xmas_cathedral_stained_glass: { base: '#131A2E', kind: 'xmas_stained', accent: '#F5D061' },
  xmas_cotton_letterpress:   { base: '#FAF5E8', kind: 'xmas_letter', accent: '#C8102E' },
  xmas_winter_sage_wreath:   { base: '#4A6252', kind: 'framed_inner_light', inner: '#F8F6EE', accent: '#2F4D39' },
  xmas_candlelit_hearth:     { base: '#3B1E12', kind: 'xmas_hearth', accent: '#F59E0B' },
  xmas_frosted_ice_silver:   { base: '#E6F1FA', kind: 'xmas_ice', accent: '#94A3B8' },
  xmas_advent_violet_gold:   { base: '#3B175E', kind: 'xmas_velvet', accent: '#FDE047' },

  vet_stars_stripes_board:   { base: '#0B1D3A', kind: 'vet_flag', accent: '#DC2626' },

  thx_oat_linen_letterpress: { base: '#F6F1E7', kind: 'minimal', accent: '#B89B72' },
  thx_terracotta_botanical:  { base: '#9E472A', kind: 'framed_inner_light', inner: '#FBF5EC', accent: '#9E472A' },
  thx_sage_gratitude_frame:  { base: '#7D8B74', kind: 'framed_inner_light', inner: '#F7F8F3', accent: '#5D6E55' },
  thx_spiced_amber_hearth:   { base: '#4A2C1D', kind: 'xmas_hearth', accent: '#E5A952' },
  thx_espresso_gold_minimal: { base: '#2B211B', kind: 'framed_dark', accent: '#DEC075' },

  soft_cloud_wash:           { base: '#F4EEE2', kind: 'soft_cloud', feather: 28, edge: '#EAE0CE', accent: '#FFFDF7' },
  champagne_gold_bar:        { base: '#FAE5A5', kind: 'champagne_gold', accent: '#D99B26' },
  xmas_aurora_frost_ribbon:  { base: '#0E4E6E', kind: 'aurora_frost', feather: 32, accent: '#E0F7FF' },
  vn_lantern_silk_card:      { base: '#B91C1C', kind: 'vn_lantern_silk', accent: '#FDE047' },
  cathedral_vellum_rays:     { base: '#F8EFE0', kind: 'cathedral_vellum', feather: 24, accent: '#D99B26' },
};

// ═══════════════════════════════════════════════════════════════════
// 3. Extract Defaults & Non-Destructive Overlay Overrides
// ═══════════════════════════════════════════════════════════════════

function parseStyleObject(itemOrStyle) {
  if (!itemOrStyle) return { schema: 'universal-overlay-style/1.0', canvas: { width: VIRTUAL_W, height: VIRTUAL_H }, layers: [] };
  if (Array.isArray(itemOrStyle.layers)) return itemOrStyle;
  if (itemOrStyle.style && Array.isArray(itemOrStyle.style.layers)) return itemOrStyle.style;
  if (typeof itemOrStyle.style_json === 'string' && itemOrStyle.style_json.trim()) {
    try {
      const parsed = JSON.parse(itemOrStyle.style_json);
      if (parsed && Array.isArray(parsed.layers)) return parsed;
    } catch {}
  }
  return { schema: 'universal-overlay-style/1.0', canvas: { width: VIRTUAL_W, height: VIRTUAL_H }, layers: [] };
}

export function collectOverlayFonts(styleObj) {
  const s = parseStyleObject(styleObj);
  const out = [];
  const push = (f) => {
    const clean = String(f || '').trim();
    if (clean && !out.includes(clean)) out.push(clean);
  };
  for (const lay of s.layers || []) {
    push(lay.font_family);
    push(lay.scroll_title_font_family);
    push(lay.title_font_family);
    push(lay.body_font_family);
    push(lay.footer_font_family);
  }
  return out;
}

export function ensureOverlayFontsLoaded(styleObj, fontsMap) {
  if (!fontsMap) return;
  for (const fam of collectOverlayFonts(styleObj)) {
    ensureFontLoaded(fam, fontsMap);
  }
}

export function extractOverlayDefaults(item) {
  const styleObj = parseStyleObject(item);
  const layers = styleObj.layers || [];
  const primary = layers.find((l) => l.type === 'scroll' || l.type === 'textcard') || layers[0] || {};
  const ptype = primary.type || 'scroll';
  const allFonts = collectOverlayFonts(styleObj);
  const baseFont = allFonts[0] || item?.font_family || 'Lora';

  let strokeOn = false;
  let sw = 4;
  let sc = '#92400E';
  let boxOn = true;
  let hasBoxGradient = false;
  let bc = '#8B1E1E';
  let bo = 60;
  let br = 0;

  if (ptype === 'scroll') {
    strokeOn = Boolean(primary.use_stroke) && Number(primary.stroke_width || 0) > 0;
    sw = strokeOn ? clamp(Math.round(Number(primary.stroke_width)), 1, 16) : 4;
    sc = normalizeHex(primary.stroke_color, '#92400E');
    const bodyBgOn = Boolean(primary.scroll_body_bg_enabled);
    boxOn = Boolean(primary.bg_enabled || bodyBgOn);
    const skinKey = String(primary.bg_style || primary.scroll_body_bg_style || 'solid');
    hasBoxGradient = boxOn && skinKey !== 'solid' && Boolean(CARD_SKINS[skinKey]);
    bc = boxOn
      ? normalizeHex(primary.bg_color || primary.scroll_body_bg_color || CARD_SKINS[skinKey]?.base, '#8B1E1E')
      : '#8B1E1E';
    const rawOpPct = !boxOn
      ? 60
      : (primary.bg_enabled
        ? ((primary.bg_opacity != null ? Number(primary.bg_opacity) : 215) / 255) * 100
        : (primary.scroll_body_bg_opacity != null ? Number(primary.scroll_body_bg_opacity) : 85));
    bo = clamp(Math.round(rawOpPct / 5) * 5, 20, 100);
    const rawRad = !boxOn ? 0 : (primary.bg_enabled ? Number(primary.bg_radius ?? 0) : Number(primary.scroll_body_bg_radius ?? 12));
    br = clamp(Math.round(rawRad / 2) * 2, 0, 28);
  } else if (ptype === 'textcard') {
    const rawSw = Math.max(
      Number(primary.text_stroke_width || 0),
      Number(primary.title_stroke_width || 0),
      Number(primary.body_stroke_width || 0),
    );
    strokeOn = rawSw > 0;
    sw = strokeOn ? clamp(Math.round(rawSw), 1, 16) : 4;
    sc = normalizeHex(primary.title_stroke_color || primary.text_stroke_color, '#FFFFFF');
    boxOn = Boolean(primary.card_enabled);
    hasBoxGradient = Boolean(primary.card_blur_enabled);
    bc = boxOn ? normalizeHex(primary.card_color, '#7F1D1D') : '#7F1D1D';
    const rawOp100 = !boxOn ? 65 : (primary.card_opacity != null ? Number(primary.card_opacity) : 82);
    bo = clamp(Math.round(rawOp100 / 5) * 5, 20, 100);
    br = clamp(Math.round(Number(primary.radius_tl ?? 16) / 2) * 2, 0, 28);
  } else if (ptype === 'solid_mask') {
    boxOn = true;
    bc = normalizeHex(primary.card_color, '#05070B');
    bo = clamp(Math.round(Number(primary.card_opacity ?? 75) / 5) * 5, 20, 100);
    br = 0;
  }

  const tc = normalizeHex(
    primary.color || primary.text_color || primary.body_color || primary.scroll_text_color,
    '#FFFFFF'
  );
  const hc = normalizeHex(
    primary.highlight_color || primary.active_color || primary.scroll_tw_active_color,
    '#FFD400'
  );

  return {
    raw: styleObj,
    styleObj,
    primaryType: ptype,
    baseFont,
    allFonts,
    tc,
    hc,
    wrapW: 85,
    strokeOn,
    sw,
    sc,
    boxOn,
    hasBoxGradient,
    bc,
    bo,
    br,
  };
}

/**
 * Overlay-Specific Non-Destructive Overrides:
 * - `scale`: ONLY scales text font sizes INSIDE the card container (NEVER scales x/y/w/h!)
 * - `dy`: safely shifts card Y within [20, 1920 - h - 20], keeping full-screen decor/masks anchored!
 * - `lh` / `ls`: scales line spacing & letter spacing inside cards
 * - `stroke_on` / `sw` / `sc`: toggles/adjusts text stroke without touching card skin
 * - `box` / `bc` / `bo` / `br`: toggles/adjusts card backing; ONLY replaces color if `bc` explicitly set!
 * - `anim`: overlay dynamic mode ('default' | 'scroll_sync' | 'typewriter' | 'focus_flow' | 'pulse' | 'none')
 */
export function mergeOverlayWithOverrides(styleObj, adj = null) {
  return mergeOverlayStyleWithOverrides(parseStyleObject(styleObj), adj);
}

// ═══════════════════════════════════════════════════════════════════
// 4. Layout Measurement & Zero-Overflow Engine (Shared by Renderer & Verifier)
// ═══════════════════════════════════════════════════════════════════

function computeScrollLayout(lay, ctx = null) {
  const x = Number(lay.x ?? 50);
  const y = Number(lay.y ?? 160);
  const w = Number(lay.w ?? 980);
  const h = Number(lay.h ?? 1200);
  const padX = Math.max(32, Math.round(w * 0.05));
  const innerMaxW = Math.max(180, w - padX * 2);
  const rawTw = Number(lay.text_width || innerMaxW);
  const textW = Math.min(rawTw, innerMaxW);
  const lhScale = Number(lay._lh_scale || 1);

  const fontFamily = lay.font_family || 'Lora';
  const fontWeight = Number(lay.font_weight) || (lay.bold ? 700 : 400);
  const italic = Boolean(lay.italic);
  const bodyLs = Number(lay.scroll_letter_spacing || 0);
  let bodyFs = clamp(Number(lay.fontsize || 82), 16, 140);

  // Title metrics
  const rawTitle = String(lay.scroll_title || '').trim().normalize('NFC');
  const titleText = rawTitle ? (lay.scroll_title_uppercase !== false ? rawTitle.toUpperCase() : rawTitle).normalize('NFC') : '';
  const titleFamily = lay.scroll_title_font_family || fontFamily;
  const titleWeight = Number(lay.scroll_title_font_weight) || (lay.scroll_title_bold !== false ? 700 : 400);
  const titleLs = Number(lay.scroll_title_letter_spacing || 0);
  const titleMaxW = Math.min(Number(lay.scroll_title_text_width || innerMaxW), innerMaxW);
  let titleFs = clamp(Number(lay.scroll_title_fontsize || Math.round(bodyFs * 1.1)), 18, 136);
  let titleLines = [];
  let titleLineH = 0;
  let titleBlockH = 0;

  // Top inset for mascot/bookmark clearance
  const hasMascot = lay.bg_top_mascot && lay.bg_top_mascot !== 'none';
  const padTop = hasMascot ? 64 : 44;
  const padBottom = 42;
  const titleGap = Math.max(12, Math.round(Number(lay.scroll_title_gap ?? 20) * lhScale));

  if (titleText) {
    titleFs = fitFontSizeForSingleWords(ctx, titleText, titleMaxW, titleFamily, titleFs, titleWeight, false, titleLs, 18);
    // Also ensure title never eats more than 36% of card height even at scale=1.4+
    const maxTitleH = Math.max(120, h * 0.36);
    for (let attempt = 0; attempt < 24; attempt++) {
      if (ctx) {
        ctx.font = buildFontSpec(titleFamily, titleFs, titleWeight, false);
        applyLetterSpacing(ctx, titleLs);
      }
      titleLines = wrapTextLines(ctx, titleText, titleMaxW, titleFs, titleLs);
      const tLsExtra = Math.max(4, Number(lay.scroll_title_line_spacing ?? 6));
      titleLineH = Math.max(titleFs * 0.92, Math.max(titleFs * 1.32, titleFs * 1.18 + tLsExtra) * clamp(lhScale, 0.55, 2.4));
      titleBlockH = titleLines.length * titleLineH;
      if (titleBlockH <= maxTitleH || titleFs <= 20) break;
      titleFs = Math.max(20, titleFs - 3);
    }
  }

  // Body metrics
  const rawBody = String(lay.content || '').normalize('NFC');
  const bodyText = (lay.scroll_uppercase ? rawBody.toUpperCase() : rawBody).normalize('NFC');
  bodyFs = fitFontSizeForSingleWords(ctx, bodyText, textW, fontFamily, bodyFs, fontWeight, italic, bodyLs, 16);
  if (ctx) {
    ctx.font = buildFontSpec(fontFamily, bodyFs, fontWeight, italic);
    applyLetterSpacing(ctx, bodyLs);
  }
  const bodyLines = wrapTextLines(ctx, bodyText, textW, bodyFs, bodyLs);
  const rawLsGap = Math.max(6, Number(lay.line_spacing ?? 16));
  const bodyLineH = Math.max(bodyFs * 0.92, Math.max(bodyFs * 1.38, bodyFs * 1.2 + rawLsGap) * clamp(lhScale, 0.55, 2.4));

  const titleFixed = lay.scroll_title_fixed !== false && Boolean(titleText);
  const bodyClipY = y + padTop + (titleFixed ? titleBlockH + titleGap : 0);
  const bodyClipH = Math.max(120, y + h - padBottom - bodyClipY);

  return {
    x, y, w, h, padX, innerMaxW, textW, padTop, padBottom,
    titleFixed, titleText, titleFamily, titleWeight, titleFs, titleLs, titleMaxW, titleLines, titleLineH, titleBlockH, titleGap,
    fontFamily, fontWeight, italic, bodyFs, bodyLs, bodyLines, bodyLineH,
    bodyClipX: x + padX,
    bodyClipY,
    bodyClipW: innerMaxW,
    bodyClipH,
  };
}

function computeTextCardLayout(lay, ctx = null) {
  const x = Number(lay.x ?? 60);
  const y = Number(lay.y ?? 200);
  const w = Number(lay.w ?? 960);
  const fixedH = Number(lay.h || 0);
  const padL = Math.max(22, Number(lay.padding_left ?? 28));
  const padR = Math.max(22, Number(lay.padding_right ?? 28));
  const padT = Math.max(22, Number(lay.padding_top ?? 26));
  const padB = Math.max(22, Number(lay.padding_bottom ?? 26));
  const lhScale = Number(lay._lh_scale || 1);
  const isSideBySide = lay.layout_mode === 'side_by_side';

  const gapTB = Math.max(10, Number(lay.title_body_gap ?? 20));
  const gapBF = Math.max(10, Number(lay.body_footer_gap ?? 20));
  const maxContentW = Math.max(140, w - padL - padR);

  const buildSection = (key, colW, shrinkFactor = 1) => {
    const rawTxt = String(lay[`${key}_text`] || '').trim();
    const rawFs = Number(lay[`${key}_fontsize`] ?? (key === 'title' ? 54 : key === 'body' ? 46 : 44));
    if (!rawTxt || rawFs <= 4) return null;
    const text = lay[`${key}_uppercase`] ? rawTxt.toUpperCase() : rawTxt;
    const family = lay[`${key}_font_family`] || lay.font_family || (key === 'title' ? 'Montserrat' : key === 'body' ? 'Lora' : 'Be Vietnam Pro');
    const weight = Number(lay[`${key}_font_weight`]) || (lay[`${key}_bold`] !== false ? 700 : 400);
    const italic = Boolean(lay[`${key}_italic`]);
    const ls = Number(lay[`${key}_letter_spacing`] || 0);
    const align = lay[`${key}_align`] || 'center';
    const bgEn = Boolean(lay[`${key}_bg_enabled`]);
    const bgPadH = bgEn ? Number(lay[`${key}_bg_pad_h`] ?? 20) : 0;
    const bgPadT = bgEn ? Number(lay[`${key}_bg_pad_top`] ?? 14) : 0;
    const bgPadB = bgEn ? Number(lay[`${key}_bg_pad_bottom`] ?? 14) : 0;
    const availW = Math.max(100, colW - bgPadH * 2);

    let fs = clamp(Math.round(rawFs * shrinkFactor), 16, 136);
    fs = fitFontSizeForSingleWords(ctx, text, availW, family, fs, weight, italic, ls, 16);
    if (ctx) {
      ctx.font = buildFontSpec(family, fs, weight, italic);
      applyLetterSpacing(ctx, ls);
    }
    const lines = wrapTextLines(ctx, text, availW, fs, ls);
    const rawGap = Math.max(6, Number(lay[`${key}_line_spacing`] ?? 10));
    const lineH = Math.max(fs * 0.92, Math.max(fs * 1.38, fs * 1.18 + rawGap) * clamp(lhScale, 0.55, 2.4));
    const blockH = lines.length * lineH + bgPadT + bgPadB;

    return {
      key, text, family, weight, italic, ls, align, fs, lines, lineH, blockH,
      availW, bgEn, bgPadH, bgPadT, bgPadB,
      bgMode: lay[`${key}_bg_mode`] || 'block',
      bgColor: normalizeHex(lay[`${key}_bg_color`], '#FFD700'),
      bgOpacity: clamp(Number(lay[`${key}_bg_opacity`] ?? 90), 0, 100) / 100,
      bgRadius: Number(lay[`${key}_bg_radius`] ?? 14),
      color: normalizeHex(lay[`${key}_color`], key === 'footer' ? '#FDE047' : '#FFFFFF'),
      strokeW: Number(lay[`${key}_stroke_width`] ?? lay.text_stroke_width ?? 0),
      strokeColor: normalizeHex(lay[`${key}_stroke_color`] || lay.text_stroke_color, '#000000'),
    };
  };

  if (isSideBySide) {
    const gap = Number(lay.side_by_side_gap || 44);
    const colW = Math.max(160, (maxContentW - gap) / 2);
    let shrink = 1;
    let leftSec = null;
    let rightSec = null;
    for (let attempt = 0; attempt < 16; attempt++) {
      leftSec = buildSection('title', colW, shrink);
      rightSec = buildSection('body', colW, shrink);
      const maxColH = Math.max(leftSec?.blockH || 0, rightSec?.blockH || 0);
      if (fixedH <= 0 || maxColH + padT + padB <= fixedH || shrink <= 0.45) break;
      shrink *= 0.9;
    }
    const totalH = fixedH > 0 ? fixedH : Math.max(leftSec?.blockH || 0, rightSec?.blockH || 0) + padT + padB;
    return {
      x, y, w, h: totalH, padL, padR, padT, padB, isSideBySide: true, gap, colW,
      sections: [leftSec, rightSec].filter(Boolean), leftSec, rightSec,
    };
  }

  // Standard stacked vertical layout (shrink cleanly if fixedH > 0 OR if auto-height exceeds viewport)
  const maxAllowedH = fixedH > 0 ? fixedH : Math.max(240, VIRTUAL_H - y - 24);
  let shrink = 1;
  let sections = [];
  let contentH = 0;

  for (let attempt = 0; attempt < 30; attempt++) {
    sections = ['title', 'body', 'footer'].map((k) => buildSection(k, maxContentW, shrink)).filter(Boolean);
    contentH = 0;
    for (let i = 0; i < sections.length; i++) {
      contentH += sections[i].blockH;
      if (i < sections.length - 1) {
        contentH += sections[i].key === 'title' ? gapTB : gapBF;
      }
    }
    if (contentH + padT + padB <= maxAllowedH || shrink <= 0.25) break;
    shrink *= 0.88;
  }

  // If fixed-height banner still slightly exceeds under extreme lh=1.65, softly tighten lineH proportionally
  if (fixedH > 0 && contentH + padT + padB > maxAllowedH && contentH > 0) {
    const availH = Math.max(40, maxAllowedH - padT - padB);
    const ratio = clamp(availH / contentH, 0.5, 1);
    contentH = 0;
    for (let i = 0; i < sections.length; i++) {
      const s = sections[i];
      s.lineH = Math.max(s.fs * 1.15, s.lineH * ratio);
      s.bgPadT = Math.round(s.bgPadT * ratio);
      s.bgPadB = Math.round(s.bgPadB * ratio);
      s.blockH = s.lines.length * s.lineH + s.bgPadT + s.bgPadB;
      contentH += s.blockH;
      if (i < sections.length - 1) contentH += Math.round((s.key === 'title' ? gapTB : gapBF) * ratio);
    }
  }

  const finalH = fixedH > 0 ? fixedH : Math.min(maxAllowedH, Math.max(120, Math.round(contentH + padT + padB)));
  return {
    x, y, w, h: finalH, padL, padR, padT, padB, isSideBySide: false,
    gapTB, gapBF, maxContentW, contentH, sections,
  };
}

/**
 * Headless-compatible layout verifier for automated QA across all 272 overlays.
 * Checks that zero lines exceed card horizontal bounds and zero fixed cards overflow vertically.
 */
export function measureOverlayLayout(mergedStyleObj, ctx = null) {
  const s = parseStyleObject(mergedStyleObj);
  const report = { ok: true, layers: [], issues: [] };

  for (const lay of s.layers || []) {
    if (lay.type === 'scroll') {
      const L = computeScrollLayout(lay, ctx);
      let maxLineW = 0;
      for (const ln of L.titleLines) {
        const lw = measureTextWidth(ctx, ln, L.titleFs, L.titleLs);
        if (lw > maxLineW) maxLineW = lw;
        if (lw > L.innerMaxW + 4) {
          report.ok = false;
          report.issues.push(`scroll title overflow (${lw.toFixed(1)} > ${L.innerMaxW})`);
        }
      }
      for (const ln of L.bodyLines) {
        const lw = measureTextWidth(ctx, ln, L.bodyFs, L.bodyLs);
        if (lw > maxLineW) maxLineW = lw;
        if (lw > L.innerMaxW + 4) {
          report.ok = false;
          report.issues.push(`scroll body overflow (${lw.toFixed(1)} > ${L.innerMaxW})`);
        }
      }
      if (L.x < -1 || L.x + L.w > VIRTUAL_W + 1 || L.y < -1 || L.y + L.h > VIRTUAL_H + 1) {
        report.ok = false;
        report.issues.push(`scroll card out of canvas (${L.x},${L.y},${L.w},${L.h})`);
      }
      report.layers.push({ type: 'scroll', box: [L.x, L.y, L.w, L.h], maxLineW: Math.round(maxLineW), innerMaxW: L.innerMaxW, titleLines: L.titleLines.length, bodyLines: L.bodyLines.length });
    } else if (lay.type === 'textcard') {
      const L = computeTextCardLayout(lay, ctx);
      for (const sec of L.sections) {
        for (const ln of sec.lines) {
          const lw = measureTextWidth(ctx, ln, sec.fs, sec.ls);
          if (lw > sec.availW + 4) {
            report.ok = false;
            report.issues.push(`textcard ${sec.key} overflow (${lw.toFixed(1)} > ${sec.availW})`);
          }
        }
      }
      if (!L.isSideBySide && L.contentH + L.padT + L.padB > L.h + 6) {
        report.ok = false;
        report.issues.push(`textcard vertical overflow (${Math.round(L.contentH + L.padT + L.padB)} > ${L.h})`);
      }
      if (L.x < -1 || L.x + L.w > VIRTUAL_W + 1 || L.y < -1 || L.y + L.h > VIRTUAL_H + 1) {
        report.ok = false;
        report.issues.push(`textcard out of canvas (${L.x},${L.y},${L.w},${L.h})`);
      }
      report.layers.push({ type: 'textcard', box: [L.x, L.y, L.w, L.h], contentH: Math.round(L.contentH || 0), sections: L.sections.length });
    }
  }
  return report;
}

// ═══════════════════════════════════════════════════════════════════
// 5. Card Skins, Bookmarks & Top Mascot Painters
// ═══════════════════════════════════════════════════════════════════

function drawStarPolygon(ctx, cx, cy, points, outerR, innerR, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSixBranchSnowflake(ctx, cx, cy, r, color, alpha = 0.85) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = rgbaStr(color, alpha);
  ctx.lineWidth = Math.max(1.2, r * 0.12);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.58);
    ctx.lineTo(-r * 0.24, -r * 0.78);
    ctx.moveTo(0, -r * 0.58);
    ctx.lineTo(r * 0.24, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlowingFourStar(ctx, cx, cy, r, color, alpha = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
  g.addColorStop(0, rgbaStr(color, alpha * 0.9));
  g.addColorStop(0.4, rgbaStr(color, alpha * 0.28));
  g.addColorStop(1, rgbaStr(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgbaStr('#FFFFFF', alpha);
  drawStarPolygon(ctx, 0, 0, 4, r, r * 0.22);
  ctx.fill();
  ctx.restore();
}

function drawPlaidPatternFill(ctx, rx, ry, rw, rh, cfg) {
  ctx.fillStyle = cfg.base;
  ctx.fillRect(rx, ry, rw, rh);
  const step = 46;
  ctx.fillStyle = cfg.bandA;
  for (let px = rx; px < rx + rw; px += step * 2) {
    ctx.fillRect(px, ry, step, rh);
  }
  for (let py = ry; py < ry + rh; py += step * 2) {
    ctx.fillRect(rx, py, rw, step);
  }
  ctx.fillStyle = cfg.bandB;
  for (let px = rx + step * 0.5; px < rx + rw; px += step) {
    ctx.fillRect(px, ry, 8, rh);
  }
  for (let py = ry + step * 0.5; py < ry + rh; py += step) {
    ctx.fillRect(rx, py, rw, 8);
  }
}

function drawCardSkinCore(ctx, rx, ry, rw, rh, rad, lay, elapsedSec) {
  const rawStyle = lay._customBgColor ? 'solid' : (lay.bg_style || 'solid');
  const cfg = CARD_SKINS[rawStyle];
  const baseColor = normalizeHex(lay.bg_color || cfg?.base, '#153935');
  const alpha = clamp(Number(lay.bg_opacity ?? 215) / 255, 0, 1);
  if (alpha <= 0.005) return;

  ctx.save();
  ctx.globalAlpha *= alpha;

  if (!cfg || rawStyle === 'solid') {
    roundRectPath(ctx, rx, ry, rw, rh, rad);
    ctx.fillStyle = baseColor;
    ctx.fill();
    if (lay.bg_blur_enabled) {
      const sheen = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
      sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
      sheen.addColorStop(1, 'rgba(255,255,255,0.10)');
      ctx.fillStyle = sheen;
      ctx.fill();
    }
    if (lay.bg_border_enabled) {
      ctx.strokeStyle = normalizeHex(lay.bg_border_color, '#DEC075');
      ctx.lineWidth = Math.max(1.5, Number(lay.bg_border_width || 2.5));
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const kind = cfg.kind;
  const animT = Math.max(0, Number(elapsedSec) || 0);

  // 0) Multi-tint Soft Cloud Watercolor Mist Bed
  if (kind === 'soft_cloud') {
    const rawTint = [lay.bg_color, lay.bg_color2].filter(Boolean).join(',');
    const cleanTint = String(rawTint || '').trim().toLowerCase();
    const isNeutral = !cleanTint || cleanTint === '#000000' || cleanTint === '#000000,#000000';
    const stops = parseColorStops(isNeutral ? '#F4EEE2,#EAE0CE' : rawTint, [244, 238, 226]);
    const baseRgb = stops[0];
    const endRgb = stops[stops.length - 1];
    const mistRgb = mixRgb(baseRgb, [255, 255, 255], 0.50);
    const edgeWashRgb = mixRgb(endRgb, [215, 220, 228], 0.14);

    const pad = Math.min(20, rw * 0.04, rh * 0.04);
    const bodyGrad = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
    bodyGrad.addColorStop(0, rgbCss(baseRgb, 0.96));
    bodyGrad.addColorStop(1, rgbCss(endRgb, 0.94));
    ctx.fillStyle = bodyGrad;
    roundRectPath(ctx, rx + pad, ry + pad, Math.max(16, rw - pad * 2), Math.max(16, rh - pad * 2), Math.max(28, (rad || 16) + 14));
    ctx.fill();

    for (let k = 0; k < 10; k++) {
      const u = (k + 0.5) / 10;
      const waveY = (Math.sin(k * 2.1) * 0.5 + 0.5) * 14;
      const px = rx + rw * u;
      const radP = Math.max(44, rw * 0.13);
      for (const py of [ry + pad + waveY, ry + rh - pad - waveY]) {
        const pg = ctx.createRadialGradient(px, py, 0, px, py, radP);
        pg.addColorStop(0, rgbCss(baseRgb, 0.72));
        pg.addColorStop(0.55, rgbCss(edgeWashRgb, 0.32));
        pg.addColorStop(1, rgbCss(edgeWashRgb, 0));
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py, radP, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (let m = 0; m < 5; m++) {
      const mx = rx + rw * (0.20 + m * 0.15);
      const my = ry + rh * (0.28 + ((m % 2) * 0.40));
      const mr = Math.max(70, Math.min(rw, rh) * 0.34);
      const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
      mg.addColorStop(0, rgbCss(mistRgb, 0.54));
      mg.addColorStop(0.65, rgbCss(baseRgb, 0.18));
      mg.addColorStop(1, rgbCss(baseRgb, 0));
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  // 0.1) Luxury Champagne Gold Frosted Card
  if (kind === 'champagne_gold') {
    const r = Math.max(0, Math.min(rad || 18, rw / 2, rh / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(217, 155, 38, 0.30)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 5;
    roundRectPath(ctx, rx, ry, rw, rh, r);
    const cg = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
    cg.addColorStop(0, 'rgba(255, 249, 232, 0.90)');
    cg.addColorStop(0.5, 'rgba(250, 224, 152, 0.86)');
    cg.addColorStop(1, 'rgba(232, 184, 72, 0.88)');
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, r);
    ctx.clip();
    const aura = ctx.createRadialGradient(rx + rw * 0.5, ry + rh * 0.32, Math.min(rw, rh) * 0.08, rx + rw * 0.5, ry + rh * 0.48, Math.max(rw, rh) * 0.72);
    aura.addColorStop(0, 'rgba(255, 253, 240, 0.62)');
    aura.addColorStop(0.55, 'rgba(246, 202, 94, 0.16)');
    aura.addColorStop(1, 'rgba(217, 155, 38, 0.10)');
    ctx.fillStyle = aura;
    ctx.fillRect(rx, ry, rw, rh);

    const sheenCycle = ((animT * 0.28) % 1.4) - 0.2;
    const sx = rx + rw * sheenCycle;
    const sg = ctx.createLinearGradient(sx - rw * 0.24, ry, sx + rw * 0.24, ry + rh * 0.45);
    sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sg.addColorStop(0.5, 'rgba(255, 255, 244, 0.42)');
    sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(rx, ry, rw, rh);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(rx + r, ry + 1.5); ctx.lineTo(rx + rw - r, ry + 1.5); ctx.stroke();

    const trimG = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
    trimG.addColorStop(0, '#FFF5CC');
    trimG.addColorStop(0.5, '#F6CA5E');
    trimG.addColorStop(1, '#D99B26');
    ctx.strokeStyle = trimG;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, rx + 7, ry + 7, rw - 14, rh - 14, Math.max(4, r - 5));
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // 0.2) Translucent Sapphire-Emerald Aurora Frosted Ribbon Card
  if (kind === 'aurora_frost') {
    const r = Math.max(0, Math.min(rad || 20, rw / 2, rh / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(56, 189, 248, 0.28)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, rx, ry, rw, rh, r);
    const ag = ctx.createLinearGradient(rx, ry, rx + rw * 0.45, ry + rh);
    ag.addColorStop(0, 'rgba(11, 44, 77, 0.86)');
    ag.addColorStop(0.52, 'rgba(14, 90, 111, 0.80)');
    ag.addColorStop(1, 'rgba(16, 126, 103, 0.84)');
    ctx.fillStyle = ag;
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, r);
    ctx.clip();
    const waveShift = Math.sin(animT * 0.9) * rw * 0.12;
    const ag1 = ctx.createRadialGradient(rx + rw * 0.34 + waveShift, ry + rh * 0.22, 16, rx + rw * 0.34 + waveShift, ry + rh * 0.22, Math.max(rw, rh) * 0.65);
    ag1.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
    ag1.addColorStop(0.45, 'rgba(52, 211, 153, 0.22)');
    ag1.addColorStop(1, 'rgba(14, 90, 111, 0)');
    ctx.fillStyle = ag1;
    ctx.fillRect(rx, ry, rw, rh);

    const ag2 = ctx.createRadialGradient(rx + rw * 0.72 - waveShift * 0.7, ry + rh * 0.75, 16, rx + rw * 0.72 - waveShift * 0.7, ry + rh * 0.75, Math.max(rw, rh) * 0.58);
    ag2.addColorStop(0, 'rgba(110, 231, 183, 0.30)');
    ag2.addColorStop(0.5, 'rgba(99, 102, 241, 0.14)');
    ag2.addColorStop(1, 'rgba(11, 44, 77, 0)');
    ctx.fillStyle = ag2;
    ctx.fillRect(rx, ry, rw, rh);

    const sheenCycle = ((animT * 0.24) % 1.4) - 0.2;
    const sx = rx + rw * sheenCycle;
    const fg = ctx.createLinearGradient(sx - rw * 0.2, ry, sx + rw * 0.2, ry + rh * 0.6);
    fg.addColorStop(0, 'rgba(255, 255, 255, 0)');
    fg.addColorStop(0.5, 'rgba(224, 242, 254, 0.24)');
    fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(rx, ry, rw, rh);

    ctx.strokeStyle = 'rgba(224, 247, 255, 0.86)';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, rx + 2, ry + 2, rw - 4, rh - 4, Math.max(2, r - 2));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.52)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, rx + 11, ry + 11, rw - 22, rh - 22, Math.max(2, r - 8));
    ctx.stroke();

    const glints = [
      [rx + 22, ry + 22, 11],
      [rx + rw - 22, ry + 22, 10],
      [rx + 22, ry + rh - 22, 9],
      [rx + rw - 22, ry + rh - 22, 11],
      [rx + rw * 0.5, ry + 14, 12],
      [rx + rw * 0.5, ry + rh - 14, 10],
    ];
    for (let gi = 0; gi < glints.length; gi++) {
      const [gx, gy, gr] = glints[gi];
      const tw = 0.58 + 0.42 * Math.sin(animT * 2.8 + gi * 1.4);
      drawMiniStar4(ctx, gx, gy, gr * tw, [224, 247, 255], 0.90, animT * 0.6 + gi);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // 0.3) Luminous Vietnamese Crimson-Vermilion Silk Brocade Card (ZERO black)
  if (kind === 'vn_lantern_silk') {
    const r = Math.max(0, Math.min(rad || 18, rw / 2, rh / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(130, 18, 18, 0.32)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    roundRectPath(ctx, rx, ry, rw, rh, r);
    const sg = ctx.createRadialGradient(rx + rw * 0.5, ry + rh * 0.42, Math.min(rw, rh) * 0.08, rx + rw * 0.5, ry + rh * 0.5, Math.max(rw, rh) * 0.78);
    sg.addColorStop(0, '#DC2626');
    sg.addColorStop(0.55, '#B91C1C');
    sg.addColorStop(1, '#991B1B');
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, r);
    ctx.clip();
    const cell = 44;
    const modY = ((animT * -18) % cell + cell) % cell;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let y = ry - cell * 2 + modY; y < ry + rh + cell * 2; y += cell) {
      for (let x = rx - cell; x < rx + rw + cell; x += cell) {
        const cx = x + cell * 0.5;
        const cy = y + cell * 0.5;
        ctx.moveTo(cx, y); ctx.lineTo(x + cell, cy); ctx.lineTo(cx, y + cell); ctx.lineTo(x, cy); ctx.closePath();
      }
    }
    ctx.stroke();

    const gFiligree = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
    gFiligree.addColorStop(0, '#FEF08A');
    gFiligree.addColorStop(0.5, '#F59E0B');
    gFiligree.addColorStop(1, '#FDE047');
    ctx.strokeStyle = gFiligree;
    ctx.lineWidth = 3.2;
    roundRectPath(ctx, rx + 10, ry + 10, rw - 20, rh - 20, Math.max(4, r - 6));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, rx + 18, ry + 18, rw - 36, rh - 36, Math.max(2, r - 10));
    ctx.stroke();

    const padL = 28;
    const lScale = Math.max(0.85, Math.min(1.25, Math.min(rw, rh) / 480));
    drawLotusCornerMotif(ctx, rx + padL, ry + padL, lScale, -Math.PI * 0.25, '#FDE047');
    drawLotusCornerMotif(ctx, rx + rw - padL, ry + padL, lScale, Math.PI * 0.25, '#FDE047');
    drawLotusCornerMotif(ctx, rx + padL, ry + rh - padL, lScale, -Math.PI * 0.75, '#FDE047');
    drawLotusCornerMotif(ctx, rx + rw - padL, ry + rh - padL, lScale, Math.PI * 0.75, '#FDE047');
    ctx.restore();
    ctx.restore();
    return;
  }

  // 0.4) Sunlit Cathedral Vellum & Golden Tyndall Light Rays Card
  if (kind === 'cathedral_vellum') {
    const r = Math.max(0, Math.min(rad || 18, rw / 2, rh / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(220, 178, 92, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, rx, ry, rw, rh, r);
    const rawCol = [lay.bg_color, lay.bg_color2].filter(Boolean).join(',');
    const useCustom = rawCol && !/^#000000$/i.test(rawCol.trim());
    if (useCustom) {
      const stops = parseColorStops(rawCol, [248, 239, 224]);
      const vg = ctx.createLinearGradient(rx, ry, rx, ry + rh);
      vg.addColorStop(0, rgbCss(mixRgb(stops[0], [255, 255, 255], 0.25), 0.92));
      vg.addColorStop(1, rgbCss(stops[stops.length - 1], 0.90));
      ctx.fillStyle = vg;
    } else {
      const vg = ctx.createLinearGradient(rx, ry, rx + rw * 0.25, ry + rh);
      vg.addColorStop(0, 'rgba(255, 253, 247, 0.92)');
      vg.addColorStop(0.55, 'rgba(248, 239, 224, 0.90)');
      vg.addColorStop(1, 'rgba(239, 224, 196, 0.88)');
      ctx.fillStyle = vg;
    }
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, r);
    ctx.clip();
    const warmGlow = ctx.createRadialGradient(rx + rw * 0.24, ry + rh * 0.12, 12, rx + rw * 0.32, ry + rh * 0.28, Math.max(rw, rh) * 0.85);
    warmGlow.addColorStop(0, 'rgba(255, 248, 214, 0.78)');
    warmGlow.addColorStop(0.5, 'rgba(253, 230, 138, 0.24)');
    warmGlow.addColorStop(1, 'rgba(248, 239, 224, 0)');
    ctx.fillStyle = warmGlow;
    ctx.fillRect(rx, ry, rw, rh);

    const rayDrift = Math.sin(animT * 0.75) * rw * 0.08;
    for (let ri = 0; ri < 4; ri++) {
      const beamStartX = rx + rw * (0.04 + ri * 0.24) + rayDrift * (ri % 2 === 0 ? 1 : -0.7);
      const beamTopW = rw * (0.14 + (ri % 2) * 0.05);
      const beamShiftX = rw * 0.42;
      const beamG = ctx.createLinearGradient(beamStartX, ry, beamStartX + beamShiftX, ry + rh);
      beamG.addColorStop(0, 'rgba(255, 236, 170, 0.42)');
      beamG.addColorStop(0.55, 'rgba(253, 214, 108, 0.18)');
      beamG.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(beamStartX, ry - 10);
      ctx.lineTo(beamStartX + beamTopW, ry - 10);
      ctx.lineTo(beamStartX + beamTopW + beamShiftX, ry + rh + 10);
      ctx.lineTo(beamStartX + beamShiftX - beamTopW * 0.25, ry + rh + 10);
      ctx.closePath();
      ctx.fill();
    }

    for (let di = 0; di < 18; di++) {
      const u1 = seeded01(di * 13 + 3);
      const u2 = seeded01(di * 13 + 7);
      const dx = rx + ((u1 * rw + Math.sin(animT * 0.8 + di) * 18) % rw + rw) % rw;
      const dy = ry + ((u2 * rh - animT * (14 + (di % 3) * 6)) % rh + rh) % rh;
      const dr = 1.8 + (di % 3) * 1.1;
      const da = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(animT * 2.5 + di));
      ctx.fillStyle = `rgba(218, 152, 24, ${da.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = 'rgba(217, 155, 38, 0.45)';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, rx + 8, ry + 8, rw - 16, rh - 16, Math.max(4, r - 5));
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // 1) Prayer Bookmark Cards (rich deep gradient + inner gold hairlines + vignette)
  if (kind === 'prayer') {
    const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.5, baseColor);
    grad.addColorStop(1, rgbaStr(baseColor, 0.94));
    roundRectPath(ctx, rx, ry, rw, rh, rad);
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft radial inner glow
    const rg = ctx.createRadialGradient(rx + rw * 0.5, ry + rh * 0.42, rw * 0.05, rx + rw * 0.5, ry + rh * 0.5, rw * 0.72);
    rg.addColorStop(0, 'rgba(255,250,235,0.08)');
    rg.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = rg;
    ctx.fill();

    // Subtle inner gold filigree hairline frame
    ctx.strokeStyle = rgbaStr(cfg.accent || '#DEC075', 0.34);
    ctx.lineWidth = 2;
    roundRectPath(ctx, rx + 18, ry + 18, rw - 36, rh - 36, Math.max(0, rad - 6));
    ctx.stroke();
    ctx.restore();
    return;
  }

  // 2) Kraft Paper / Torn Note / Clipboard / Stamped Letter
  if (kind === 'kraft' || kind === 'parchment' || kind === 'hymnal') {
    ctx.save();
    if (cfg.torn) traceHandTornPath(ctx, rx, ry, rw, rh, 4.8, 77);
    else roundRectPath(ctx, rx, ry, rw, rh, rad || 8);
    ctx.fillStyle = baseColor;
    ctx.fill();
    ctx.clip();

    // Warm paper aging radial vignette
    const vg = ctx.createRadialGradient(rx + rw * 0.5, ry + rh * 0.45, rw * 0.15, rx + rw * 0.5, ry + rh * 0.5, Math.max(rw, rh) * 0.65);
    vg.addColorStop(0, 'rgba(255,252,240,0.18)');
    vg.addColorStop(1, 'rgba(92,56,24,0.24)');
    ctx.fillStyle = vg;
    ctx.fillRect(rx, ry, rw, rh);

    // Paper fibers
    ctx.fillStyle = 'rgba(85,52,22,0.09)';
    for (let i = 0; i < 65; i++) {
      const fx = rx + hash01(i * 3.7 + 1) * rw;
      const fy = ry + hash01(i * 5.3 + 2) * rh;
      const fw = 2 + hash01(i * 9.1) * 10;
      ctx.fillRect(fx, fy, fw, 1.4);
    }

    if (kind === 'hymnal') {
      // Subtle musical staves
      ctx.strokeStyle = 'rgba(110,75,38,0.12)';
      ctx.lineWidth = 1.2;
      for (let sy = ry + 120; sy < ry + rh - 80; sy += 130) {
        for (let line = 0; line < 5; line++) {
          ctx.beginPath();
          ctx.moveTo(rx + 36, sy + line * 10);
          ctx.lineTo(rx + rw - 36, sy + line * 10);
          ctx.stroke();
        }
      }
    }

    // Inner stitched / twine / classic double rule border
    ctx.strokeStyle = rgbaStr(cfg.twine || cfg.accent || '#6B4423', 0.55);
    ctx.lineWidth = cfg.twine ? 3 : 2;
    if (cfg.stitch) ctx.setLineDash([10, 7]);
    roundRectPath(ctx, rx + 20, ry + 20, rw - 40, rh - 40, 6);
    ctx.stroke();
    ctx.setLineDash([]);

    if (cfg.rivets) {
      for (const [cx, cy] of [[rx + 32, ry + 32], [rx + rw - 32, ry + 32], [rx + 32, ry + rh - 32], [rx + rw - 32, ry + rh - 32]]) {
        ctx.fillStyle = '#B47B3E';
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Translucent masking tape at top corners
    if (cfg.tape) {
      for (const [tx, ty, ang] of [[rx + 56, ry + 14, -0.35], [rx + rw - 56, ry + 14, 0.35]]) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(255,250,235,0.62)';
        ctx.fillRect(-42, -12, 84, 24);
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  // 3) Plaid / Tartan / Gingham Outer Frame + Crisp Inner Card
  if (kind === 'plaid') {
    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, rad || 16);
    ctx.clip();
    drawPlaidPatternFill(ctx, rx, ry, rw, rh, cfg);
    const inset = 34;
    roundRectPath(ctx, rx + inset, ry + inset, rw - inset * 2, rh - inset * 2, Math.max(8, (rad || 16) - 6));
    ctx.fillStyle = cfg.inner || '#FCF8F0';
    ctx.fill();
    ctx.strokeStyle = cfg.frame || '#7F1D1D';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // 4) Grid Notebook Page
  if (kind === 'notebook') {
    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, rad || 10);
    ctx.fillStyle = baseColor;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(59,130,246,0.14)';
    ctx.lineWidth = 1.2;
    for (let gx = rx + 32; gx < rx + rw; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx, ry); ctx.lineTo(gx, ry + rh); ctx.stroke();
    }
    for (let gy = ry + 32; gy < ry + rh; gy += 32) {
      ctx.beginPath(); ctx.moveTo(rx, gy); ctx.lineTo(rx + rw, gy); ctx.stroke();
    }
    // Red vertical margin line
    ctx.strokeStyle = 'rgba(220,38,38,0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rx + 68, ry); ctx.lineTo(rx + 68, ry + rh); ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // 5) Old Photo / Polaroid / 35mm Film Strip / Archive Matte
  if (kind === 'polaroid' || kind === 'film_strip' || kind === 'photo_mount' || kind === 'archive_matte') {
    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, rad || 6);
    if (kind === 'polaroid') {
      ctx.fillStyle = '#FAF6EE';
      ctx.fill();
      ctx.fillStyle = baseColor;
      ctx.fillRect(rx + 28, ry + 28, rw - 56, rh - 110);
    } else if (kind === 'film_strip') {
      ctx.fillStyle = baseColor;
      ctx.fill();
      ctx.fillStyle = 'rgba(245,235,215,0.82)';
      for (let sy = ry + 22; sy < ry + rh - 24; sy += 46) {
        ctx.fillRect(rx + 12, sy, 18, 26);
        ctx.fillRect(rx + rw - 30, sy, 18, 26);
      }
      ctx.strokeStyle = rgbaStr(cfg.accent, 0.32);
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 42, ry + 18, rw - 84, rh - 36);
    } else if (kind === 'photo_mount') {
      ctx.fillStyle = baseColor;
      ctx.fill();
      ctx.fillStyle = '#231D18';
      const cs = 36;
      for (const [cx, cy, dx, dy] of [[rx, ry, 1, 1], [rx + rw, ry, -1, 1], [rx, ry + rh, 1, -1], [rx + rw, ry + rh, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx * cs, cy);
        ctx.lineTo(cx, cy + dy * cs);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.fillStyle = baseColor;
      ctx.fill();
      ctx.strokeStyle = '#EFE6D5';
      ctx.lineWidth = 4;
      ctx.strokeRect(rx + 22, ry + 22, rw - 44, rh - 44);
      ctx.strokeStyle = rgbaStr(cfg.accent, 0.55);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 32, ry + 32, rw - 64, rh - 64);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // 6) Christmas & Festive Specialty Cards
  if (kind.startsWith('xmas_') || kind === 'vet_flag') {
    ctx.save();
    roundRectPath(ctx, rx, ry, rw, rh, rad || 18);
    ctx.clip();

    if (kind === 'xmas_candy') {
      // Diagonal red/white candy stripe border
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 14;
      for (let d = -rh; d < rw + rh; d += 36) {
        ctx.beginPath(); ctx.moveTo(rx + d, ry); ctx.lineTo(rx + d + rh, ry + rh); ctx.stroke();
      }
      roundRectPath(ctx, rx + 26, ry + 26, rw - 52, rh - 52, 12);
      ctx.fillStyle = baseColor;
      ctx.fill();
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (kind === 'xmas_starry' || kind === 'xmas_bethlehem') {
      const g = ctx.createLinearGradient(rx, ry, rx, ry + rh);
      g.addColorStop(0, '#071428');
      g.addColorStop(0.5, baseColor);
      g.addColorStop(1, '#102F54');
      ctx.fillStyle = g;
      ctx.fillRect(rx, ry, rw, rh);
      // Aurora / Bethlehem rays
      if (kind === 'xmas_bethlehem') {
        const rg = ctx.createRadialGradient(rx + rw * 0.5, ry + 55, 8, rx + rw * 0.5, ry + 55, rw * 0.72);
        rg.addColorStop(0, 'rgba(253,224,71,0.34)');
        rg.addColorStop(0.5, 'rgba(253,224,71,0.08)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(rx, ry, rw, rh);
      } else {
        const ag = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh * 0.45);
        ag.addColorStop(0, 'rgba(56,189,248,0.16)');
        ag.addColorStop(0.5, 'rgba(16,185,129,0.12)');
        ag.addColorStop(1, 'rgba(99,102,241,0.14)');
        ctx.fillStyle = ag;
        ctx.fillRect(rx, ry, rw, rh * 0.5);
      }
      // Twinkling stars & drifting snow
      for (let i = 0; i < 22; i++) {
        const sx = rx + 24 + hash01(i * 4.3 + 11) * (rw - 48);
        const sy = ry + 24 + ((hash01(i * 7.1 + 3) * rh + elapsedSec * 14 * (0.4 + hash01(i))) % (rh - 48));
        const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 2.4 + i);
        if (i % 3 === 0) drawSixBranchSnowflake(ctx, sx, sy, 6 + hash01(i * 2) * 5, '#E0F2FE', 0.42 * pulse);
        else drawGlowingFourStar(ctx, sx, sy, 3 + hash01(i * 5) * 4, '#FDE68A', 0.65 * pulse);
      }
      ctx.strokeStyle = rgbaStr(cfg.accent, 0.52);
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, rx + 16, ry + 16, rw - 32, rh - 32, Math.max(8, (rad || 18) - 4));
      ctx.stroke();
    } else if (kind === 'xmas_pine_snow') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(rx, ry, rw, rh);
      // Wavy snowdrift cap on top edge
      ctx.fillStyle = 'rgba(240,249,255,0.92)';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + rw, ry);
      ctx.lineTo(rx + rw, ry + 34);
      for (let sx = rx + rw; sx >= rx; sx -= 44) {
        const wave = 24 + Math.sin(sx * 0.03) * 10;
        ctx.lineTo(sx, ry + wave);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(224,242,254,0.45)';
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, rx + 16, ry + 16, rw - 32, rh - 32, 12);
      ctx.stroke();
    } else if (kind === 'xmas_gingerbread') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(rx, ry, rw, rh);
      // White icing scalloped border
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 5;
      ctx.setLineDash([14, 10]);
      roundRectPath(ctx, rx + 20, ry + 20, rw - 40, rh - 40, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (kind === 'xmas_hearth') {
      const g = ctx.createRadialGradient(rx + rw * 0.5, ry + rh * 0.85, 20, rx + rw * 0.5, ry + rh * 0.5, Math.max(rw, rh) * 0.72);
      g.addColorStop(0, '#6B3418');
      g.addColorStop(0.55, baseColor);
      g.addColorStop(1, '#1E0E08');
      ctx.fillStyle = g;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = rgbaStr(cfg.accent, 0.55);
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, rx + 18, ry + 18, rw - 36, rh - 36, 12);
      ctx.stroke();
    } else if (kind === 'xmas_ice') {
      const g = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
      g.addColorStop(0, '#F0F8FF');
      g.addColorStop(0.5, baseColor);
      g.addColorStop(1, '#CFE5F7');
      ctx.fillStyle = g;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = 'rgba(148,163,184,0.65)';
      ctx.lineWidth = 3;
      roundRectPath(ctx, rx + 16, ry + 16, rw - 32, rh - 32, 14);
      ctx.stroke();
    } else if (kind === 'xmas_stained') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(rx, ry, rw, rh);
      const jewels = ['#DC2626', '#2563EB', '#F59E0B', '#16A34A'];
      const bw = 22;
      for (let i = 0; i < Math.ceil(rw / 60); i++) {
        ctx.fillStyle = rgbaStr(jewels[i % 4], 0.72);
        ctx.fillRect(rx + i * 60, ry, 58, bw);
        ctx.fillRect(rx + i * 60, ry + rh - bw, 58, bw);
      }
      ctx.strokeStyle = '#F5D061';
      ctx.lineWidth = 3;
      roundRectPath(ctx, rx + bw + 4, ry + bw + 4, rw - (bw + 4) * 2, rh - (bw + 4) * 2, 10);
      ctx.stroke();
    } else if (kind === 'vet_flag') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 8;
      roundRectPath(ctx, rx + 10, ry + 10, rw - 20, rh - 20, 12);
      ctx.stroke();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 3;
      roundRectPath(ctx, rx + 22, ry + 22, rw - 44, rh - 44, 8);
      ctx.stroke();
    } else {
      // xmas_velvet, xmas_letter
      ctx.fillStyle = baseColor;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = rgbaStr(cfg.accent || '#F5D061', 0.72);
      ctx.lineWidth = 3;
      roundRectPath(ctx, rx + 16, ry + 16, rw - 32, rh - 32, Math.max(8, (rad || 16) - 4));
      ctx.stroke();
      ctx.strokeStyle = rgbaStr(cfg.accent || '#F5D061', 0.38);
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, rx + 26, ry + 26, rw - 52, rh - 52, Math.max(4, (rad || 16) - 8));
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // 7) Framed Inner Light (e.g. terracotta_botanical, sage_gratitude_frame, winter_sage_wreath)
  if (kind === 'framed_inner_light') {
    roundRectPath(ctx, rx, ry, rw, rh, rad || 16);
    ctx.fillStyle = baseColor;
    ctx.fill();
    const pad = 26;
    roundRectPath(ctx, rx + pad, ry + pad, rw - pad * 2, rh - pad * 2, Math.max(8, (rad || 16) - 6));
    ctx.fillStyle = cfg.inner || '#FBF6EE';
    ctx.fill();
    ctx.strokeStyle = rgbaStr(cfg.accent || baseColor, 0.45);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return;
  }

  // 8) Minimal Stationery & Framed Dark
  roundRectPath(ctx, rx, ry, rw, rh, rad || 14);
  ctx.fillStyle = baseColor;
  ctx.fill();
  ctx.strokeStyle = rgbaStr(cfg.accent || '#D4B475', 0.55);
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, rx + 16, ry + 16, rw - 32, rh - 32, Math.max(6, (rad || 14) - 6));
  ctx.stroke();
  ctx.restore();
}

function drawCardSkinWithEdgeFeather(ctx, rx, ry, rw, rh, rad, lay, elapsedSec) {
  const rawStyle = lay._customBgColor ? 'solid' : (lay.bg_style || 'solid');
  const cfg = CARD_SKINS[rawStyle];
  const edgeFeather = Math.max(0, Number(lay.bg_edge_feather ?? cfg?.feather ?? 0));

  if (edgeFeather <= 1 || !hasCanvasFactory()) {
    drawCardSkinCore(ctx, rx, ry, rw, rh, rad, lay, elapsedSec);
    return;
  }

  // Render card skin onto scratch canvas & apply smooth top/bottom alpha feather via destination-in!
  const pad = 12;
  const sc = getScratchCanvas('cardSkin', rw + pad * 2, rh + pad * 2);
  if (!sc) {
    drawCardSkinCore(ctx, rx, ry, rw, rh, rad, lay, elapsedSec);
    return;
  }
  sc.ctx.save();
  sc.ctx.translate(pad - rx, pad - ry);
  drawCardSkinCore(sc.ctx, rx, ry, rw, rh, rad, lay, elapsedSec);
  sc.ctx.restore();

  const fPx = Math.min(rh * 0.24, edgeFeather * 1.45);
  sc.ctx.save();
  sc.ctx.globalCompositeOperation = 'destination-in';
  const g = sc.ctx.createLinearGradient(0, pad, 0, pad + rh);
  const stop = clamp(fPx / Math.max(1, rh), 0.02, 0.28);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(stop, 'rgba(0,0,0,1)');
  g.addColorStop(1 - stop, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  sc.ctx.fillStyle = g;
  sc.ctx.fillRect(0, 0, sc.canvas.width, sc.canvas.height);
  sc.ctx.restore();

  ctx.drawImage(sc.canvas, rx - pad, ry - pad);
}

// Vector glyph painter for Bookmarks & Top Mascots (clean crisp vector geometry)
function drawEmblemVector(ctx, styleId, cx, cy, r, accentColor = '#F5D061', t = 0) {
  const id = String(styleId || '');
  ctx.save();
  ctx.translate(cx, cy);
  const pulse = 1 + 0.03 * Math.sin(t * 2.4);
  ctx.scale(pulse, pulse);

  if (id.includes('cross')) {
    // Golden radiant cross
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.4);
    g.addColorStop(0, rgbaStr('#FEF08A', 0.55));
    g.addColorStop(1, rgbaStr('#FEF08A', 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath();
    ctx.rect(-r * 0.16, -r * 0.88, r * 0.32, r * 1.76);
    ctx.rect(-r * 0.62, -r * 0.36, r * 1.24, r * 0.3);
    ctx.fill();
    ctx.stroke();
  } else if (id.includes('dove')) {
    // Peace dove with gentle wing flutter + rose/olive sprig
    const flap = Math.sin(t * 4.5) * 0.14;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(148,163,184,0.5)';
    ctx.lineWidth = 1.4;
    // Left wing
    ctx.save(); ctx.rotate(-0.35 + flap);
    ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.18, r * 0.58, r * 0.24, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Right wing
    ctx.save(); ctx.rotate(0.35 - flap);
    ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.18, r * 0.58, r * 0.24, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Body & head
    ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.34, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.28, -r * 0.14, r * 0.16, 0, Math.PI * 2); ctx.fill();
    // Accent rose or olive branch
    ctx.fillStyle = id.includes('rose') ? '#E11D48' : '#22C55E';
    ctx.beginPath(); ctx.arc(r * 0.46, -r * 0.06, r * 0.12, 0, Math.PI * 2); ctx.fill();
  } else if (id.includes('star') || id.includes('bethlehem')) {
    drawGlowingFourStar(ctx, 0, 0, r * 0.95, '#FDE047', 1);
  } else if (id.includes('snow')) {
    drawSixBranchSnowflake(ctx, 0, 0, r * 0.82, '#E0F2FE', 0.95);
  } else if (id.includes('heart')) {
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.65);
    ctx.bezierCurveTo(-r * 0.95, r * 0.05, -r * 0.85, -r * 0.85, 0, -r * 0.25);
    ctx.bezierCurveTo(r * 0.85, -r * 0.85, r * 0.95, r * 0.05, 0, r * 0.65);
    ctx.fill();
  } else if (id.includes('crown')) {
    ctx.fillStyle = '#F5D061';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * 0.45);
    ctx.lineTo(-r * 0.78, -r * 0.35);
    ctx.lineTo(-r * 0.28, r * 0.05);
    ctx.lineTo(0, -r * 0.62);
    ctx.lineTo(r * 0.28, r * 0.05);
    ctx.lineTo(r * 0.78, -r * 0.35);
    ctx.lineTo(r * 0.72, r * 0.45);
    ctx.closePath();
    ctx.fill();
  } else if (id.includes('rose') || id.includes('flower') || id.includes('tulip') || id.includes('peony') || id.includes('sunflower') || id.includes('daisy')) {
    const pCol = id.includes('sunflower') ? '#FACC15' : (id.includes('rose') ? '#E11D48' : accentColor);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 6);
      ctx.fillStyle = pCol;
      ctx.beginPath(); ctx.ellipse(0, -r * 0.4, r * 0.26, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  } else if (id.includes('candle')) {
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(-r * 0.22, -r * 0.1, r * 0.44, r * 0.85);
    const fl = ctx.createRadialGradient(0, -r * 0.42, 2, 0, -r * 0.42, r * 0.52);
    fl.addColorStop(0, '#FEF08A');
    fl.addColorStop(0.5, 'rgba(245,158,11,0.55)');
    fl.addColorStop(1, 'rgba(245,158,11,0)');
    ctx.fillStyle = fl;
    ctx.beginPath(); ctx.arc(0, -r * 0.42, r * 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.4, r * 0.14, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id.includes('maple') || id.includes('autumn') || id.includes('wreath') || id.includes('olive') || id.includes('wheat') || id.includes('clover')) {
    ctx.fillStyle = id.includes('maple') || id.includes('autumn') ? '#EA580C' : (id.includes('wheat') ? '#EAB308' : '#22C55E');
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.45);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.36, r * 0.18, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else {
    // Classic golden seal emblem with 5-point star
    ctx.fillStyle = accentColor;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFFDF5';
    drawStarPolygon(ctx, 0, 0, 5, r * 0.46, r * 0.2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBookmarkRibbon(ctx, rx, ry, rw, rh, lay, t) {
  if (!lay.bg_bookmark_enabled) return;
  const style = String(lay.bg_bookmark_style || 'swallowtail');
  const bw = clamp(Number(lay.bg_bookmark_width || 44), 24, 90);
  const bh = clamp(Number(lay.bg_bookmark_height || 82), 40, 140);
  const inset = Number(lay.bg_bookmark_inset ?? 36);
  const pos = String(lay.bg_bookmark_pos || 'top-left');
  const color = normalizeHex(lay.bg_bookmark_color, '#DEC075');

  const bx = pos.includes('right') ? (rx + rw - inset - bw) : (rx + inset);
  const by = ry - 6;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.36)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  if (style === 'gold_wax_seal') {
    const r = bw * 0.56;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(bx + bw / 2, by + r + 14, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,220,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx + bw / 2, by + r + 14, r * 0.78, 0, Math.PI * 2); ctx.stroke();
  } else {
    // Swallowtail ribbon body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw / 2, by + bh - bw * 0.36);
    ctx.lineTo(bx, by + bh);
    ctx.closePath();
    ctx.fill();

    // Inner gold thread border
    ctx.strokeStyle = 'rgba(255,252,235,0.48)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Optional emblem inside ribbon
    if (style !== 'swallowtail') {
      ctx.shadowBlur = 0;
      drawEmblemVector(ctx, style, bx + bw / 2, by + bh * 0.42, bw * 0.34, '#FFFDF5', t);
    }
  }
  ctx.restore();
}

function drawTopMascot(ctx, rx, ry, rw, lay, t) {
  const mascot = String(lay.bg_top_mascot || 'none');
  if (!mascot || mascot === 'none') return;
  const scale = clamp(Number(lay.bg_top_mascot_scale ?? 100) / 100, 0.5, 1.8);
  const offX = Number(lay.bg_top_mascot_offset_x || 0);
  const offY = Number(lay.bg_top_mascot_offset_y || 0);
  const bob = Math.sin(t * 2.1) * 4;
  const cx = rx + rw * 0.5 + offX;
  const cy = ry + 6 + offY + bob;
  const r = 34 * scale;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  drawEmblemVector(ctx, mascot, cx, cy, r, '#F5D061', t);
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════
// 6. Layer Renderers (`scroll`, `textcard`, `solid_mask`, `decor`)
// ═══════════════════════════════════════════════════════════════════

function parseCssGradientOrStops(spec, fallbackColors) {
  const raw = String(spec || '').trim();
  if (!raw || raw === 'transparent' || raw === 'none') {
    return { isTransparent: true, stops: [] };
  }
  const matches = raw.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}/gi);
  if (matches && matches.length > 0) {
    return { isTransparent: false, stops: matches };
  }
  return { isTransparent: false, stops: fallbackColors };
}

function makeLinearBgStyle(ctx, spec, x0, y0, x1, y1, fallbackColors) {
  const parsed = parseCssGradientOrStops(spec, fallbackColors);
  if (parsed.isTransparent || parsed.stops.length === 0) return null;
  if (parsed.stops.length === 1) return parsed.stops[0];
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < parsed.stops.length; i++) {
    g.addColorStop(i / Math.max(1, parsed.stops.length - 1), parsed.stops[i]);
  }
  return g;
}

function drawSoftCloudLinesMist(ctx, lineRects, colorSpec, opacity = 0.92) {
  if (!ctx || !lineRects || !lineRects.length) return;
  const norm = String(colorSpec || '').trim().toLowerCase();
  const isNeutral = !norm || norm === '#000000' || norm === '#f3efe6' || norm === '#f4eee2' || norm === '#faf5eb';
  const stops = parseColorStops(isNeutral ? '#F4EEE2,#EAE0CE' : colorSpec, [244, 238, 226]);
  const baseRgb = stops[0];
  const endRgb = stops[stops.length - 1];
  const edgeRgb = isNeutral ? [234, 224, 206] : mixRgb(endRgb, [215, 224, 235], 0.16);
  const mistRgb = mixRgb(baseRgb, [255, 255, 255], 0.56);

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of lineRects) {
    if (r.x < minX) minX = r.x;
    if (r.y < minY) minY = r.y;
    if (r.x + r.w > maxX) maxX = r.x + r.w;
    if (r.y + r.h > maxY) maxY = r.y + r.h;
  }
  const margin = 64;
  const boxX = Math.floor(minX - margin);
  const boxY = Math.floor(minY - margin);
  const boxW = Math.max(4, Math.ceil(maxX - minX + margin * 2));
  const boxH = Math.max(4, Math.ceil(maxY - minY + margin * 2));
  const shapeSc = getScratchCanvas('softCloudShape', boxW, boxH);
  const blurSc = getScratchCanvas('softCloudBlur', boxW, boxH);
  if (!shapeSc || !blurSc) return;

  const sctx = shapeSc.ctx;
  const bctx = blurSc.ctx;
  sctx.save();
  sctx.translate(-boxX, -boxY);
  if (stops.length >= 2) {
    const bgG = sctx.createLinearGradient(minX, minY, maxX, maxY);
    for (let i = 0; i < stops.length; i++) bgG.addColorStop(i / (stops.length - 1), rgbCss(stops[i], 1));
    sctx.fillStyle = bgG;
  } else {
    sctx.fillStyle = rgbCss(baseRgb, 1);
  }
  for (const r of lineRects) {
    const padX = Math.max(16, r.fs * 0.28);
    const left = r.x - padX;
    const w = r.w + padX * 2;
    const top = r.y - r.fs * 0.56;
    const h = Math.max(r.h, r.fs * 1.24);
    roundRectPath(sctx, left, top, w, h, Math.min(h * 0.46, 48));
    sctx.fill();
  }
  sctx.globalCompositeOperation = 'source-atop';
  for (const r of lineRects) {
    const cy = r.y;
    for (const ex of [r.x, r.x + r.w]) {
      const eg = sctx.createRadialGradient(ex, cy, 0, ex, cy, Math.max(55, r.h * 0.72));
      eg.addColorStop(0, rgbCss(edgeRgb, 0.55));
      eg.addColorStop(1, rgbCss(edgeRgb, 0));
      sctx.fillStyle = eg;
      sctx.beginPath(); sctx.arc(ex, cy, Math.max(55, r.h * 0.72), 0, Math.PI * 2); sctx.fill();
    }
    const mg = sctx.createRadialGradient(r.x + r.w * 0.5, cy, 0, r.x + r.w * 0.5, cy, Math.max(52, r.h * 0.85));
    mg.addColorStop(0, rgbCss(mistRgb, 0.48));
    mg.addColorStop(1, rgbCss(baseRgb, 0));
    sctx.fillStyle = mg;
    sctx.beginPath(); sctx.arc(r.x + r.w * 0.5, cy, Math.max(52, r.h * 0.85), 0, Math.PI * 2); sctx.fill();
  }
  sctx.restore();

  bctx.save();
  if (supportsCtxFilter(bctx)) {
    try {
      bctx.filter = 'blur(24px)'; bctx.globalAlpha = 0.48; bctx.drawImage(shapeSc.canvas, 0, 0);
      bctx.filter = 'blur(12px)'; bctx.globalAlpha = 0.58; bctx.drawImage(shapeSc.canvas, 0, 0);
      bctx.filter = 'blur(5px)';  bctx.globalAlpha = 0.68; bctx.drawImage(shapeSc.canvas, 0, 0);
    } finally {
      bctx.filter = 'none';
    }
  } else {
    bctx.globalAlpha = 0.78;
    bctx.drawImage(shapeSc.canvas, 0, 0);
  }
  bctx.restore();

  ctx.save();
  ctx.globalAlpha *= clamp01(opacity);
  ctx.drawImage(blurSc.canvas, boxX, boxY);
  ctx.restore();
}

function buildAeScrollLineTimings(lines, lay) {
  const nonEmpty = [];
  for (let i = 0; i < lines.length; i++) {
    if (String(lines[i] || '').trim()) nonEmpty.push(i);
  }
  const start = Number(lay.start || 0);
  const rawEnd = Number(lay.end || 0);
  const dur = (Number.isFinite(rawEnd) && rawEnd < 9000 && rawEnd > start)
    ? (rawEnd - start)
    : (Number(lay._exportDuration) > 0 ? Number(lay._exportDuration) : 10.5);

  const weights = nonEmpty.map((i) => Math.max(4, String(lines[i]).trim().length + 4));
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const lineRanges = new Array(lines.length).fill(null);
  let curT = start;
  for (let k = 0; k < nonEmpty.length; k++) {
    const li = nonEmpty[k];
    const segDur = (weights[k] / totalW) * dur;
    lineRanges[li] = { start: curT, end: curT + segDur };
    curT += segDur;
  }
  return { nonEmpty, lineRanges, totalDur: dur };
}

function renderAeKineticScrollBody(ctx, ox, oy, L, lay, elapsedSec, aeMode) {
  const nfcLines = L.bodyLines.map((ln) => String(ln || '').normalize('NFC'));
  const { nonEmpty, lineRanges } = buildAeScrollLineTimings(nfcLines, lay);
  if (nonEmpty.length === 0) return;

  const evalTime = Math.max(0, Number(elapsedSec) || 0);
  let activeStepIdx = 0;
  let lineSubP = 0;
  const firstRange = lineRanges[nonEmpty[0]];
  const lastRange = lineRanges[nonEmpty[nonEmpty.length - 1]];

  if (firstRange && evalTime <= firstRange.start) {
    activeStepIdx = 0;
    lineSubP = 0;
  } else if (lastRange && evalTime >= lastRange.end) {
    activeStepIdx = nonEmpty.length - 1;
    lineSubP = 1;
  } else {
    for (let k = 0; k < nonEmpty.length; k++) {
      const lr = lineRanges[nonEmpty[k]];
      if (!lr) continue;
      if (evalTime >= lr.start && evalTime <= lr.end) {
        activeStepIdx = k;
        lineSubP = clamp01((evalTime - lr.start) / Math.max(0.05, lr.end - lr.start));
        break;
      }
      const nextLr = k + 1 < nonEmpty.length ? lineRanges[nonEmpty[k + 1]] : null;
      if (nextLr && evalTime > lr.end && evalTime < nextLr.start) {
        activeStepIdx = k;
        lineSubP = 1;
        break;
      }
    }
  }

  const activeLineIdx = nonEmpty[activeStepIdx] ?? 0;
  const nextActiveLineIdx = nonEmpty[Math.min(nonEmpty.length - 1, activeStepIdx + 1)] ?? activeLineIdx;
  const stepGlide = 0.16 * lineSubP + 0.84 * easeOutCubic(clamp01((lineSubP - 0.64) / 0.36));
  const scrollCursor = activeLineIdx + (nextActiveLineIdx - activeLineIdx) * stepGlide;

  const rawFocusPct = Number(lay.ae_focus_pct ?? 0.46);
  const focusPct = clamp(rawFocusPct > 1 ? rawFocusPct / 100 : rawFocusPct, 0.15, 0.85);
  const focusY = oy + L.bodyClipH * focusPct;
  const isLeftAligned = aeMode === 'left_apple_lyric_scroll';
  const anchorX = isLeftAligned ? (ox + 62) : (ox + L.bodyClipW * 0.5);
  const centerX = ox + L.bodyClipW * 0.5;
  const slotHeight = Math.max(L.bodyLineH, Math.round(L.bodyFs * 1.62));

  const baseColor = String(lay.color || '#FFF8E6');
  const activeLineTextColor = String(lay.ae_active_text_color || '#FFFFFF');
  const activeColor = String(lay.ae_active_color || lay.ae_active_highlight_color || lay.scroll_tw_active_color || '#FFE44D');
  const useStroke = lay.use_stroke !== false && Number(lay.stroke_width || 0) > 0;
  const strokeW = useStroke ? Math.max(1, Number(lay.stroke_width || 4)) : 0;
  const strokeCol = String(lay.stroke_color || '#8C1822');
  const activeStrokeCol = String(lay.ae_active_stroke_color || strokeCol);
  const accentColor = String(lay.ae_accent_color || lay.scroll_tw_underline_color || '#FFD700');
  const accentBgSpec = String(lay.ae_accent_bg || lay.scroll_tw_accent_bg || '');
  const glowColor = String(lay.ae_glow_color || 'rgba(255, 214, 72, 0.82)');
  const shadowOn = Boolean(lay.shadow_enabled);
  const shadowCol = rgbaStr(normalizeHex(lay.shadow_color, '#6B3410'), (Number(lay.shadow_opacity ?? 120)) / 255);
  const shadowBlur = Number(lay.shadow_blur || 6);
  const shadowOx = Number(lay.scroll_shadow_x ?? lay.shadow_offset_x ?? 0);
  const shadowOy = Number(lay.scroll_shadow_y ?? lay.shadow_offset_y ?? 2);
  const filterOk = false;
  const isLightBg = Boolean(lay.ae_is_light_surface) || (Boolean(lay.bg_enabled) && isLightSurfaceColor(lay.bg_color || ''));
  const drawChampagneBars = !isLeftAligned && (
    lay.scroll_tw_unread_bar_enabled === true
    || (lay.scroll_body_bg_enabled && lay.scroll_body_bg_style === 'champagne_gold_bar')
    || (lay.bg_enabled && lay.bg_style === 'champagne_gold_bar' && lay.scroll_tw_unread_bar_enabled !== false)
  );
  const sparkCoreRgb = Array.isArray(lay.ae_spark_core) ? lay.ae_spark_core : [255, 255, 245];
  const sparkMidRgb = Array.isArray(lay.ae_spark_mid) ? lay.ae_spark_mid : parseColorToRgb(accentColor || activeColor, [255, 212, 68]);

  ctx.save();
  ctx.font = buildFontSpec(L.fontFamily, L.bodyFs, L.fontWeight, L.italic);
  applyLetterSpacing(ctx, L.bodyLs);
  ctx.textAlign = isLeftAligned ? 'left' : 'center';
  ctx.textBaseline = 'middle';

  const measureW = (txt) => measureTextWidth(ctx, txt, L.bodyFs, L.bodyLs);

  const drawStrokeBeforeFill = (txt, x, y, fillStyle, sCol = strokeCol, sW = strokeW, glowCol = null, glowBlur = 0, extraAlpha = 1, alignOverride = null) => {
    ctx.save();
    ctx.globalAlpha *= extraAlpha;
    const effAlign = alignOverride || (isLeftAligned ? 'left' : 'center');
    ctx.textAlign = effAlign;
    if (sW > 0) {
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.miterLimit = 2;
      ctx.lineWidth = sW * 2;
      ctx.strokeStyle = sCol;
      if (glowCol && glowBlur > 0) {
        ctx.shadowColor = glowCol; ctx.shadowBlur = glowBlur;
      } else if (shadowOn) {
        ctx.shadowColor = shadowCol; ctx.shadowBlur = shadowBlur; ctx.shadowOffsetX = shadowOx; ctx.shadowOffsetY = shadowOy;
      }
      drawGraphemesText(ctx, 'strokeText', txt, x, y, L.bodyLs);
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    } else if (glowCol && glowBlur > 0) {
      ctx.shadowColor = glowCol; ctx.shadowBlur = glowBlur;
    } else if (shadowOn) {
      ctx.shadowColor = shadowCol; ctx.shadowBlur = shadowBlur; ctx.shadowOffsetX = shadowOx; ctx.shadowOffsetY = shadowOy;
    }
    ctx.fillStyle = fillStyle;
    drawGraphemesText(ctx, 'fillText', txt, x, y, L.bodyLs);
    ctx.restore();
  };

  const maxClipLineW = isLeftAligned ? Math.max(80, L.bodyClipW - 84) : Math.max(80, L.bodyClipW - 22);

  if (isLeftAligned) {
    const railX = ox + 26;
    const railW = 11;
    const railH = slotHeight * 0.88;
    const railY = focusY - railH * 0.5;
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 22;
    ctx.fillStyle = makeLinearBgStyle(ctx, accentBgSpec, railX, railY, railX, railY + railH, ['#FFF7B2', '#FFD026', '#F59E0B']) || accentColor;
    roundRectPath(ctx, railX, railY, railW, railH, railW * 0.5);
    ctx.fill();
    ctx.restore();
  }

  if (aeMode === 'cinema_dual_focus_scroll') {
    const railLeft = ox + L.bodyClipW * 0.06;
    const railW = L.bodyClipW * 0.88;
    const railTopY = focusY - slotHeight * 0.54;
    const railBotY = focusY + slotHeight * 0.54;
    const [ar, ag, ab] = parseColorToRgb(accentColor, [255, 224, 85]);
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 16;
    ctx.fillStyle = makeLinearBgStyle(ctx, accentBgSpec, railLeft, railTopY, railLeft + railW, railTopY, [
      `rgba(${ar},${ag},${ab},0)`, `rgba(${ar},${ag},${ab},0.92)`, 'rgba(255,248,215,1)', `rgba(${ar},${ag},${ab},0.92)`, `rgba(${ar},${ag},${ab},0)`,
    ]) || accentColor;
    roundRectPath(ctx, railLeft, railTopY - 2, railW, 4, 2); ctx.fill();
    roundRectPath(ctx, railLeft, railBotY - 2, railW, 4, 2); ctx.fill();
    ctx.restore();
  }

  if (aeMode === 'ae_ribbon_track_scroll') {
    const curY = focusY + (activeLineIdx - scrollCursor) * slotHeight;
    const nxtY = focusY + (nextActiveLineIdx - scrollCursor) * slotHeight;
    const curW = measureW(nfcLines[activeLineIdx] || '');
    const nxtW = measureW(nfcLines[nextActiveLineIdx] || '');
    const glideU = easeInOutCubic(clamp01((lineSubP - 0.72) / 0.28));
    const ribbonY = curY + (nxtY - curY) * glideU;
    const ribbonW = Math.min(L.bodyClipW - 12, curW + (nxtW - curW) * glideU + 68);
    const ribbonH = Math.max(L.bodyFs * 1.15, slotHeight * 0.88);
    let ribbonTheme = String(lay.ae_ribbon_style || '').trim();
    if (!ribbonTheme) {
      const stStr = `${lay.bg_style || ''} ${lay.bg_color || ''} ${lay.stroke_color || ''}`.toLowerCase();
      if (stStr.includes('marian') || stStr.includes('1146a6') || stStr.includes('0e3c8c') || stStr.includes('blue')) ribbonTheme = 'marian_blue';
      else if (stStr.includes('champagne') || stStr.includes('f6ca5e') || stStr.includes('gold')) ribbonTheme = 'champagne_gold';
      else if (stStr.includes('crimson') || stStr.includes('lantern') || stStr.includes('8c1622')) ribbonTheme = 'crimson_gold';
      else ribbonTheme = 'frosted_glass';
    }
    drawAeRibbonTrackPill(ctx, centerX, ribbonY, ribbonW, ribbonH, ribbonH * 0.44, ribbonTheme, evalTime);
  }

  let quillCursorPos = null;

  for (let li = 0; li < nfcLines.length; li++) {
    const line = nfcLines[li];
    if (!line.trim()) continue;
    const lineW = measureW(line);
    const rawLineY = focusY + (li - scrollCursor) * slotHeight;
    const relIdx = li - scrollCursor;
    const absDist = Math.abs(relIdx);

    if (aeMode === 'ae_3d_drum_scroll' || aeMode === 'drum_3d_cylinder_scroll') {
      if (Math.abs(rawLineY - focusY) > L.bodyClipH * 0.78) continue;
      const normDist = clamp((rawLineY - focusY) / (Math.max(120, L.bodyClipH) * 0.54), -1, 1);
      const angle = normDist * (Math.PI * 0.36);
      const projY = focusY + Math.sin(angle) * (L.bodyClipH * 0.48);
      const cosA = Math.cos(angle);
      const focusBoost = 1.0 + 0.10 * Math.pow(Math.max(0, cosA), 4);
      const scaleY = Math.max(0.28, cosA) * focusBoost;
      const scaleX = Math.min((1.0 - 0.14 * Math.abs(Math.sin(angle))) * focusBoost, maxClipLineW / Math.max(1, lineW));
      let drumAlpha = Math.max(0.42, cosA);
      let dissolveP = 0;
      if (angle < -0.18) {
        dissolveP = clamp01((-angle - 0.18) / (Math.PI * 0.36 - 0.18));
        drumAlpha = Math.max(0.08, (1.0 - dissolveP * 0.86) * Math.max(0.35, cosA));
      }
      const isFocused = li === activeLineIdx || Math.abs(angle) < 0.16;
      if (drawChampagneBars) drawChampagneGoldPillBar(ctx, centerX, projY, lineW * scaleX, L.bodyFs * scaleY, evalTime, isFocused, lineSubP, li, true);
      if (li === activeLineIdx && aeMode === 'drum_3d_cylinder_scroll') {
        const ribW = Math.min(L.bodyClipW - 24, Math.max(lineW * scaleX + 90, L.bodyClipW * 0.84));
        const ribH = slotHeight * 0.86;
        const rGrad = makeLinearBgStyle(ctx, accentBgSpec, centerX - ribW * 0.5, projY, centerX + ribW * 0.5, projY, [
          'rgba(255,214,72,0)', 'rgba(255,204,52,0.44)', 'rgba(255,232,120,0.52)', 'rgba(255,204,52,0.44)', 'rgba(255,214,72,0)',
        ]);
        if (rGrad) {
          ctx.save(); ctx.shadowColor = glowColor; ctx.shadowBlur = 22; ctx.fillStyle = rGrad;
          roundRectPath(ctx, centerX - ribW * 0.5, projY - ribH * 0.5, ribW, ribH, 20); ctx.fill(); ctx.restore();
        }
      }
      const fillCol = isFocused
        ? (makeLinearBgStyle(ctx, activeColor, -lineW * 0.5, 0, lineW * 0.5, 0, [activeColor]) || activeColor)
        : (makeLinearBgStyle(ctx, baseColor, -lineW * 0.5, 0, lineW * 0.5, 0, [baseColor]) || baseColor);
      ctx.save();
      ctx.translate(centerX, projY);
      ctx.scale(scaleX, scaleY);
      drawStrokeBeforeFill(line, 0, 0, fillCol, isFocused ? activeStrokeCol : strokeCol, strokeW, isFocused ? glowColor : null, isFocused ? 14 : 0, drumAlpha);
      ctx.restore();

      if (angle < -0.16 && dissolveP > 0.02) {
        ctx.save();
        if (!isLightBg) ctx.globalCompositeOperation = 'lighter';
        const moteSpan = Math.min(maxClipLineW, lineW * scaleX) * 0.92;
        for (let mi = 0; mi < 12; mi++) {
          const u = seeded01(li * 31 + mi * 7 + 1);
          const mx = centerX + (u - 0.5) * moteSpan + Math.sin(evalTime * 2.2 + mi) * 14 * dissolveP;
          const my = projY - dissolveP * (12 + seeded01(li * 19 + mi * 11) * 34);
          const mr = (2.2 + seeded01(mi * 5 + 3) * 3.8) * (1 - dissolveP * 0.45);
          const ma = (1 - dissolveP * 0.6) * (0.45 + 0.55 * Math.sin(evalTime * 4 + mi)) * 0.88;
          if (mi % 3 === 0) drawMiniStar4(ctx, mx, my, mr * 2.0, sparkMidRgb, ma, evalTime * 1.5 + mi);
          else { ctx.fillStyle = rgbCss(sparkMidRgb, ma); ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }
      continue;
    }

    if (rawLineY < oy - slotHeight * 1.9 || rawLineY > oy + L.bodyClipH + slotHeight * 1.9) continue;

    if (aeMode === 'ae_dof_karaoke_scroll' || aeMode === 'karaoke_flame_blade') {
      const d = Math.min(1, Math.abs(rawLineY - focusY) / (slotHeight * 1.45));
      const isActive = li === activeLineIdx;
      const elasticPop = isActive ? easeOutBack(clamp01(lineSubP * 2.8)) : 1.0;
      const effScale = Math.min((1.0 - 0.22 * d) + 0.11 * Math.pow(1 - d, 1.8) * elasticPop, maxClipLineW / Math.max(1, lineW));
      const lineAlpha = isActive ? 1.0 : Math.max(0.46, 1.0 - 0.54 * d);

      if (drawChampagneBars) drawChampagneGoldPillBar(ctx, centerX, rawLineY, lineW * effScale, L.bodyFs * effScale, evalTime, isActive, lineSubP, li, true);
      if (isActive && aeMode === 'karaoke_flame_blade') {
        const ribW = Math.min(L.bodyClipW - 20, Math.max(lineW * effScale + 92, L.bodyClipW * 0.86));
        const ribH = slotHeight * 0.86;
        const kRibGrad = makeLinearBgStyle(ctx, accentBgSpec, centerX - ribW * 0.5, rawLineY, centerX + ribW * 0.5, rawLineY, [
          'rgba(212,32,48,0)', 'rgba(212,32,48,0.52)', 'rgba(245,158,11,0.62)', 'rgba(212,32,48,0.52)', 'rgba(212,32,48,0)',
        ]);
        if (kRibGrad) {
          ctx.save(); ctx.shadowColor = glowColor; ctx.shadowBlur = 24; ctx.fillStyle = kRibGrad;
          roundRectPath(ctx, centerX - ribW * 0.5, rawLineY - ribH * 0.5, ribW, ribH, 20); ctx.fill(); ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(centerX, rawLineY);
      ctx.scale(effScale, effScale);
      const applyBokeh = !isActive && d > 0.25;
      if (applyBokeh && filterOk) ctx.filter = `blur(${(d * 2.1).toFixed(1)}px)`;
      else if (applyBokeh) {
        ctx.save(); ctx.globalAlpha *= lineAlpha * 0.22; ctx.fillStyle = baseColor;
        ctx.fillText(line, -1.5, 0); ctx.fillText(line, 1.5, 0); ctx.restore();
      }
      const baseFill = makeLinearBgStyle(ctx, isActive ? activeLineTextColor : baseColor, -lineW * 0.5, 0, lineW * 0.5, 0, [baseColor]) || baseColor;
      try {
        drawStrokeBeforeFill(line, 0, 0, baseFill, isActive ? activeStrokeCol : strokeCol, strokeW, null, 0, lineAlpha);
      } finally {
        if (applyBokeh && filterOk) ctx.filter = 'none';
      }

      const sweepP = isActive ? clamp01(lineSubP * 1.06) : (li < activeLineIdx && lay.scroll_tw_keep_read_color ? 1 : 0);
      if (sweepP > 0.005) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-lineW * 0.5 - 6, -L.bodyFs * 0.9, (lineW + 12) * sweepP, L.bodyFs * 1.8);
        ctx.clip();
        let flameFill;
        if (activeColor.includes(',')) {
          flameFill = makeLinearBgStyle(ctx, activeColor, 0, -L.bodyFs * 0.5, 0, L.bodyFs * 0.5, ['#FFFDF2', '#FFE066', '#FF9922']);
        } else {
          const fg = ctx.createLinearGradient(0, -L.bodyFs * 0.5, 0, L.bodyFs * 0.5);
          fg.addColorStop(0, '#FFFDF2'); fg.addColorStop(0.5, activeColor); fg.addColorStop(1, '#FF9922');
          flameFill = fg;
        }
        ctx.shadowColor = glowColor; ctx.shadowBlur = 16; ctx.fillStyle = flameFill;
        drawGraphemesText(ctx, 'fillText', line, 0, 0, L.bodyLs);
        ctx.restore();
      }
      ctx.restore();

      if (isActive) {
        const frontX = centerX + (-lineW * 0.5 + lineW * sweepP) * effScale;
        const frontY = rawLineY;
        const pulse = 0.85 + 0.15 * Math.sin(evalTime * 12);
        ctx.save();
        if (!isLightBg) ctx.globalCompositeOperation = 'lighter';
        const fg = ctx.createRadialGradient(frontX, frontY, 0, frontX, frontY, 28 * pulse);
        fg.addColorStop(0, rgbCss(sparkCoreRgb, 0.96));
        fg.addColorStop(0.4, rgbCss(sparkMidRgb, 0.65));
        fg.addColorStop(1, rgbCss(sparkMidRgb, 0));
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(frontX, frontY, 28 * pulse, 0, Math.PI * 2); ctx.fill();
        drawMiniStar4(ctx, frontX, frontY, 15 * pulse, sparkCoreRgb, 0.96, evalTime * 2.2);
        for (let si = 0; si < 10; si++) {
          const cyc = 0.52 + seeded01(si * 9 + 1) * 0.4;
          const age = (evalTime + seeded01(si * 9 + 2) * cyc) % cyc;
          const u = age / cyc;
          const ang = Math.PI + (seeded01(si * 9 + 3) - 0.5) * 1.45;
          const spd = 52 + seeded01(si * 9 + 4) * 84;
          const sx = frontX + Math.cos(ang) * spd * age;
          const sy = frontY + Math.sin(ang) * spd * age + 46 * age * age;
          const sr = (1 - u * 0.55) * (2.2 + seeded01(si * 9 + 5) * 2.8);
          ctx.fillStyle = rgbCss(si % 2 === 0 ? sparkCoreRgb : sparkMidRgb, Math.pow(1 - u, 1.4) * 0.92);
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      continue;
    }

    if (aeMode === 'ae_spark_quill_scroll' || aeMode === 'neon_quill_spark_scroll') {
      const isNeon = aeMode === 'neon_quill_spark_scroll';
      const isActive = li === activeLineIdx;
      const effScale = Math.min(isActive ? 1.06 : 0.92, maxClipLineW / Math.max(1, lineW));
      const unreadOp = lay.scroll_tw_unrevealed_opacity != null
        ? clamp01(Number(lay.scroll_tw_unrevealed_opacity) > 1 ? Number(lay.scroll_tw_unrevealed_opacity) / 100 : Number(lay.scroll_tw_unrevealed_opacity))
        : (lay.scroll_tw_hide_unread === false ? 0.45 : 0);

      if (li < activeLineIdx) {
        if (drawChampagneBars) drawChampagneGoldPillBar(ctx, centerX, rawLineY, lineW * effScale, L.bodyFs * effScale, evalTime, false, 1, li, true);
        ctx.save(); ctx.translate(centerX, rawLineY); ctx.scale(effScale, effScale);
        const col = lay.scroll_tw_keep_read_color ? activeColor : baseColor;
        drawStrokeBeforeFill(line, 0, 0, col, strokeCol, strokeW, isNeon ? glowColor : null, isNeon ? 10 : 0, 1.0);
        ctx.restore();
        continue;
      }
      if (li > activeLineIdx) {
        if (drawChampagneBars) drawChampagneGoldPillBar(ctx, centerX, rawLineY, lineW * effScale, L.bodyFs * effScale, evalTime, false, 0, li, true);
        if (unreadOp > 0.02) {
          ctx.save(); ctx.translate(centerX, rawLineY); ctx.scale(effScale, effScale);
          drawStrokeBeforeFill(line, 0, 0, baseColor, strokeCol, strokeW, null, 0, unreadOp);
          ctx.restore();
        }
        continue;
      }

      if (drawChampagneBars) drawChampagneGoldPillBar(ctx, centerX, rawLineY, lineW * effScale, L.bodyFs * effScale, evalTime, true, lineSubP, li, true);
      const graphemes = splitVnGraphemes(line);
      const lr = lineRanges[li] || { start: evalTime, end: evalTime + 2.0 };
      const lDur = Math.max(0.18, lr.end - lr.start);
      const startX = -lineW * 0.5;
      let prevPrefixW = 0;
      let activeCursorLocalX = startX;

      ctx.save();
      ctx.translate(centerX, rawLineY);
      ctx.scale(effScale, effScale);
      for (let gi = 0; gi < graphemes.length; gi++) {
        const g = graphemes[gi];
        const nextPrefixW = measureW(graphemes.slice(0, gi + 1).join(''));
        const gw = Math.max(1, nextPrefixW - prevPrefixW);
        const gCX = startX + prevPrefixW + gw * 0.5;
        const gStart = lr.start + (gi / Math.max(1, graphemes.length)) * lDur * 0.90;

        if (evalTime >= gStart) {
          const age = evalTime - gStart;
          let gPop = 1.0;
          let gAlpha = 1.0;
          if (age < 0.12) {
            const p = age / 0.12;
            gPop = p < 0.62 ? 0.72 + (1.08 - 0.72) * (p / 0.62) : 1.08 - 0.08 * ((p - 0.62) / 0.38);
            gAlpha = Math.min(1, p * 2.4);
          }
          const isFresh = age < 0.22;
          const gCol = isFresh ? activeColor : (isNeon ? activeLineTextColor : baseColor);
          ctx.save();
          ctx.translate(gCX, 0);
          ctx.scale(gPop, gPop);
          drawStrokeBeforeFill(g, 0, 0, gCol, activeStrokeCol, strokeW, isNeon ? glowColor : (isFresh ? glowColor : null), isNeon ? (isFresh ? 26 : 18) : (isFresh ? 12 : 0), gAlpha, 'center');
          ctx.restore();
          if (!/^\s+$/.test(g)) activeCursorLocalX = startX + nextPrefixW;
        } else if (unreadOp > 0.02) {
          drawStrokeBeforeFill(g, gCX, 0, baseColor, strokeCol, strokeW, null, 0, unreadOp, 'center');
        }
        prevPrefixW = nextPrefixW;
      }
      ctx.restore();
      quillCursorPos = { x: centerX + activeCursorLocalX * effScale, y: rawLineY };
      continue;
    }

    const isActive = li === activeLineIdx;
    const scaleVal = isActive
      ? 1.0 + 0.085 * easeOutBack(clamp01(lineSubP * 2.8))
      : Math.max(0.76, 0.90 - absDist * 0.09);
    const effScale = Math.min(scaleVal, maxClipLineW / Math.max(1, lineW));
    const lineAlpha = isActive ? 1.0 : Math.max(0.36, 0.78 - absDist * 0.22);
    const slideX = aeMode === 'stagger_side_glide_scroll'
      ? (li % 2 === 0 ? -1 : 1) * (1 - easeOutCubic(clamp01(1 - absDist * 0.85))) * 120
      : 0;
    const lineAnchorX = anchorX + slideX;

    if (drawChampagneBars) drawChampagneGoldPillBar(ctx, centerX + slideX, rawLineY, lineW * effScale, L.bodyFs * effScale, evalTime, isActive, lineSubP, li, true);

    if (isActive && aeMode === 'brush_highlighter_scroll') {
      const bwFull = Math.min(L.bodyClipW - 24, lineW * effScale + 78);
      const bwCur = bwFull * (0.20 + 0.80 * easeOutCubic(lineSubP));
      const bh = L.bodyFs * 1.18 * effScale;
      const bx = centerX - bwFull * 0.5;
      const by = rawLineY - bh * 0.5;
      ctx.save();
      ctx.translate(centerX, rawLineY); ctx.rotate(-0.022); ctx.transform(1, 0, -0.14, 1, 0, 0); ctx.translate(-centerX, -rawLineY);
      ctx.shadowColor = glowColor; ctx.shadowBlur = 20;
      ctx.fillStyle = makeLinearBgStyle(ctx, accentBgSpec, bx, by, bx + bwCur, by + bh, [accentColor, accentColor]) || accentColor;
      roundRectPath(ctx, bx, by, Math.max(20, bwCur), bh, bh * 0.28); ctx.fill();
      ctx.restore();
    }

    if (isActive && aeMode === 'torn_paper_ribbon_scroll') {
      const rw = Math.min(L.bodyClipW - 20, Math.max(lineW * effScale + 88, L.bodyClipW * 0.84));
      const rh = Math.max(L.bodyFs * 1.24 * effScale, slotHeight * 0.84);
      const rx = centerX - rw * 0.5;
      const ry = rawLineY - rh * 0.5;
      ctx.save();
      ctx.shadowColor = glowColor; ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(rx + 6, ry);
      for (let ti = 1; ti <= 14; ti++) ctx.lineTo(rx + (rw * ti) / 14, ry + (seeded01(ti * 13 + li) - 0.5) * 4);
      for (let ti = 1; ti <= 5; ti++) ctx.lineTo(rx + rw + (seeded01(ti * 17 + 1) - 0.5) * 6, ry + (rh * ti) / 5);
      for (let ti = 13; ti >= 0; ti--) ctx.lineTo(rx + (rw * ti) / 14, ry + rh + (seeded01(ti * 19 + li) - 0.5) * 4);
      for (let ti = 4; ti >= 1; ti--) ctx.lineTo(rx + (seeded01(ti * 23 + 2) - 0.5) * 6, ry + (rh * ti) / 5);
      ctx.closePath();
      ctx.fillStyle = makeLinearBgStyle(ctx, accentBgSpec, rx, ry, rx + rw, ry + rh, ['rgba(255,252,240,0.95)', 'rgba(250,236,198,0.95)']) || '#FAF0D6';
      ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.strokeStyle = accentColor; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(rx + 8, ry + 1.5); ctx.lineTo(rx + rw - 8, ry + 1.5); ctx.moveTo(rx + 8, ry + rh - 1.5); ctx.lineTo(rx + rw - 8, ry + rh - 1.5); ctx.stroke();
      ctx.restore();
    }

    if (isActive && aeMode === 'laser_underline_bounce') {
      const uwFull = Math.min(L.bodyClipW * 0.84, Math.max(lineW * effScale * 1.04, L.bodyClipW * 0.45));
      const uwCur = uwFull * (0.14 + 0.86 * clamp01(lineSubP));
      const ux = centerX - uwFull * 0.5;
      const uy = rawLineY + L.bodyFs * 0.56 * effScale;
      ctx.save();
      ctx.shadowColor = glowColor; ctx.shadowBlur = 18;
      ctx.fillStyle = makeLinearBgStyle(ctx, accentBgSpec, ux, uy, ux + uwCur, uy, ['#FFF7B2', accentColor, '#F59E0B']) || accentColor;
      roundRectPath(ctx, ux, uy - 4, uwCur, 8, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      roundRectPath(ctx, ux, uy - 1.5, uwCur, 3, 1.5); ctx.fill();
      ctx.restore();
    }

    if (!isActive) {
      ctx.save();
      ctx.translate(lineAnchorX, rawLineY);
      ctx.scale(effScale, effScale);
      const applySoft = (isLeftAligned || absDist >= 1.0) && absDist > 0.35;
      if (applySoft && filterOk) ctx.filter = `blur(${Math.min(1.8, absDist * 0.9).toFixed(1)}px)`;
      try {
        drawStrokeBeforeFill(line, 0, 0, baseColor, strokeCol, strokeW, null, 0, lineAlpha);
      } finally {
        if (applySoft && filterOk) ctx.filter = 'none';
      }
      ctx.restore();
      continue;
    }

    const parts = line.match(/\s+|\S+/g) || [line];
    const nonWsCount = Math.max(1, parts.filter((p) => !/^\s+$/.test(p)).length);
    const wordCursor = lineSubP * nonWsCount;
    const activeWordInLine = Math.min(nonWsCount - 1, Math.floor(wordCursor));
    const wLocal = clamp01(wordCursor - activeWordInLine);

    let nonWsIdx = 0;
    let curWordX = isLeftAligned ? 0 : -lineW * 0.5;
    const sparkBursts = [];

    ctx.save();
    ctx.translate(lineAnchorX, rawLineY);
    ctx.scale(effScale, effScale);

    for (const part of parts) {
      const pw = measureW(part);
      if (/^\s+$/.test(part)) { curWordX += pw; continue; }
      const wIdx = nonWsIdx++;
      const isCurWord = wIdx === activeWordInLine;
      const isSpoken = wIdx < activeWordInLine;
      const wordCenterLocalX = curWordX + pw * 0.5;

      let wScale = 1.0;
      let wTy = 0;
      if (isCurWord) {
        if (aeMode === 'ae_word_bounce_scroll' || aeMode === 'laser_underline_bounce') {
          wScale = 1 + 0.18 * easeOutBack(clamp01(wLocal));
          wTy = -18 * Math.sin(clamp01(wLocal) * Math.PI);
        } else if (aeMode === 'capsule_word_jump_scroll') {
          wScale = 1 + 0.12 * Math.sin(clamp01(wLocal) * Math.PI);
          wTy = -12 * Math.sin(clamp01(wLocal) * Math.PI);
        } else if (aeMode !== 'ae_ribbon_track_scroll') {
          wScale = 1 + 0.08 * Math.sin(clamp01(wLocal) * Math.PI);
          wTy = -6 * Math.sin(clamp01(wLocal) * Math.PI);
        }
      }
      let wColor = activeLineTextColor;
      if (isCurWord || (isSpoken && lay.scroll_tw_keep_read_color !== false)) wColor = activeColor;
      if (aeMode === 'ae_ribbon_track_scroll' && lay.ae_active_color) wColor = lay.ae_active_color;

      ctx.save();
      ctx.translate(wordCenterLocalX, wTy);
      ctx.scale(wScale, wScale);
      if (isCurWord && aeMode === 'capsule_word_jump_scroll') {
        const capW = pw + 20;
        const capH = L.bodyFs * 1.14 + 14;
        ctx.save();
        ctx.shadowColor = glowColor; ctx.shadowBlur = 18;
        ctx.fillStyle = makeLinearBgStyle(ctx, accentBgSpec, -capW * 0.5, -capH * 0.5, capW * 0.5, capH * 0.5, ['#DC2626', '#B91C1C']) || '#DC2626';
        roundRectPath(ctx, -capW * 0.5, -capH * 0.5, capW, capH, 16); ctx.fill();
        ctx.restore();
      }
      drawStrokeBeforeFill(part, 0, 0, wColor, activeStrokeCol, strokeW, isCurWord ? glowColor : null, isCurWord ? 14 : 0, 1.0, 'center');
      ctx.restore();

      if (isCurWord && (aeMode === 'ae_word_bounce_scroll' || aeMode === 'laser_underline_bounce')) {
        sparkBursts.push({ x: lineAnchorX + wordCenterLocalX * effScale, y: rawLineY + (wTy - L.bodyFs * 0.58) * effScale, amp: Math.max(0.25, Math.sin(clamp01(wLocal) * Math.PI)) });
      }
      curWordX += pw;
    }
    ctx.restore();

    for (const sb of sparkBursts) {
      ctx.save();
      if (!isLightBg) ctx.globalCompositeOperation = 'lighter';
      drawMiniStar4(ctx, sb.x, sb.y, 13 * sb.amp + 4, sparkCoreRgb, 0.94 * sb.amp + 0.15, evalTime * 2.5);
      for (let bi = 0; bi < 4; bi++) {
        const ang = -Math.PI * 0.85 + (bi / 3) * Math.PI * 0.7;
        const dist = (14 + bi * 5) * sb.amp;
        drawMiniStar4(ctx, sb.x + Math.cos(ang) * dist, sb.y + Math.sin(ang) * dist - 4, 6.5 * sb.amp + 2, sparkMidRgb, 0.86 * sb.amp, evalTime * 3.1 + bi);
      }
      ctx.restore();
    }
  }

  if ((aeMode === 'ae_spark_quill_scroll' || aeMode === 'neon_quill_spark_scroll') && quillCursorPos) {
    renderQuillCursorSparks(ctx, quillCursorPos.x, quillCursorPos.y, evalTime, sparkCoreRgb, sparkMidRgb, isLightBg);
  }
  ctx.restore();
}

function drawScrollLayer(ctx, lay, elapsedSec) {
  const L = computeScrollLayout(lay, ctx);
  const animMode = lay._overlayAnim || 'default';
  const candidateAe = String(lay.ae_scroll_mode || (AE_SCROLL_MODES.has(animMode) ? animMode : (AE_SCROLL_MODES.has(String(lay.scroll_anim || '')) ? lay.scroll_anim : ''))).trim();
  const aeMode = AE_SCROLL_MODES.has(candidateAe) ? candidateAe : '';
  const t = (!aeMode && animMode === 'none') ? 0 : Math.max(0, Number(elapsedSec) || 0);

  ctx.save();
  ctx.globalAlpha = clamp(Number(lay.opacity ?? 255) / 255, 0, 1);

  // Subtle pulse halo when anim === 'pulse'
  if (animMode === 'pulse' && lay.bg_enabled) {
    const pGlow = 0.14 + 0.1 * Math.sin(t * 2.6);
    ctx.save();
    ctx.shadowColor = rgbaStr('#FDE68A', pGlow * 2.4);
    ctx.shadowBlur = 28;
    roundRectPath(ctx, L.x, L.y, L.w, L.h, Number(lay.bg_radius || 14));
    ctx.strokeStyle = rgbaStr('#FDE68A', pGlow);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // 1. Card Skin Background + Bookmark + Top Mascot + Embedded Particles
  if (lay.bg_enabled) {
    drawCardSkinWithEdgeFeather(ctx, L.x, L.y, L.w, L.h, Number(lay.bg_radius || 0), lay, t);
    drawBookmarkRibbon(ctx, L.x, L.y, L.w, L.h, lay, t);
    drawTopMascot(ctx, L.x, L.y, L.w, lay, t);
  }

  const aeParticleType = String(lay.ae_embedded_particle || '').trim();
  if (aeParticleType && aeParticleType !== 'none') {
    const pBoxX = lay.bg_enabled ? L.x : L.bodyClipX;
    const pBoxY = lay.bg_enabled ? L.y : L.bodyClipY;
    const pBoxW = lay.bg_enabled ? L.w : L.bodyClipW;
    const pBoxH = lay.bg_enabled ? L.h : L.bodyClipH;
    const pLight = Boolean(lay.ae_is_light_surface) || (Boolean(lay.bg_enabled) && isLightSurfaceColor(lay.bg_color || CARD_SKINS[lay.bg_style]?.base || ''));
    ctx.save();
    if (lay.bg_enabled) {
      roundRectPath(ctx, pBoxX, pBoxY, pBoxW, pBoxH, Number(lay.bg_radius || 16));
      ctx.clip();
    } else {
      ctx.beginPath(); ctx.rect(pBoxX, pBoxY, pBoxW, pBoxH); ctx.clip();
    }
    renderEmbeddedScrollParticles(ctx, aeParticleType, pBoxX, pBoxY, pBoxW, pBoxH, t, pLight);
    ctx.restore();
  }

  // 2. Fixed Title Header
  if (L.titleFixed && L.titleLines.length > 0) {
    ctx.save();
    ctx.font = buildFontSpec(L.titleFamily, L.titleFs, L.titleWeight, false);
    const tAlign = lay.scroll_title_align || lay.text_align || 'center';
    ctx.textAlign = tAlign;
    ctx.textBaseline = 'middle';
    const tx = tAlign === 'left' ? L.bodyClipX : (tAlign === 'right' ? L.bodyClipX + L.bodyClipW : L.x + L.w / 2);
    const tColor = normalizeHex(lay.scroll_title_color || lay.color, '#FFFFFF');
    const tStrokeW = Number(lay.scroll_title_stroke_width || 0);
    const tStrokeCol = normalizeHex(lay.scroll_title_stroke_color || lay.stroke_color, '#7C2D12');

    if (lay.scroll_title_bg_enabled) {
      const bgAlpha = clamp(Number(lay.scroll_title_bg_opacity ?? 65) / 100, 0, 1);
      roundRectPath(ctx, L.bodyClipX, L.y + L.padTop - 8, L.bodyClipW, L.titleBlockH + 16, Number(lay.scroll_title_bg_radius || 12));
      ctx.fillStyle = rgbaStr(normalizeHex(lay.scroll_title_bg_color, '#000000'), bgAlpha);
      ctx.fill();
    }

    for (let i = 0; i < L.titleLines.length; i++) {
      const ty = L.y + L.padTop + i * L.titleLineH + L.titleLineH * 0.5;
      drawStyledTextLine(ctx, L.titleLines[i], tx, ty, {
        color: tColor,
        strokeWidth: tStrokeW,
        strokeColor: tStrokeCol,
        shadowEnabled: lay.scroll_title_shadow_enabled !== false && Boolean(lay.shadow_enabled),
        shadowColor: lay.shadow_color || 'rgba(0,0,0,0.55)',
        shadowBlur: Number(lay.shadow_blur || 4),
        shadowX: Number(lay.scroll_shadow_x || 0),
        shadowY: Number(lay.scroll_shadow_y || 2),
        letterSpacing: L.titleLs,
      });
    }

    if (lay.bg_enabled) {
      const divY = L.y + L.padTop + L.titleBlockH + L.titleGap * 0.45;
      ctx.strokeStyle = rgbaStr(tColor, 0.25);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(L.x + L.w * 0.25, divY);
      ctx.lineTo(L.x + L.w * 0.75, divY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Body Text Rendering
  const totalBodyH = Math.max(L.bodyLineH, L.bodyLines.length * L.bodyLineH);
  const nonEmptyIdx = L.bodyLines.map((ln, idx) => (ln.trim() ? idx : -1)).filter((i) => i >= 0);
  const numActiveLines = Math.max(1, nonEmptyIdx.length);

  const isDefaultTw = Boolean(lay.scroll_typewriter_enabled);
  const effMode = animMode === 'default'
    ? (isDefaultTw ? 'scroll_sync' : (lay.scroll_static ? 'none' : 'scroll_sync'))
    : animMode;

  const cycleSec = 10.5;
  const phase = (t % cycleSec) / cycleSec;
  const activePos = phase * numActiveLines;
  const activeStepIdx = Math.min(numActiveLines - 1, Math.floor(activePos));
  const activeLineIndex = nonEmptyIdx[activeStepIdx] ?? 0;
  const lineSubProg = activePos - Math.floor(activePos);

  let scrollOffsetY = 0;
  if (effMode === 'scroll_sync') {
    const overflowH = Math.max(0, totalBodyH - L.bodyClipH * 0.78);
    scrollOffsetY = overflowH > 10 ? -phase * overflowH : 18 - phase * 42;
  } else {
    scrollOffsetY = Math.max(0, (L.bodyClipH - totalBodyH) * 0.22);
  }

  const drawBodyOnCtx = (targetCtx, ox, oy) => {
    if (aeMode) {
      renderAeKineticScrollBody(targetCtx, ox, oy, L, lay, t, aeMode);
      return;
    }

    targetCtx.save();
    targetCtx.font = buildFontSpec(L.fontFamily, L.bodyFs, L.fontWeight, L.italic);
    applyLetterSpacing(targetCtx, L.bodyLs);
    const align = lay.text_align || 'center';
    targetCtx.textAlign = align;
    targetCtx.textBaseline = 'middle';

    const bx = align === 'left' ? ox : (align === 'right' ? ox + L.bodyClipW : ox + L.bodyClipW / 2);
    const baseColor = normalizeHex(lay.color, '#F4F0E0');
    const activeColor = normalizeHex(lay.scroll_tw_active_color, '#FDE047');
    const useHighlight = effMode === 'focus_flow' || (effMode === 'scroll_sync' && Boolean(lay.scroll_tw_active_highlight));
    const useUnderline = effMode === 'focus_flow' || (effMode === 'scroll_sync' && Boolean(lay.scroll_tw_underline_enabled));
    const underlineColor = normalizeHex(lay.scroll_tw_underline_color, '#F5D061');
    const unreadOpacity = clamp(Number(lay.scroll_tw_unrevealed_opacity ?? 0.38), 0.15, 0.9);
    const useStroke = Boolean(lay.use_stroke) && Number(lay.stroke_width || 0) > 0;
    const strokeW = useStroke ? Number(lay.stroke_width || 0) : 0;
    const strokeCol = normalizeHex(lay.stroke_color, '#7C2D12');

    // Collect visible line boxes for per-line soft_cloud_wash or pre-laid champagne_gold_bar
    const visLines = [];
    for (let i = 0; i < L.bodyLines.length; i++) {
      const lineStr = L.bodyLines[i];
      if (!lineStr) continue;
      const ly = oy + scrollOffsetY + i * L.bodyLineH + L.bodyLineH * 0.5;
      if (ly < oy - L.bodyLineH * 1.5 || ly > oy + L.bodyClipH + L.bodyLineH * 1.5) continue;
      const lw = measureTextWidth(targetCtx, lineStr, L.bodyFs, L.bodyLs);
      const lx = align === 'left' ? bx : (align === 'right' ? bx - lw : bx - lw * 0.5);
      visLines.push({ i, lineStr, ly, lw, lx, x: lx, y: ly, w: lw, h: L.bodyLineH, fs: L.bodyFs });
    }

    if (lay.scroll_body_bg_enabled && lay.scroll_body_bg_style === 'soft_cloud_wash' && visLines.length > 0) {
      const tint = [lay.scroll_body_bg_color, lay.scroll_body_bg_color2 || lay.bg_color2].filter(Boolean).join(',') || lay.bg_color || '#F4EEE2';
      const bbgOp = clamp(Number(lay.scroll_body_bg_opacity ?? 92) / 100, 0, 1);
      drawSoftCloudLinesMist(targetCtx, visLines, tint, bbgOp);
    }

    const drawChampagnePreLay = lay.scroll_tw_unread_bar_enabled === true
      || (lay.scroll_body_bg_enabled && lay.scroll_body_bg_style === 'champagne_gold_bar');
    if (drawChampagnePreLay) {
      const barOp = lay.scroll_tw_unread_bar_enabled === true ? 1.0 : clamp(Number(lay.scroll_body_bg_opacity ?? 92) / 100, 0.1, 1);
      targetCtx.save();
      targetCtx.globalAlpha *= barOp;
      for (const vl of visLines) {
        drawChampagneGoldPillBar(targetCtx, vl.lx + vl.lw * 0.5, vl.ly, vl.lw, L.bodyFs, t, vl.i === activeLineIndex, lineSubProg, vl.i, true);
      }
      targetCtx.restore();
    }

    let cursorTip = null;
    for (const vl of visLines) {
      const i = vl.i;
      const lineStr = vl.lineStr;
      const ly = vl.ly;
      let displayStr = lineStr;
      let lineAlpha = 1;
      let lineColor = baseColor;

      if (effMode === 'typewriter') {
        if (i > activeLineIndex) continue;
        if (i === activeLineIndex) {
          const chars = splitVnGraphemes(lineStr);
          const nShow = Math.max(1, Math.ceil(chars.length * clamp(lineSubProg * 1.12, 0.05, 1)));
          displayStr = chars.slice(0, nShow).join('');
          lineColor = activeColor;
          const dw = measureTextWidth(targetCtx, displayStr, L.bodyFs, L.bodyLs);
          const tipX = align === 'left' ? bx + dw : (align === 'right' ? bx : bx + dw / 2);
          cursorTip = { x: tipX + 8, y: ly };
        }
      } else if (effMode === 'focus_flow' || (effMode === 'scroll_sync' && isDefaultTw)) {
        if (i === activeLineIndex) {
          if (useHighlight) lineColor = activeColor;
          const dw = vl.lw;
          const tipX = align === 'left' ? bx + dw * lineSubProg : (align === 'right' ? bx - dw * (1 - lineSubProg) : bx - dw / 2 + dw * lineSubProg);
          if (lay.scroll_tw_cursor_enabled || effMode === 'typewriter') cursorTip = { x: tipX + 6, y: ly };
          if (useUnderline) {
            const uLeft = align === 'left' ? bx : (align === 'right' ? bx - dw : bx - dw / 2);
            const uW = dw * clamp(lineSubProg * 1.15, 0.15, 1);
            const uY = ly + L.bodyFs * 0.56 + Number(lay.scroll_tw_underline_offset_y || 0);
            targetCtx.save();
            targetCtx.strokeStyle = rgbaStr(underlineColor, 0.92);
            targetCtx.lineWidth = Math.max(2.5, Number(lay.scroll_tw_underline_thickness || 3.5));
            targetCtx.lineCap = 'round';
            targetCtx.beginPath(); targetCtx.moveTo(uLeft, uY); targetCtx.lineTo(uLeft + uW, uY); targetCtx.stroke();
            targetCtx.restore();
          }
        } else if (i > activeLineIndex && (effMode === 'focus_flow' || lay.scroll_tw_unrevealed_opacity != null)) {
          lineAlpha = unreadOpacity;
        }
      }

      targetCtx.save();
      targetCtx.globalAlpha *= lineAlpha;
      drawStyledTextLine(targetCtx, displayStr, bx, ly, {
        color: lineColor,
        strokeWidth: strokeW,
        strokeColor: strokeCol,
        shadowEnabled: Boolean(lay.shadow_enabled),
        shadowColor: lay.shadow_color || 'rgba(0,0,0,0.55)',
        shadowBlur: Number(lay.shadow_blur || 5),
        shadowX: Number(lay.scroll_shadow_x || 0),
        shadowY: Number(lay.scroll_shadow_y || 2),
        letterSpacing: L.bodyLs,
      });
      targetCtx.restore();
    }

    if (cursorTip && effMode !== 'none') {
      targetCtx.save();
      targetCtx.translate(cursorTip.x, cursorTip.y + Math.sin(t * 7) * 2.5);
      const g = targetCtx.createRadialGradient(0, 0, 1, 0, 0, 16);
      g.addColorStop(0, '#FFFBEB'); g.addColorStop(0.5, rgbaStr('#FDE047', 0.6)); g.addColorStop(1, 'rgba(253,224,71,0)');
      targetCtx.fillStyle = g;
      targetCtx.beginPath(); targetCtx.arc(0, 0, 16, 0, Math.PI * 2); targetCtx.fill();
      targetCtx.rotate(-0.65);
      targetCtx.fillStyle = '#F5D061';
      targetCtx.beginPath();
      targetCtx.moveTo(0, 0); targetCtx.quadraticCurveTo(10, -14, 24, -22); targetCtx.quadraticCurveTo(14, -4, 0, 0);
      targetCtx.fill();
      targetCtx.restore();
    }

    targetCtx.restore();
  };

  // Offscreen feather clipping (`feather_top` / `feather_bottom`)
  const defaultAeFeather = aeMode ? Math.round(L.bodyClipH * 0.11) : 0;
  const fTop = (!aeMode && effMode === 'none') ? 0 : Math.max(0, Number(lay.feather_top ?? defaultAeFeather));
  const fBot = (!aeMode && effMode === 'none') ? 0 : Math.max(0, Number(lay.feather_bottom ?? defaultAeFeather));
  const sc = (fTop > 2 || fBot > 2) ? getScratchCanvas('scrollBody', L.bodyClipW + 24, L.bodyClipH + 12) : null;

  if (sc) {
    drawBodyOnCtx(sc.ctx, 12, 6);
    sc.ctx.save();
    sc.ctx.globalCompositeOperation = 'destination-in';
    const g = sc.ctx.createLinearGradient(0, 6, 0, 6 + L.bodyClipH);
    const sTop = clamp(fTop / Math.max(1, L.bodyClipH), 0, 0.3);
    const sBot = clamp(fBot / Math.max(1, L.bodyClipH), 0, 0.3);
    if (sTop > 0.005) {
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(sTop, 'rgba(0,0,0,1)');
    } else {
      g.addColorStop(0, 'rgba(0,0,0,1)');
    }
    if (sBot > 0.005) {
      g.addColorStop(1 - sBot, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      g.addColorStop(1, 'rgba(0,0,0,1)');
    }
    sc.ctx.fillStyle = g;
    sc.ctx.fillRect(0, 0, sc.canvas.width, sc.canvas.height);
    sc.ctx.restore();
    ctx.drawImage(sc.canvas, L.bodyClipX - 12, L.bodyClipY - 6);
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.bodyClipX - 8, L.bodyClipY - 4, L.bodyClipW + 16, L.bodyClipH + 8);
    ctx.clip();
    drawBodyOnCtx(ctx, L.bodyClipX, L.bodyClipY);
    ctx.restore();
  }

  ctx.restore();
}

function drawTextCardLayer(ctx, lay, elapsedSec) {
  const L = computeTextCardLayout(lay, ctx);
  const animMode = lay._overlayAnim || 'default';
  const t = animMode === 'none' ? 0 : Math.max(0, Number(elapsedSec) || 0);

  ctx.save();
  ctx.globalAlpha = clamp(Number(lay.opacity ?? 255) / 255, 0, 1);

  const radii = {
    tl: Number(lay.radius_tl ?? 18),
    tr: Number(lay.radius_tr ?? 18),
    br: Number(lay.radius_br ?? 18),
    bl: Number(lay.radius_bl ?? 18),
  };

  // 1. Card Container Backing
  if (lay.card_enabled) {
    const cAlpha = clamp(Number(lay.card_opacity ?? 82) / 100, 0, 1);
    if (cAlpha > 0.005) {
      ctx.save();
      roundRectPath(ctx, L.x, L.y, L.w, L.h, radii);
      ctx.fillStyle = rgbaStr(normalizeHex(lay.card_color, '#0B1021'), cAlpha);
      ctx.fill();

      if (lay.card_blur_enabled) {
        // Frosted glass sheen gradient
        const sheen = ctx.createLinearGradient(L.x, L.y, L.x + L.w, L.y + L.h);
        sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
        sheen.addColorStop(0.45, 'rgba(255,255,255,0.04)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.11)');
        ctx.fillStyle = sheen;
        ctx.fill();
      }

      if (lay.card_border_enabled) {
        const pulseW = animMode === 'pulse' ? (1 + 0.2 * Math.sin(t * 2.8)) : 1;
        ctx.strokeStyle = normalizeHex(lay.card_border_color, '#FDE047');
        ctx.lineWidth = Math.max(1.5, Number(lay.card_border_width || 3) * pulseW);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. Render Sections
  const totalLines = L.sections.reduce((acc, s) => acc + s.lines.length, 0);
  const phase = (t % 7.5) / 7.5;
  const activeGlobalLine = Math.min(Math.max(0, totalLines - 1), Math.floor(phase * Math.max(1, totalLines)));
  const subProg = (phase * Math.max(1, totalLines)) - Math.floor(phase * Math.max(1, totalLines));
  let lineCounter = 0;

  const renderSectionAt = (sec, boxX, boxY, boxW) => {
    if (!sec) return;
    ctx.save();
    ctx.font = buildFontSpec(sec.family, sec.fs, sec.weight, sec.italic);
    ctx.textAlign = sec.align;
    ctx.textBaseline = 'middle';

    // Section background (block OR inline-joined connected pills!)
    if (sec.bgEn) {
      if (sec.bgMode === 'inline-joined') {
        const sc = getScratchCanvas('inlineBox', L.w + 24, L.h + 24);
        const drawPills = (c, ox, oy) => {
          c.fillStyle = sec.bgColor;
          for (let i = 0; i < sec.lines.length; i++) {
            const lw = measureTextWidth(ctx, sec.lines[i], sec.fs, sec.ls);
            const pw = Math.min(boxW, lw + sec.bgPadH * 2);
            const px = sec.align === 'left'
              ? boxX
              : (sec.align === 'right' ? boxX + boxW - pw : boxX + (boxW - pw) / 2);
            const py = boxY + sec.bgPadT + i * sec.lineH - 5;
            const ph = sec.lineH + 10;
            roundRectPath(c, px - ox, py - oy, pw, ph, sec.bgRadius || 12);
            c.fill();
          }
        };
        if (sc) {
          drawPills(sc.ctx, L.x - 12, L.y - 12);
          ctx.save();
          ctx.globalAlpha *= sec.bgOpacity;
          ctx.drawImage(sc.canvas, L.x - 12, L.y - 12);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha *= sec.bgOpacity;
          drawPills(ctx, 0, 0);
          ctx.restore();
        }
      } else {
        ctx.save();
        roundRectPath(ctx, boxX, boxY, boxW, sec.blockH, sec.bgRadius || 14);
        ctx.fillStyle = rgbaStr(sec.bgColor, sec.bgOpacity);
        ctx.fill();
        ctx.restore();
      }
    }

    const tx = sec.align === 'left'
      ? boxX + sec.bgPadH
      : (sec.align === 'right' ? boxX + boxW - sec.bgPadH : boxX + boxW / 2);

    for (let i = 0; i < sec.lines.length; i++) {
      const idx = lineCounter++;
      let txt = sec.lines[i];
      let alpha = 1;
      let col = sec.color;
      const ly = boxY + sec.bgPadT + i * sec.lineH + sec.lineH * 0.5;

      if (animMode === 'typewriter') {
        if (idx > activeGlobalLine) continue;
        if (idx === activeGlobalLine) {
          const chars = Array.from(txt);
          txt = chars.slice(0, Math.max(1, Math.ceil(chars.length * clamp(subProg * 1.15, 0.08, 1)))).join('');
        }
      } else if (animMode === 'focus_flow') {
        if (idx === activeGlobalLine) {
          col = '#FDE047';
        } else if (idx > activeGlobalLine) {
          alpha = 0.42;
        }
      }

      ctx.save();
      ctx.globalAlpha *= alpha;
      drawStyledTextLine(ctx, txt, tx, ly, {
        color: col,
        strokeWidth: sec.strokeW,
        strokeColor: sec.strokeColor,
        shadowEnabled: Number(lay.text_shadow_blur || 0) > 0,
        shadowColor: lay.text_shadow_color || 'rgba(0,0,0,0.55)',
        shadowBlur: Number(lay.text_shadow_blur || 0),
        shadowX: Number(lay.text_shadow_x || 0),
        shadowY: Number(lay.text_shadow_y || 2),
        letterSpacing: sec.ls,
      });
      ctx.restore();
    }

    ctx.restore();
  };

  if (L.isSideBySide) {
    const leftX = L.x + L.padL;
    const rightX = leftX + L.colW + L.gap;
    const midX = leftX + L.colW + L.gap / 2;
    const startY = L.y + L.padT;
    renderSectionAt(L.leftSec, leftX, startY, L.colW);
    renderSectionAt(L.rightSec, rightX, startY, L.colW);
    // Vertical divider
    ctx.strokeStyle = rgbaStr(normalizeHex(lay.card_border_color, '#C8102E'), 0.45);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(midX, L.y + 32);
    ctx.lineTo(midX, L.y + L.h - 32);
    ctx.stroke();
  } else {
    let curY = lay.auto_center_v
      ? L.y + Math.max(L.padT, (L.h - L.contentH) / 2)
      : L.y + L.padT;
    for (let i = 0; i < L.sections.length; i++) {
      const sec = L.sections[i];
      renderSectionAt(sec, L.x + L.padL, curY, L.maxContentW);
      curY += sec.blockH + (sec.key === 'title' ? L.gapTB : L.gapBF);
    }
  }

  ctx.restore();
}

function drawSolidMaskLayer(ctx, lay) {
  const x = Number(lay.x ?? 0);
  const y = Number(lay.y ?? 0);
  const w = Number(lay.w ?? VIRTUAL_W);
  const h = Number(lay.h ?? 600);
  const color = normalizeHex(lay.card_color, '#05070B');
  const alpha = clamp(Number(lay.card_opacity ?? 75) / 100, 0, 1);
  if (alpha <= 0.005) return;

  ctx.save();
  if (lay.card_feather_enabled) {
    const dir = String(lay.card_feather_dir || 'top');
    const st = clamp(Number(lay.card_feather_start ?? 0) / 100, 0, 0.9);
    const en = clamp(Number(lay.card_feather_end ?? 100) / 100, st + 0.05, 1);
    let g;
    if (dir === 'bottom') g = ctx.createLinearGradient(x, y + h, x, y);
    else if (dir === 'left') g = ctx.createLinearGradient(x, y, x + w, y);
    else if (dir === 'right') g = ctx.createLinearGradient(x + w, y, x, y);
    else g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, rgbaStr(color, 0));
    g.addColorStop(st, rgbaStr(color, 0));
    g.addColorStop(en, rgbaStr(color, alpha));
    g.addColorStop(1, rgbaStr(color, alpha));
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = rgbaStr(color, alpha);
  }
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawDecorLayer(ctx, lay, elapsedSec) {
  const x = Number(lay.x ?? 0);
  const y = Number(lay.y ?? 0);
  const w = Number(lay.w ?? VIRTUAL_W);
  const h = Number(lay.h ?? VIRTUAL_H);
  const styleId = String(lay.decor_style || 'dark_floating_dust');
  const animMode = lay._overlayAnim || 'default';
  const speedMul = animMode === 'none' ? 0 : clamp(Number(lay.decor_speed ?? 90) / 100, 0.2, 3);
  const t = Math.max(0, Number(elapsedSec) || 0) * speedMul;
  const density = clamp(Number(lay.decor_density ?? 65), 10, 180);
  const sizeMul = clamp(Number(lay.decor_size ?? 100) / 100, 0.3, 2.5);
  const glowMul = clamp(Number(lay.decor_glow ?? 110) / 100, 0.2, 2.2) * (animMode === 'pulse' ? (1 + 0.22 * Math.sin(t * 2.8)) : 1);
  const c1 = normalizeHex(lay.decor_color1, '#FFD700');
  const c2 = normalizeHex(lay.decor_color2, '#FFFDF5');
  const margin = Number(lay.decor_margin ?? 36);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // 1. Warm Sepia Wash (Film Warmth)
  const warmth = clamp(Number(lay.decor_grain_warmth ?? 0), 0, 100);
  if (lay.decor_grain_enabled && warmth > 0) {
    ctx.fillStyle = `rgba(196,134,62,${((warmth / 100) * 0.24).toFixed(3)})`;
    ctx.fillRect(x, y, w, h);
  }

  // 2. Dark Vignette + Top/Bottom Cinema Matte + Ember/Halo Glow
  const darkVig = clamp(Number(lay.decor_dark_vignette ?? 0), 0, 100);
  if (lay.decor_dark_enabled && darkVig > 0) {
    const tint = normalizeHex(lay.decor_dark_tint, '#05070B');
    const vigA = Math.min(0.95, (darkVig / 100) * 0.92);
    const spread = clamp(Number(lay.decor_vignette_spread ?? 55) / 100, 0.15, 0.92);
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const rIn = Math.min(w, h) * Math.max(0.08, (1 - spread) * 0.52);
    const rOut = Math.hypot(w, h) * 0.55;
    const vg = ctx.createRadialGradient(cx, cy, rIn, cx, cy, rOut);
    vg.addColorStop(0, rgbaStr(tint, 0));
    vg.addColorStop(0.55, rgbaStr(tint, vigA * 0.45));
    vg.addColorStop(1, rgbaStr(tint, vigA));
    ctx.fillStyle = vg;
    ctx.fillRect(x, y, w, h);

    const matteH = h * (0.15 + spread * 0.14);
    const topM = ctx.createLinearGradient(0, y, 0, y + matteH);
    topM.addColorStop(0, rgbaStr(tint, vigA * 0.85));
    topM.addColorStop(1, rgbaStr(tint, 0));
    ctx.fillStyle = topM;
    ctx.fillRect(x, y, w, matteH);

    const botM = ctx.createLinearGradient(0, y + h, 0, y + h - matteH * 1.15);
    botM.addColorStop(0, rgbaStr(tint, vigA * 0.92));
    botM.addColorStop(1, rgbaStr(tint, 0));
    ctx.fillStyle = botM;
    ctx.fillRect(x, y + h - matteH * 1.15, w, matteH * 1.15);

    if (styleId === 'dark_gold_embers' || lay.decor_particle_mode === 'embers') {
      const eg = ctx.createLinearGradient(0, y + h, 0, y + h * 0.72);
      eg.addColorStop(0, rgbaStr(c1, 0.28 * glowMul));
      eg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = eg;
      ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    } else if (styleId === 'dark_holy_halo_dust' || styleId === 'angelic_rays_stars') {
      const hg = ctx.createRadialGradient(cx, y + h * 0.1, 0, cx, y + h * 0.1, w * 0.75);
      hg.addColorStop(0, rgbaStr(c1, 0.32 * glowMul));
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(x, y, w, h * 0.65);
    }
  }

  // 3. Film Light Leak
  if (lay.decor_light_leak) {
    const spots = [
      { ux: 0.06 + 0.06 * Math.sin(t * 0.5), uy: 0.22, col: '#FB923C', r: 0.56 },
      { ux: 0.94 + 0.05 * Math.cos(t * 0.45), uy: 0.76, col: '#F43F5E', r: 0.50 },
    ];
    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i];
      const pulse = 0.6 + 0.4 * Math.sin(t * 0.9 + i * 2.1);
      const lg = ctx.createRadialGradient(x + w * sp.ux, y + h * sp.uy, 0, x + w * sp.ux, y + h * sp.uy, Math.max(w, h) * sp.r);
      lg.addColorStop(0, rgbaStr(sp.col, 0.34 * pulse * glowMul));
      lg.addColorStop(0.5, rgbaStr('#FDE68A', 0.12 * pulse * glowMul));
      lg.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(x, y, w, h);
    }
  }

  // 4. Film Grain, 8mm Scratches & VHS Scanlines
  const grainInt = clamp(Number(lay.decor_grain_intensity ?? 0), 0, 100);
  if (lay.decor_grain_enabled && grainInt > 0) {
    const frameIdx = Math.floor(t * 16);
    const specks = Math.round(45 + grainInt * 1.1);
    const gA = (grainInt / 100) * 0.55;
    for (let i = 0; i < specks; i++) {
      const gx = x + hash01(frameIdx * 31.7 + i * 7.13) * w;
      const gy = y + hash01(frameIdx * 17.3 + i * 13.37) * h;
      const gr = 1.4 + hash01(i * 5.1) * 2.4;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255,248,231,${(0.32 * gA).toFixed(3)})` : `rgba(15,12,8,${(0.36 * gA).toFixed(3)})`;
      ctx.fillRect(gx, gy, gr, gr);
    }
  }
  if (lay.decor_film_scratches || styleId === 'vintage_8mm_scratches') {
    const frameIdx = Math.floor(t * 12);
    ctx.strokeStyle = 'rgba(255,248,230,0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const sx = x + hash01(frameIdx * 9.3 + i * 21.7) * w;
      ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + (hash01(i) - 0.5) * 14, y + h); ctx.stroke();
    }
  }
  if (styleId === 'vhs_retro_scanlines') {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let sy = y; sy < y + h; sy += 8) {
      ctx.fillRect(x, sy, w, 2);
    }
    const barY = y + ((t * 140) % h);
    ctx.fillStyle = 'rgba(56,189,248,0.16)';
    ctx.fillRect(x, barY, w, 18);
  }

  // 5. Floating Animated Particles (dust, embers, fireflies, bokeh, ash, neon)
  if (lay.decor_floating_particles) {
    const pMode = String(lay.decor_particle_mode || 'dust');
    const count = Math.round(24 + density * 0.45);
    for (let i = 0; i < count; i++) {
      const h1 = hash01(i * 11.3 + 1);
      const h2 = hash01(i * 19.7 + 2);
      const h3 = hash01(i * 29.1 + 3);
      const col = i % 2 === 0 ? c1 : c2;
      let px = x + h1 * w + Math.sin(t * (0.7 + h3) + i) * 32;
      let py;
      if (pMode === 'embers' || pMode === 'gold_ember') {
        py = y + h - ((h2 * h + t * (65 + h3 * 95)) % h);
      } else if (pMode === 'ash') {
        py = y + ((h2 * h + t * (40 + h3 * 55)) % h);
      } else {
        py = y + ((h2 * h - t * (18 + h3 * 28) + h * 10) % h);
      }
      const pulse = 0.45 + 0.55 * Math.sin(t * (1.8 + h3 * 2.2) + i * 1.7);
      const baseR = (pMode === 'bokeh' ? (14 + h3 * 26) : (2.2 + h3 * 5.2)) * sizeMul;

      const pg = ctx.createRadialGradient(px, py, 0, px, py, baseR * 2.2);
      pg.addColorStop(0, rgbaStr(col, (pMode === 'bokeh' ? 0.34 : 0.85) * pulse * Math.min(1.4, glowMul)));
      pg.addColorStop(0.5, rgbaStr(col, (pMode === 'bokeh' ? 0.14 : 0.3) * pulse));
      pg.addColorStop(1, rgbaStr(col, 0));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, baseR * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Glowing Stars & Falling Snowflakes
  if (lay.decor_glow_stars) {
    const nStars = Math.round(14 + density * 0.22);
    for (let i = 0; i < nStars; i++) {
      const sx = x + margin + hash01(i * 13.1 + 5) * (w - margin * 2);
      const sy = y + margin + hash01(i * 23.7 + 9) * (h - margin * 2);
      const pulse = 0.4 + 0.6 * Math.sin(t * (2.2 + hash01(i)) + i * 2.1);
      const sr = (6 + hash01(i * 7.7) * 11) * sizeMul;
      drawGlowingFourStar(ctx, sx, sy, sr, i % 2 === 0 ? c1 : c2, 0.85 * pulse);
    }
  }
  if (lay.decor_snowflakes) {
    const nSnow = Math.round(16 + density * 0.25);
    for (let i = 0; i < nSnow; i++) {
      const sx = x + ((hash01(i * 17.9) * w + Math.sin(t * 0.9 + i) * 28 + w) % w);
      const sy = y + ((hash01(i * 31.3) * h + t * (48 + hash01(i * 5.5) * 45)) % h);
      const sr = (7 + hash01(i * 3.3) * 10) * sizeMul;
      drawSixBranchSnowflake(ctx, sx, sy, sr, c1, 0.78);
    }
  }

  // 7. Decorative Edge Frames & Corner Ornaments
  const bx = x + margin;
  const by = y + margin;
  const bw = w - margin * 2;
  const bh = h - margin * 2;

  if (lay.decor_edge_garland || lay.decor_corner_ornaments) {
    if (styleId === 'sacred_cathedral_arch') {
      // Gothic pointed golden arch
      ctx.strokeStyle = rgbaStr(c1, 0.82);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, by + bh);
      ctx.lineTo(bx, by + 260);
      ctx.quadraticCurveTo(bx, by + 60, bx + bw / 2, by);
      ctx.quadraticCurveTo(bx + bw, by + 60, bx + bw, by + 260);
      ctx.lineTo(bx + bw, by + bh);
      ctx.closePath();
      ctx.stroke();
      // Rose medallion at arch apex
      ctx.beginPath(); ctx.arc(bx + bw / 2, by + 95, 36, 0, Math.PI * 2); ctx.stroke();
      drawGlowingFourStar(ctx, bx + bw / 2, by + 95, 22, c2, 0.9);
    } else if (styleId === 'polaroid_memory_border') {
      ctx.strokeStyle = rgbaStr(c1, 0.92);
      ctx.lineWidth = 28;
      ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
      ctx.fillStyle = rgbaStr(c1, 0.92);
      ctx.fillRect(x, y + h - 140, w, 140);
    } else {
      // Double filigree border
      ctx.strokeStyle = rgbaStr(c1, 0.72);
      ctx.lineWidth = 3;
      roundRectPath(ctx, bx, by, bw, bh, 18);
      ctx.stroke();
      ctx.strokeStyle = rgbaStr(c2, 0.35);
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, bx + 12, by + 12, bw - 24, bh - 24, 12);
      ctx.stroke();

      // Corner ornaments (gold filigree curls / roses / holly / stars)
      if (lay.decor_corner_ornaments) {
        const corners = [
          [bx + 22, by + 22],
          [bx + bw - 22, by + 22],
          [bx + 22, by + bh - 22],
          [bx + bw - 22, by + bh - 22],
        ];
        for (const [cx, cy] of corners) {
          if (styleId === 'rose_botanical_vine' || styleId === 'vet_remembrance_poppies') {
            drawEmblemVector(ctx, 'rose', cx, cy, 24 * sizeMul, c1, t);
          } else if (styleId.startsWith('xmas_')) {
            drawEmblemVector(ctx, 'wreath', cx, cy, 24 * sizeMul, '#16A34A', t);
            ctx.fillStyle = '#DC2626';
            ctx.beginPath(); ctx.arc(cx, cy, 6 * sizeMul, 0, Math.PI * 2); ctx.fill();
          } else {
            drawGlowingFourStar(ctx, cx, cy, 18 * sizeMul, c1, 0.92);
          }
        }
      }
    }
  }

  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════
// 7. Main Public Canvas Entry Point
// ═══════════════════════════════════════════════════════════════════

export function drawVnOverlayFrame(ctx, W, H, mergedStyleObj, elapsedSec = 1.5, fontsMap = null) {
  if (!ctx || !W || !H) return;
  const styleObj = parseStyleObject(mergedStyleObj);
  if (fontsMap) ensureOverlayFontsLoaded(styleObj, fontsMap);

  const cw = Number(styleObj.canvas?.width || VIRTUAL_W);
  const ch = Number(styleObj.canvas?.height || VIRTUAL_H);

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.scale(W / cw, H / ch);

  const layers = styleObj.layers || [];
  for (const lay of layers) {
    if (!lay) continue;
    switch (lay.type) {
      case 'decor':
        drawDecorLayer(ctx, lay, elapsedSec);
        break;
      case 'solid_mask':
        drawSolidMaskLayer(ctx, lay);
        break;
      case 'scroll':
        drawScrollLayer(ctx, lay, elapsedSec);
        break;
      case 'textcard':
        drawTextCardLayer(ctx, lay, elapsedSec);
        break;
      default:
        break;
    }
  }

  ctx.restore();
}

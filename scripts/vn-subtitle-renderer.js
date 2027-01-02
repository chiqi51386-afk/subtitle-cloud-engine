/**
 * Clean, Standalone HTML5 Canvas 2D Real-Time Vietnamese Subtitle Engine (v3.2)
 * - 56 Human-Friendly Chinese Font Translations (100% Vietnamese 134-char verified)
 * - Vietnamese Stacked-Diacritic + Stroke + Box Anti-Overlap Line Spacing
 * - 10 VideoKit Signature Subtitle Animations + All 300 Archetypes
 */

import {
  buildBrowserFontFaceSpecs,
  mergeSubtitleStyleWithOverrides,
} from './vn-style-merge.js?v=8.2.21';

export const FONT_ZH_NAMES = {
  "Alfa Slab One": "厚重海报粗砖体 (Alfa Slab)",
  "Allura": "优雅婚礼连笔花体 (Allura)",
  "Anton": "高冲击窄长巨字 (Anton)",
  "Archivo": "硬朗新闻标题黑体 (Archivo)",
  "Arimo": "清爽现代无衬线 (Arimo)",
  "Asap Condensed": "紧凑利落窄黑体 (Asap)",
  "Bad Script": "随性日常手写体 (Bad Script)",
  "Barlow Condensed": "工业风修长窄黑 (Barlow)",
  "Be Vietnam Pro": "越南原生圆润粗黑 (Be Vietnam)",
  "Bricolage Grotesque": "新潮人文趣味黑体 (Bricolage)",
  "Calistoga": "复古暖调圆衬线 (Calistoga)",
  "Carattere": "古典丝滑书法花体 (Carattere)",
  "Cormorant Garamond": "高雅灵修古典衬线 (Cormorant)",
  "Dancing Script": "灵动跳跃钢笔手写 (Dancing)",
  "Fira Sans": "清晰干练科技黑体 (Fira Sans)",
  "Fjalla One": "醒目北欧窄高标题 (Fjalla)",
  "Francois One": "综艺感微圆窄粗黑 (Francois)",
  "Gelasio": "端庄文学经典衬线 (Gelasio)",
  "Great Vibes": "华丽宫廷连笔花体 (Great Vibes)",
  "Inter": "极简百搭屏幕黑体 (Inter)",
  "Josefin Sans": "轻奢几何纤秀黑体 (Josefin)",
  "Lato": "温和亲切人文黑体 (Lato)",
  "League Gothic": "超窄密集冲击标题 (League Gothic)",
  "League Spartan": "力量感几何粗黑体 (Spartan)",
  "LiberationSans": "标准清晰通用黑体 (Liberation Sans)",
  "Lobster": "浓郁复古招牌斜体 (Lobster)",
  "Lora": "温柔治愈书卷衬线 (Lora)",
  "Manrope": "现代极简圆角黑体 (Manrope)",
  "Merienda": "活泼手绘软笔刷体 (Merienda)",
  "Merriweather": "沉稳长文阅读衬线 (Merriweather)",
  "Montserrat": "爆款全能几何粗黑 (Montserrat)",
  "Noto Sans": "思源标准黑体 (Noto Sans)",
  "Noto Serif": "思源端庄宋体衬线 (Noto Serif)",
  "Nunito": "软萌饱满圆体字 (Nunito)",
  "Open Sans": "通透自然百搭黑体 (Open Sans)",
  "Oswald": "硬核新闻窄体粗黑 (Oswald)",
  "Pacifico": "夏日复古涂鸦连笔 (Pacifico)",
  "Pinyon Script": "贵族信笺古典花体 (Pinyon)",
  "Playfair Display": "时尚杂志大刊衬线 (Playfair)",
  "Playwrite AT": "清秀校园钢笔手写 (Playwrite AT)",
  "Playwrite NZ Basic": "纯净圆润手写笔记 (Playwrite NZ)",
  "Prata": "精致高对比刀锋衬线 (Prata)",
  "Quicksand": "轻盈清新几何圆体 (Quicksand)",
  "Raleway": "优雅高级时尚黑体 (Raleway)",
  "Road Rage": "街头狂野毛刷涂鸦 (Road Rage)",
  "Roboto": "经典稳重现代黑体 (Roboto)",
  "Roboto Condensed": "紧凑窄长现代黑体 (Roboto Condensed)",
  "Roboto Slab": "硬派机械粗衬线 (Roboto Slab)",
  "Rowdies": "短视频综艺胖圆粗黑 (Rowdies)",
  "SN Pro": "柔和清晰人文无衬线 (SN Pro)",
  "Source Serif 4 Variable": "典雅圣咏刊物衬线 (Source Serif)",
  "SourceCodeVF": "极客等宽打字机体 (Source Code)",
  "SourceSans3VF": "纯净专业字幕黑体 (Source Sans)",
  "Tapestry": "中世纪羊皮卷古体 (Tapestry)",
  "TikTok Sans": "TikTok 官方圆润黑体 (TikTok Sans)",
  "Yeseva One": "华美女神雕版衬线 (Yeseva)",
  // 27 Skia-Calibrated Khmer OFL Fonts
  "Moul": "宫廷传统大字 (Moul)",
  "Moulpali": "优雅礼仪衬线 (Moulpali)",
  "Metal": "古典镌刻细体 (Metal)",
  "Odor Mean Chey": "传统铭文大字 (Odor Mean Chey)",
  "Preahvihear": "古刹典雅体 (Preahvihear)",
  "Koulen": "醒目海报粗体 (Koulen)",
  "Bayon": "几何硬朗大字 (Bayon)",
  "Dangrek": "厚重标题黑体 (Dangrek)",
  "Kdam Thmor Pro": "现代科技方块 (Kdam Thmor Pro)",
  "Konkhmer Sleokchher": "爆款超粗黑体 (Konkhmer)",
  "Bokor": "复古高耸艺术 (Bokor)",
  "Kantumruy Pro": "现代高清无衬线 (Kantumruy Pro)",
  "Noto Sans Khmer": "标准通用黑体 (Noto Sans Khmer)",
  "Koh Santepheap": "圆润清晰口播 (Koh Santepheap)",
  "Nokora": "高辨识度粗黑 (Nokora)",
  "Siemreap": "清新日常无衬线 (Siemreap)",
  "Chenla": "纤细现代体 (Chenla)",
  "Noto Serif Khmer": "标准经典衬线 (Noto Serif Khmer)",
  "Battambang": "国民书刊衬线 (Battambang)",
  "Suwannaphum": "温润叙事衬线 (Suwannaphum)",
  "Hanuman": "报刊庄重衬线 (Hanuman)",
  "Content": "清晰正文衬线 (Content)",
  "Khmer": "高棉原典正文 (Khmer)",
  "Taprom": "浪漫手写连笔 (Taprom)",
  "Freehand": "自然手写笔迹 (Freehand)",
  "Fasthand": "飘逸倾斜手写 (Fasthand)",
  "Angkor": "吴哥厚重艺术 (Angkor)",
};

export function formatFontLabelZh(family, isDefault = false) {
  const zh = FONT_ZH_NAMES[family] || family;
  return isDefault ? `★ 默认 · ${zh}` : zh;
}

export function formatFontShortZh(family) {
  const zh = FONT_ZH_NAMES[family];
  if (!zh) return family || '默认字体';
  return zh.replace(/\s*\([^)]*\)\s*$/, '');
}

const loadedFontSet = new Set();
const fontLoadListeners = new Set();

export function onAnyFontLoaded(cb) {
  if (typeof cb === 'function') fontLoadListeners.add(cb);
}

function toBrowserWoff2RelPath(relPath) {
  const clean = String(relPath || '').replace(/^\/?r2\//, '');
  if (/^fonts\/(.+)\.(?:ttf|otf)$/i.test(clean)) {
    return clean.replace(/^fonts\/(.+)\.(?:ttf|otf)$/i, 'fonts-woff2/$1.woff2');
  }
  if (/^fonts-km\/(.+)\.(?:ttf|otf)$/i.test(clean)) {
    return clean.replace(/^fonts-km\/(.+)\.(?:ttf|otf)$/i, 'fonts-km-woff2/$1.woff2');
  }
  return '';
}

const loadingFaces = new Map();
export function ensureFontLoaded(fontFamily, fontsMap) {
  if (!fontFamily || loadedFontSet.has(fontFamily)) return loadingFaces.get(fontFamily);
  const info = fontsMap?.[fontFamily];
  const specs = buildBrowserFontFaceSpecs(fontFamily, info);
  if (!specs.length) return;
  loadedFontSet.add(fontFamily);
  try {
    let notified = false;
    const notifyLoaded = () => {
      if (notified) return;
      notified = true;
      for (const fn of fontLoadListeners) {
        try { fn(fontFamily); } catch {}
      }
    };
    const promises = specs.map((spec) => {
      const woff2Rel = toBrowserWoff2RelPath(spec.path);
      const fontSrc = woff2Rel
        ? `url(/r2/${encodeURI(woff2Rel)}) format("woff2"), url(/r2/${encodeURI(spec.path)}) format("truetype")`
        : `url(/r2/${encodeURI(spec.path)})`;
      const face = new FontFace(spec.family, fontSrc, spec.descriptors);
      return face.load().then((loaded) => {
        document.fonts.add(loaded);
        return loaded;
      });
    });
    const pending = Promise.allSettled(promises).then((results) => {
      if (results.some((r) => r.status === 'fulfilled')) {
        notifyLoaded();
        return true;
      }
      loadedFontSet.delete(fontFamily);
      return false;
    });
    loadingFaces.set(fontFamily, pending);
    return pending;
  } catch {}
}

export function mergeStyleWithOverrides(baseRaw = {}, adj = null, defaultStyle = null) {
  return mergeSubtitleStyleWithOverrides(baseRaw, adj, defaultStyle);
}

function hexWithAlpha(hex, alpha01) {
  const clean = String(hex || '#181818').replace('#', '').split(',')[0].trim();
  if (clean.length !== 6) return `rgba(24,24,24,${alpha01.toFixed(3)})`;
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha01)).toFixed(3)})`;
}

function makeFillGradientOrColor(ctx, x0, y0, w, h, colorsStr, dir = 'linear_h', alpha01 = 1) {
  const parts = String(colorsStr || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return hexWithAlpha(parts[0] || '#1e70ff', alpha01);
  const grad = dir === 'linear_v'
    ? ctx.createLinearGradient(x0, y0, x0, y0 + h)
    : ctx.createLinearGradient(x0, y0, x0 + w, y0);
  parts.forEach((col, i) => {
    grad.addColorStop(i / (parts.length - 1), hexWithAlpha(col, alpha01));
  });
  return grad;
}

const CUTOUT_BACKING_STYLES = {
  newspaper_cutout: { baseColor: '#F3EFE6', rimColor: '#E4DCCD', rimWidth: 1.5, shadowColor: 'rgba(18,12,8,0.34)', shadowBlur: 10, shadowOffsetY: 3, tornEdge: true },
  newspaper_sepia: { baseColor: '#E5D5B8', rimColor: '#CDB896', rimWidth: 1.5, shadowColor: 'rgba(28,16,6,0.38)', shadowBlur: 10, shadowOffsetY: 3, tornEdge: true },
  torn_cream_paper: { baseColor: '#FAF5EC', rimColor: '#EAE1D0', rimWidth: 1.5, shadowColor: 'rgba(20,14,8,0.28)', shadowBlur: 11, shadowOffsetY: 3, tornEdge: true },
  kraft_sticker: { baseColor: '#D2AD80', rimColor: '#FCF9F2', rimWidth: 4.5, shadowColor: 'rgba(16,10,4,0.38)', shadowBlur: 11, shadowOffsetY: 4, tornEdge: true },
  ransom_magazine: { baseColor: '#F4F0E6', rimColor: '#DED5C4', rimWidth: 1.5, shadowColor: 'rgba(15,10,6,0.36)', shadowBlur: 9, shadowOffsetY: 3, tornEdge: true },
  grid_note: { baseColor: '#F8FAFC', rimColor: '#D8E4F0', rimWidth: 2.0, shadowColor: 'rgba(15,25,40,0.26)', shadowBlur: 10, shadowOffsetY: 3, tornEdge: false },
  gold_parchment: { baseColor: '#F4E9D2', rimColor: '#C9A23F', rimWidth: 2.2, shadowColor: 'rgba(24,15,4,0.38)', shadowBlur: 12, shadowOffsetY: 3, tornEdge: true },
  red_editorial: { baseColor: '#A61C1E', rimColor: '#F8F4EC', rimWidth: 4.2, shadowColor: 'rgba(15,5,5,0.42)', shadowBlur: 11, shadowOffsetY: 4, tornEdge: true },
  dark_film_matte: { baseColor: '#191A20', rimColor: '#D6C6A5', rimWidth: 2.2, shadowColor: 'rgba(0,0,0,0.48)', shadowBlur: 12, shadowOffsetY: 4, tornEdge: false },
  xmas_gingerbread_tag: { baseColor: '#7C3F1C', rimColor: '#FFFDF9', rimWidth: 4.6, shadowColor: 'rgba(24,10,4,0.45)', shadowBlur: 11, shadowOffsetY: 4, tornEdge: true },
};

function traceDeckledPaperRect(ctx, x, y, w, h, s, seed = 0) {
  const step = Math.max(8 * s, 6);
  const amp = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  const nx = Math.max(4, Math.floor(w / step));
  for (let i = 1; i < nx; i++) {
    const px = x + (w * i) / nx;
    const py = y + Math.sin(i * 2.3 + seed) * amp;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x + w, y);
  const ny = Math.max(2, Math.floor(h / step));
  for (let i = 1; i < ny; i++) {
    const px = x + w + Math.cos(i * 2.7 + seed) * amp;
    const py = y + (h * i) / ny;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x + w, y + h);
  for (let i = nx - 1; i >= 1; i--) {
    const px = x + (w * i) / nx;
    const py = y + h + Math.sin(i * 2.1 + seed + 1.4) * amp;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x, y + h);
  for (let i = ny - 1; i >= 1; i--) {
    const px = x + Math.cos(i * 2.5 + seed + 2.1) * amp;
    const py = y + (h * i) / ny;
    ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawBrushSubstrate(ctx, bx, by, bw, bh, rad, p, lineIndex = 0, s = 1) {
  const brush = String(p.box_brush_style || 'rect');
  const alpha01 = Math.max(0.08, Math.min(1, Number(p.opacity_bg ?? 235) / 255));
  const cutoutCfg = CUTOUT_BACKING_STYLES[brush];
  const baseCol = p.color_bg || cutoutCfg?.baseColor || '#181818';

  ctx.save();
  let fillStyle = hexWithAlpha(baseCol, alpha01);
  if (p.bg_gradient_enabled && p.bg_gradient_colors) {
    fillStyle = makeFillGradientOrColor(ctx, bx, by, bw, bh, p.bg_gradient_colors, p.bg_gradient_type || 'linear_h', alpha01);
  }

  if (brush.startsWith('bottom_')) {
    const hh = bh * 0.52;
    const hy = by + bh - hh * 0.92;
    const skew = 7;
    ctx.fillStyle = brush === 'bottom_gold_bar' && !p.color_bg ? 'rgba(245,158,11,0.86)' : fillStyle;
    ctx.beginPath();
    ctx.moveTo(bx + skew, hy);
    ctx.lineTo(bx + bw + skew, hy);
    ctx.lineTo(bx + bw - skew, hy + hh);
    ctx.lineTo(bx - skew, hy + hh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (brush === 'watercolor' || brush === 'acrylic' || brush === 'brush1' || brush === 'brush2') {
    ctx.fillStyle = fillStyle;
    for (let pass = 0; pass < 2; pass++) {
      const oy = pass === 0 ? -1 : 1.5;
      const ox = pass === 0 ? -3 : 3;
      ctx.globalAlpha = pass === 0 ? 0.86 : 0.62;
      ctx.beginPath();
      ctx.moveTo(bx + ox, by + 4 + oy);
      ctx.quadraticCurveTo(bx + bw * 0.5, by - 2 + oy, bx + bw + ox, by + 3 + oy);
      ctx.lineTo(bx + bw - 2 + ox, by + bh - 2 + oy);
      ctx.quadraticCurveTo(bx + bw * 0.45, by + bh + 3 + oy, bx + 2 + ox, by + bh - 2 + oy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (cutoutCfg || brush.includes('newspaper') || brush.includes('paper') || brush === 'tape') {
    const tilt = cutoutCfg && !cutoutCfg.tornEdge ? 0 : (lineIndex % 2 === 0 ? -0.012 : 0.010);
    ctx.translate(bx + bw / 2, by + bh / 2);
    if (tilt) ctx.rotate(tilt);
    ctx.shadowColor = cutoutCfg?.shadowColor || 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = (cutoutCfg?.shadowBlur ?? 8) * s;
    ctx.shadowOffsetY = (cutoutCfg?.shadowOffsetY ?? 2) * s;
    ctx.fillStyle = fillStyle;
    if (cutoutCfg?.tornEdge) {
      traceDeckledPaperRect(ctx, -bw / 2, -bh / 2, bw, bh, s, lineIndex * 3.1);
    } else {
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, Math.min(8 * s, rad));
    }
    ctx.fill();

    if (cutoutCfg?.rimColor && cutoutCfg?.rimWidth > 0) {
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = cutoutCfg.rimColor;
      ctx.lineWidth = Math.max(1, cutoutCfg.rimWidth * s);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (Number(p.box_blur) > 0) {
    ctx.shadowColor = hexWithAlpha(baseCol, alpha01);
    ctx.shadowBlur = Number(p.box_blur);
  }
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, Math.max(0, rad));
  ctx.fill();

  if (brush.includes('gold') || brush.includes('velvet') || brush.includes('honor')) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function resolveBoxFillStyle(ctx, bx, by, bw, bh, p, alpha01) {
  const baseCol = p.color_bg || '#181818';
  if (p.bg_gradient_enabled && p.bg_gradient_colors) {
    return makeFillGradientOrColor(ctx, bx, by, bw, bh, p.bg_gradient_colors, p.bg_gradient_type || 'linear_h', alpha01);
  }
  return hexWithAlpha(baseCol, alpha01);
}

function buildConnectedAdaptiveBoxPath(ctx, rawSlabs, outerRadius = 8, concaveRadius = 10, snapThreshold = 18) {
  const slabs = rawSlabs.map((sl) => ({
    left: Number(sl.left) || 0,
    right: Number(sl.right) || 0,
    top: Number(sl.top) || 0,
    bottom: Number(sl.bottom) || 0,
  }));
  const N = slabs.length;
  if (N === 0) return false;

  const thr = Math.max(0, Number(snapThreshold) || 0);
  if (thr > 0) {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < N - 1; i++) {
        const dl = Math.abs(slabs[i].left - slabs[i + 1].left);
        if (dl > 0 && dl <= thr) {
          const minL = Math.min(slabs[i].left, slabs[i + 1].left);
          slabs[i].left = minL;
          slabs[i + 1].left = minL;
        }
        const dr = Math.abs(slabs[i].right - slabs[i + 1].right);
        if (dr > 0 && dr <= thr) {
          const maxR = Math.max(slabs[i].right, slabs[i + 1].right);
          slabs[i].right = maxR;
          slabs[i + 1].right = maxR;
        }
      }
    }
  }

  for (let i = 0; i < N - 1; i++) {
    if (Math.max(slabs[i].left, slabs[i + 1].left) >= Math.min(slabs[i].right, slabs[i + 1].right) - 2) {
      return false;
    }
    const seamY = (slabs[i].bottom + slabs[i + 1].top) / 2;
    slabs[i].bottom = seamY;
    slabs[i + 1].top = seamY;
  }

  const rawPts = [];
  const pushPt = (x, y) => {
    if (rawPts.length > 0) {
      const prev = rawPts[rawPts.length - 1];
      if (Math.hypot(x - prev.x, y - prev.y) < 0.5) return;
    }
    rawPts.push({ x, y });
  };

  pushPt(slabs[0].left, slabs[0].top);
  pushPt(slabs[0].right, slabs[0].top);
  for (let i = 0; i < N; i++) {
    pushPt(slabs[i].right, slabs[i].bottom);
    if (i < N - 1 && Math.abs(slabs[i + 1].right - slabs[i].right) >= 0.5) {
      pushPt(slabs[i + 1].right, slabs[i].bottom);
    }
  }
  pushPt(slabs[N - 1].left, slabs[N - 1].bottom);
  for (let i = N - 1; i >= 0; i--) {
    pushPt(slabs[i].left, slabs[i].top);
    if (i > 0 && Math.abs(slabs[i - 1].left - slabs[i].left) >= 0.5) {
      pushPt(slabs[i - 1].left, slabs[i].top);
    }
  }
  if (rawPts.length > 1) {
    const first = rawPts[0];
    const last = rawPts[rawPts.length - 1];
    if (Math.hypot(first.x - last.x, first.y - last.y) < 0.5) rawPts.pop();
  }

  const pts = [];
  const M = rawPts.length;
  for (let i = 0; i < M; i++) {
    const prev = rawPts[(i - 1 + M) % M];
    const curr = rawPts[i];
    const next = rawPts[(i + 1) % M];
    const cross = (curr.x - prev.x) * (next.y - curr.y) - (curr.y - prev.y) * (next.x - curr.x);
    if (Math.abs(cross) > 0.01) pts.push(curr);
  }

  const K = pts.length;
  if (K < 3) return false;

  const outR = Math.max(0, Number(outerRadius) || 0);
  const inR = Math.max(0, Number(concaveRadius) || 0);
  ctx.beginPath();
  ctx.moveTo((pts[K - 1].x + pts[0].x) / 2, (pts[K - 1].y + pts[0].y) / 2);
  for (let i = 0; i < K; i++) {
    const prev = pts[(i - 1 + K) % K];
    const curr = pts[i];
    const next = pts[(i + 1) % K];
    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const cross = v1x * v2y - v1y * v2x;
    const targetR = cross >= 0 ? outR : inR;
    const r = Math.max(0, Math.min(targetR, len1 / 2, len2 / 2));
    if (r > 0.25) {
      ctx.arcTo(curr.x, curr.y, next.x, next.y, r);
    } else {
      ctx.lineTo(curr.x, curr.y);
    }
  }
  ctx.closePath();
  return true;
}

function drawConnectedAdaptiveBox(ctx, slabs, rad, p, s) {
  const minX = Math.min(...slabs.map((sl) => sl.left));
  const maxX = Math.max(...slabs.map((sl) => sl.right));
  const minY = Math.min(...slabs.map((sl) => sl.top));
  const maxY = Math.max(...slabs.map((sl) => sl.bottom));
  const concaveRad = Number.isFinite(Number(p.box_concave_radius))
    ? Math.max(0, Number(p.box_concave_radius) * s)
    : Math.max(rad, 8 * s);
  const snapThr = Number.isFinite(Number(p.box_snap_threshold))
    ? Math.max(0, Number(p.box_snap_threshold) * s)
    : 18 * s;

  ctx.save();
  if (!buildConnectedAdaptiveBoxPath(ctx, slabs, rad, concaveRad, snapThr)) {
    ctx.restore();
    return false;
  }

  const alpha01 = Math.max(0.08, Math.min(1, Number(p.opacity_bg ?? 235) / 255));
  const brush = String(p.box_brush_style || 'rect');
  const cutoutCfg = CUTOUT_BACKING_STYLES[brush];
  const baseCol = p.color_bg || cutoutCfg?.baseColor || '#181818';
  if (Number(p.box_blur) > 0) {
    ctx.shadowColor = hexWithAlpha(baseCol, alpha01);
    ctx.shadowBlur = Number(p.box_blur) * s;
  } else if (cutoutCfg) {
    ctx.shadowColor = cutoutCfg.shadowColor;
    ctx.shadowBlur = (cutoutCfg.shadowBlur || 10) * s;
    ctx.shadowOffsetY = (cutoutCfg.shadowOffsetY || 3) * s;
  }
  ctx.fillStyle = resolveBoxFillStyle(ctx, minX, minY, maxX - minX, maxY - minY, { ...p, color_bg: baseCol }, alpha01);
  ctx.fill();
  if (cutoutCfg?.rimColor && cutoutCfg?.rimWidth > 0) {
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = cutoutCfg.rimColor;
    ctx.lineWidth = Math.max(1, cutoutCfg.rimWidth * s);
    ctx.stroke();
  }
  ctx.restore();
  return true;
}

function wrapSampleWords(ctx, canonicalRows, maxAllowedW, uppercase) {
  const fmt = (ws) => (uppercase ? ws.join(' ').toUpperCase() : ws.join(' '));
  if (canonicalRows.every((rw) => ctx.measureText(fmt(rw)).width <= maxAllowedW)) {
    return canonicalRows;
  }
  const flat = canonicalRows.flat();
  if (flat.length <= 1) return canonicalRows;
  const rows = [];
  let cur = [];
  for (const w of flat) {
    const candidate = [...cur, w];
    if (cur.length > 0 && ctx.measureText(fmt(candidate)).width > maxAllowedW) {
      rows.push(cur);
      cur = [w];
    } else {
      cur = candidate;
    }
  }
  if (cur.length > 0) rows.push(cur);
  return rows;
}

const FOUR_LINES = [
  ['Hãy', 'giữ', 'tâm', 'bình', 'an'],
  ['Ánh', 'nắng', 'bình', 'minh'],
  ['nâng', 'đỡ', 'cuộc', 'đời', 'bạn'],
  ['Ánh', 'sáng', 'mở', 'lối', 'đi'],
];

const TWO_LINES = [
  ['Ánh', 'nắng', 'bình', 'minh'],
  ['luôn', 'nâng', 'đỡ', 'bạn'],
];

const ONE_LINE = [
  ['Hãy', 'giữ', 'tâm', 'bình', 'an'],
];

const RAINBOW_COLS = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#32ADE6', '#AF52DE'];

const TALL_FONT_MIN_RATIO = {
  'Bad Script': 1.74,
  'Pacifico': 1.64,
  'Playwrite AT': 1.56,
  'Playwrite NZ Basic': 1.56,
};

function drawSpeechWritingTip(ctx, kind, x, y, size, angle) {
  if (typeof Path2D === 'undefined') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angle || 0) * Math.PI / 180);
  ctx.scale(size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const shape = (data, fill, stroke, width = 0.025) => {
    const path = new Path2D(data);
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
  };

  if (kind === 'rose') {
    shape('M0 0 Q.21-.22 .48-.73', null, '#26743c', 0.045);
    shape('M.19-.27 Q-.09-.47 .04-.61 Q.29-.56 .27-.38 Z', '#39854b', '#17532b', 0.015);
    shape('M.31-.46 Q.64-.43 .64-.61 Q.37-.67 .31-.46 Z', '#459853', '#17532b', 0.015);
    shape('M.35-.7 L.37-.88 L.62-.88 L.65-.7 L.5-.62 Z', '#2b7139', null);
    shape('M.32-.72 C.08-.8 .16-1.09 .37-1.03 C.37-1.24 .7-1.24 .71-1.03 C.97-1.08 1-.78 .78-.7 C.67-.5 .41-.55 .32-.72 Z', '#ba173a', '#780e2b', 0.018);
    shape('M.43-.92 Q.53-1.03 .65-.94 Q.68-.81 .52-.78 Q.45-.81 .49-.9', '#dc3653', '#8c1734', 0.02);
  } else if (kind === 'fountain_pen') {
    shape('M.30-.50 L.88-1.08 C.96-1.14 1.06-1.04 1.00-.96 L.42-.38 Z', '#1e2430', '#d4af37', 0.022);
    shape('M.23-.43 L.43-.23 L.51-.31 L.31-.51 Z', '#ffd700', '#92400e', 0.016);
    shape('M0 0 L.09-.33 L.25-.41 L.41-.25 L.33-.09 Z', '#f5c542', '#7a5813', 0.018);
    shape('M0 0 L.20-.20', null, '#3d2b07', 0.016);
  } else if (kind === 'brush') {
    shape('M.34-.54 L.92-1.12 C.99-1.17 1.07-1.09 1.02-1.02 L.44-.44 Z', '#c89d54', '#6b4c1b', 0.02);
    shape('M.23-.43 L.37-.29 L.47-.39 L.33-.53 Z', '#b91c1c', '#fbbf24', 0.016);
    shape('M0 0 C.04-.19 .11-.36 .25-.44 C.38-.33 .43-.22 .35-.10 C.24-.02 .10 0 0 0 Z', '#f5f0e6', '#6e6558', 0.016);
    shape('M0 0 C.03-.12 .08-.23 .17-.30 C.24-.24 .26-.15 .20-.07 C.12-.02 .05 0 0 0 Z', '#1f242d', '#111827', 0.012);
  } else if (kind === 'pencil') {
    shape('M.86-1.00 C.94-1.08 1.06-.96 .98-.88 L.90-.80 L.78-.92 Z', '#f472b6', '#be185d', 0.018);
    shape('M.72-.86 L.80-.94 L.92-.82 L.84-.74 Z', '#cbd5e1', '#475569', 0.016);
    shape('M.22-.36 L.72-.86 L.84-.74 L.34-.24 Z', '#fbbf24', '#b45309', 0.018);
    shape('M.09-.23 L.22-.36 L.34-.24 L.23-.09 Z', '#f3d2a2', '#9c7644', 0.015);
    shape('M0 0 L.09-.23 L.23-.09 Z', '#2d3138', '#111827', 0.014);
  } else if (kind === 'sparkle_wand') {
    shape('M.24-.24 L.94-.94', null, '#b45309', 0.06);
    shape('M.24-.24 L.94-.94', null, '#fde047', 0.028);
    shape('M0 0 L.15-.21 L.03-.35 L.21-.29 L.35-.47 L.29-.27 L.47-.21 L.27-.15 Z', '#fde047', '#ca8a04', 0.018);
    shape('M.13-.15 L.21-.23 L.29-.15 L.21-.07 Z', '#ffffff', null);
  } else if (kind === 'butterfly') {
    shape('M.20-.22 C.02-.54 .18-.96 .52-.88 C.78-.82 .82-.44 .46-.28 Z', '#60a5fa', '#1e3a8a', 0.02);
    shape('M.24-.28 C.14-.48 .26-.76 .48-.72 C.64-.68 .64-.46 .42-.32 Z', '#fbbf24', null);
    shape('M.22-.20 C.48-.34 .88-.28 .84-.04 C.80 .16 .44 .12 .22-.20 Z', '#93c5fd', '#1e3a8a', 0.018);
    shape('M.04-.04 L.36-.36', null, '#451a03', 0.035);
  } else if (kind === 'candle_flame') {
    shape('M.18-.03 C-.08-.22 -.06-.64 .22-.95 C.48-.64 .50-.22 .18-.03 Z', 'rgba(251,146,60,0.34)', null);
    shape('M0 0 L.18-.12', null, '#78350f', 0.028);
    shape('M.18-.08 C.01-.24 .03-.56 .22-.82 C.39-.56 .41-.24 .18-.08 Z', '#f97316', '#c2410c', 0.018);
    shape('M.18-.12 C.07-.26 .09-.48 .21-.66 C.32-.48 .33-.26 .18-.12 Z', '#fde047', null);
    shape('M.18-.14 C.13-.22 .14-.34 .20-.44 C.26-.34 .26-.22 .18-.14 Z', '#ffffff', null);
  } else if (kind === 'dove') {
    shape('M0 0 Q.14-.06 .26-.18', null, '#15803d', 0.024);
    shape('M.38-.26 C.32-.58 .54-.90 .88-.96 C.84-.66 .68-.42 .52-.24 Z', '#e2e8f0', '#64748b', 0.018);
    shape('M.30-.22 C.18-.50 .34-.80 .66-.86 C.64-.58 .52-.38 .40-.22 Z', '#ffffff', '#64748b', 0.018);
    shape('M.18-.16 C.12-.24 .18-.36 .28-.34 C.36-.32 .40-.24 .48-.26 C.66-.30 .88-.22 .98-.08 C.82-.05 .68-.07 .56-.01 C.38 .05 .24-.06 .18-.16 Z', '#ffffff', '#64748b', 0.018);
    shape('M.11-.13 L.19-.19 L.18-.11 Z', '#f59e0b', null);
  } else if (kind === 'heart') {
    shape('M0 0 C-.08-.34 -.38-.66 -.18-.90 C-.02-1.08 .22-.94 .26-.74 C.42-.92 .72-.94 .80-.70 C.90-.42 .44-.14 0 0 Z', '#e11d48', '#881337', 0.022);
    shape('M.05-.08 C-.02-.34 -.26-.60 -.11-.79 C.01-.93 .20-.82 .24-.64 C.38-.79 .61-.81 .68-.62 C.76-.39 .39-.17 .05-.08 Z', '#fb7185', null);
  } else if (kind === 'leaf') {
    shape('M0 0 C.06-.38 .32-.78 .84-.92 C.82-.42 .48-.10 0 0 Z', '#22c55e', '#14532d', 0.02);
    shape('M0 0 Q.38-.46 .78-.86', null, '#15803d', 0.02);
  } else if (kind === 'sakura') {
    shape('M.48-.52 C.30-.62 .26-.84 .40-.92 L.46-.84 L.52-.92 C.64-.84 .62-.62 .48-.52 Z', '#f9a8d4', '#be185d', 0.016);
    shape('M.48-.52 C.60-.68 .82-.70 .88-.56 L.80-.50 L.88-.44 C.80-.32 .58-.36 .48-.52 Z', '#fbcfe8', '#be185d', 0.016);
    shape('M.48-.52 C.62-.38 .64-.16 .50-.10 L.46-.18 L.40-.10 C.28-.18 .32-.38 .48-.52 Z', '#f9a8d4', '#be185d', 0.016);
    shape('M.48-.52 C.34-.38 .14-.36 .08-.50 L.16-.54 L.08-.60 C.16-.72 .36-.66 .48-.52 Z', '#fbcfe8', '#be185d', 0.016);
    shape('M.44-.52 A.05 .05 0 1 1 .52-.52 A.05 .05 0 1 1 .44-.52 Z', '#fde047', '#ca8a04', 0.014);
  } else if (kind === 'crown') {
    shape('M.12-.18 L.74-.18 L.82-.66 L.58-.44 L.43-.78 L.28-.44 L.04-.66 Z', '#fbbf24', '#92400e', 0.022);
    shape('M.12-.18 L.74-.18 L.71-.08 L.15-.08 Z', '#d97706', '#78350f', 0.018);
  } else if (kind === 'music_note') {
    shape('M.02-.04 C-.02-.14 .08-.26 .22-.24 C.34-.22 .38-.10 .28-.02 C.18 .06 .06 .04 .02-.04 Z', '#fbbf24', '#92400e', 0.02);
    shape('M.31-.12 L.48-.88', null, '#fbbf24', 0.055);
    shape('M.48-.88 C.68-.82 .84-.66 .78-.44 C.74-.58 .62-.68 .46-.70 Z', '#f59e0b', '#92400e', 0.018);
  } else if (kind === 'cross_light') {
    shape('M.10-.54 L.64-.54 M.37-.84 L.37-.24 M.19-.72 L.55-.36 M.19-.36 L.55-.72', null, 'rgba(253,224,71,0.45)', 0.035);
    shape('M0 0 L.52-.92 L.62-.86 L.10 .06 Z', '#fbbf24', '#92400e', 0.02);
    shape('M.14-.68 L.68-.38 L.62-.28 L.08-.58 Z', '#fde047', '#92400e', 0.02);
  } else if (kind === 'feather_gold') {
    shape('M.04-.06 C.18-.46 .24-.86 .56-1.16 C.70-1.32 .86-1.40 1.00-1.42 C1.06-.98 .82-.52 .42-.26 Z', '#fde047', '#b45309', 0.018);
    shape('M0 0 Q.42-.52 .94-1.36', null, '#fef9c3', 0.03);
  } else if (kind === 'candy_cane') {
    shape('M0 0 L.08-.20 L.20-.08 Z', '#fbbf24', '#92400e', 0.016);
    shape('M.11-.11 L.66-.78 C.82-.98 .60-1.22 .40-1.04 C.30-.95 .26-.84 .32-.78', null, '#fffdf9', 0.13);
    shape('M.36-.44 C.20-.56 .18-.38 .34-.38 Z M.40-.44 C.58-.34 .56-.54 .40-.46 Z', '#16a34a', '#14532d', 0.016);
  } else if (kind === 'us_flag_shield') {
    shape('M.10-.14 C.08-.44 .14-.78 .28-.92 L.82-.92 C.84-.56 .68-.22 .10-.14 Z', '#ffffff', '#d4af37', 0.032);
    shape('M.24-.18 L.38-.66 L.48-.66 L.32-.16 Z M.46-.22 L.58-.66 L.68-.66 L.54-.26 Z', '#dc2626', null);
    shape('M.22-.64 L.81-.64 L.82-.92 L.28-.92 Z', '#1e3a8a', '#d4af37', 0.022);
  } else if (kind === 'purple_heart_medal') {
    shape('M.38-.78 L.82-.78 L.76-1.04 L.44-1.04 Z', '#581c87', '#d4af37', 0.02);
    shape('M.12-.12 C.04-.40 -.14-.64 .04-.80 C.18-.92 .36-.80 .40-.64 C.54-.80 .78-.82 .86-.62 C.94-.38 .52-.16 .12-.12 Z', '#facc15', '#854d0e', 0.024);
    shape('M.18-.18 C.11-.40 -.03-.58 .10-.71 C.21-.81 .35-.71 .39-.58 C.50-.71 .69-.72 .75-.56 C.82-.37 .49-.21 .18-.18 Z', '#6b21a8', '#3b0764', 0.016);
  } else if (kind === 'bald_eagle_crest') {
    shape('M.14-.20 C.02-.52 .10-.88 .42-1.06 C.40-.76 .34-.48 .24-.22 Z', '#f59e0b', '#78350f', 0.02);
    shape('M.22-.14 C.54-.04 .90-.12 1.06-.44 C.76-.42 .48-.36 .24-.22 Z', '#fbbf24', '#78350f', 0.02);
    shape('M.30-.42 C.28-.62 .46-.78 .66-.72 C.68-.56 .54-.40 .30-.42 Z', '#ffffff', '#475569', 0.018);
    shape('M.64-.68 C.78-.68 .86-.56 .74-.48 L.60-.54 Z', '#facc15', '#92400e', 0.016);
  } else if (kind === 'veteran_poppy') {
    shape('M0 0 Q.18-.18 .42-.52', null, '#15803d', 0.042);
    shape('M.48-.58 C.22-.68 .18-.98 .44-1.04 C.64-1.08 .72-.82 .48-.58 Z M.48-.58 C.66-.82 .96-.76 .98-.50 C1.00-.28 .72-.32 .48-.58 Z M.48-.58 C.70-.36 .66-.08 .40-.12 C.20-.16 .26-.42 .48-.58 Z M.48-.58 C.26-.42 .02-.48 .06-.72 C.10-.92 .34-.78 .48-.58 Z', '#dc2626', '#450a0a', 0.018);
    shape('M.38-.58 A.11 .11 0 1 1 .60-.58 A.11 .11 0 1 1 .38-.58 Z', '#111827', '#fde047', 0.024);
  } else if (kind === 'military_dog_tag') {
    shape('M0 0 L.08-.10 M.12-.15 L.18-.22 M.22-.27 L.28-.34', null, '#cbd5e1', 0.042);
    shape('M.22-.26 L.66-.70 C.76-.80 .92-.64 .82-.54 L.38-.10 C.28 0 .12-.16 .22-.26 Z', '#e2e8f0', '#475569', 0.022);
    shape('M.38-.36 L.64-.62 M.44-.30 L.70-.56', null, '#64748b', 0.022);
  } else if (kind === 'maple_leaf') {
    shape('M0 0 Q.14-.14 .28-.28', null, '#6b3a28', 0.028);
    shape('M.26-.26 L.08-.46 L.22-.50 L.14-.72 L.34-.64 L.46-.96 L.58-.64 L.78-.72 L.70-.50 L.86-.46 L.66-.26 L.74-.14 L.48-.20 L.34-.10 Z', '#b85a3a', '#7c3822', 0.018);
    shape('M.28-.28 L.46-.78 M.36-.36 L.22-.58 M.42-.38 L.66-.58 M.32-.32 L.56-.36', null, '#f3e7d8', 0.014);
  } else if (kind === 'wheat_stalk') {
    shape('M0 0 Q.36-.36 .88-.92', null, '#9c6635', 0.024);
    for (const [a, b, c, d] of [
      ['.24-.26', '.14-.42', '.30-.40', '.22-.22'],
      ['.30-.22', '.46-.14', '.46-.30', '.28-.24'],
      ['.42-.44', '.30-.62', '.48-.58', '.40-.40'],
      ['.48-.40', '.66-.32', '.64-.48', '.46-.42'],
      ['.60-.62', '.48-.80', '.66-.76', '.58-.58'],
      ['.66-.58', '.84-.50', '.82-.66', '.64-.60'],
    ]) {
      shape(`M${a} Q${b} ${c} ${d} Z`, '#dfb67e', '#8c5a2b', 0.014);
    }
    shape('M.76-.78 Q.70-.96 .88-1.02 Q.92-.82 .74-.74 Z', '#e8c997', '#8c5a2b', 0.014);
  } else if (kind === 'acorn') {
    shape('M.64-.78 Q.76-.92 .88-.98', null, '#5e3c28', 0.026);
    shape('M.12-.14 C-.04-.32 .04-.62 .30-.66 L.62-.34 C.58-.08 .28 0 .12-.14 Z', '#d29b65', '#7c4e28', 0.018);
    shape('M0-.02 L.14-.16', null, '#7c4e28', 0.022);
    shape('M.26-.68 C.44-.84 .72-.82 .80-.62 C.88-.42 .68-.22 .58-.30 L.26-.68 Z', '#6b4732', '#472c1d', 0.018);
  } else if (kind === 'minimal_pumpkin') {
    shape('M.46-.76 Q.54-.94 .66-.98', null, '#7c8363', 0.032);
    shape('M.12-.36 C.02-.64 .28-.80 .50-.72 C.72-.80 .98-.64 .88-.36 C.82-.08 .62 0 .50-.06 C.38 0 .18-.08 .12-.36 Z', '#c96d44', '#7a3b22', 0.018);
    shape('M.32-.38 C.28-.64 .40-.76 .50-.74 C.60-.76 .72-.64 .68-.38 C.64-.12 .56-.04 .50-.06 C.44-.04 .36-.12 .32-.38 Z', '#d8835b', '#7a3b22', 0.014);
  } else if (kind === 'warm_mug') {
    shape('M.68-.52 C.92-.52 .94-.22 .68-.22', null, '#6b5344', 0.032);
    shape('M.16-.58 L.70-.58 L.66-.10 C.65-.02 .58 .02 .43 .02 C.28 .02 .21-.02 .20-.10 Z', '#f3ece1', '#6b5344', 0.018);
    shape('M.18-.58 A.25 .07 0 1 0 .68-.58 A.25 .07 0 1 0 .18-.58 Z', '#6b4732', '#6b5344', 0.014);
    shape('M.32-.74 Q.24-.88 .34-.98 M.50-.72 Q.42-.86 .52-.98', null, 'rgba(255,252,246,0.85)', 0.018);
  } else if (kind === 'olive_branch') {
    shape('M0 0 Q.38-.36 .88-.88', null, '#5a6b54', 0.022);
    for (const ld of [
      'M.22-.24 C.08-.34 .06-.52 .20-.54 C.30-.48 .30-.32 .22-.24 Z',
      'M.28-.26 C.38-.40 .56-.42 .58-.28 C.52-.18 .36-.18 .28-.26 Z',
      'M.44-.46 C.30-.56 .28-.74 .42-.76 C.52-.70 .52-.54 .44-.46 Z',
      'M.50-.48 C.60-.62 .78-.64 .80-.50 C.74-.40 .58-.40 .50-.48 Z',
      'M.70-.72 C.66-.90 .82-1.02 .92-.92 C.90-.76 .78-.70 .70-.72 Z',
    ]) {
      shape(ld, '#8a9a86', '#4f5e4a', 0.014);
    }
  } else {
    shape('M.05-.07 C.2-.48 .23-.87 .54-1.15 C.66-1.32 .82-1.4 .97-1.44 C1.04-1.02 .81-.55 .43-.3 Z', '#eee8d9', '#7e7264', 0.018);
    shape('M.08-.1 Q.43-.54 .91-1.36', null, '#a78d61', 0.027);
    shape('M0 0 L.04-.19 L.17-.13 Z', '#c99c47', '#71572f', 0.012);
    shape('M0 0 L.11-.16', null, '#30291f', 0.012);
  }
  ctx.restore();
}

function createHelperCanvas(baseCanvas, W, H) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(W, H);
  }
  if (baseCanvas && typeof baseCanvas.constructor === 'function') {
    try {
      return new baseCanvas.constructor(W, H);
    } catch (_) {}
  }
  return null;
}

function drawFbWhipBlurSticker(ctx, W, H, p, elapsedSec) {
  const s = W / 1080;
  const fontFam = p.font_family || 'Anton';
  const fs = Math.max(28, Math.round((Number(p.fontsize) || 104) * s));
  const posX = (Number.isFinite(Number(p.pos_x)) ? Number(p.pos_x) : 0.5) * W;
  const posY = (Number.isFinite(Number(p.pos_y)) ? Number(p.pos_y) : 0.72) * H;
  const letterSp = (Number.isFinite(Number(p.letter_spacing)) ? Number(p.letter_spacing) : 1.4) * s;
  const lineStep = fs * 1.06;

  const defaultSegs = [
    { lines: ['Ánh nắng', 'bình minh'], dur: 1.45 },
    { lines: ['luôn'], dur: 1.05 },
    { lines: ['dẫn lối'], dur: 1.25 },
    { lines: ['cuối cùng'], dur: 1.25 },
    { lines: ['mọi điều'], dur: 1.15 },
    { lines: ['sẽ tốt đẹp'], dur: 1.45 },
    { lines: ['và ngày mới'], dur: 1.15 },
    { lines: ['luôn tràn đầy', 'hy vọng'], dur: 1.65 },
  ];
  const segs = Array.isArray(p.preview_segments) && p.preview_segments.length
    ? p.preview_segments
    : defaultSegs;

  const totalDur = segs.reduce((a, b) => a + (b.dur || 1.3), 0);
  let t = ((elapsedSec % totalDur) + totalDur) % totalDur;
  let seg = segs[0];
  for (const item of segs) {
    const d = item.dur || 1.3;
    if (t < d) { seg = item; break; }
    t -= d;
  }
  const segDur = seg.dur || 1.3;
  const inDur = 0.20;
  const outDur = 0.17;

  let blurAmt = 0;
  let scaleX = 1;
  let scaleY = 1;
  let alpha = 1;

  if (t < inDur) {
    const u = Math.max(0, Math.min(1, t / inDur));
    blurAmt = Math.pow(1 - u, 1.75);
    // Fast horizontal stretch snap-in with slight settle overshoot
    const settle = u > 0.75 ? -0.045 * Math.sin(((u - 0.75) / 0.25) * Math.PI) : 0;
    scaleX = 1 + 1.55 * blurAmt + settle;
    scaleY = 1 - 0.06 * blurAmt;
    alpha = Math.min(1, u * 3.8);
  } else if (t > segDur - outDur) {
    const v = Math.max(0, Math.min(1, (t - (segDur - outDur)) / outDur));
    blurAmt = Math.pow(v, 1.35);
    scaleX = 1 + 1.95 * blurAmt;
    scaleY = 1 - 0.08 * blurAmt;
    alpha = Math.max(0, 1 - Math.pow(v, 1.55));
  }

  const gradCols = String(p.text_gradient_colors || '#F21844,#A21130,#260811').split(',').map((c) => c.trim()).filter(Boolean);
  const cLeft = gradCols[0] || '#F21844';
  const cMid = gradCols[1] || '#A21130';
  const cRight = gradCols[2] || '#260811';
  const outlineCol = p.color_outline || '#FFFFFF';
  const lines = Array.isArray(seg.lines) ? seg.lines : [String(seg.text || 'Ánh nắng bình minh')];

  ctx.save();
  ctx.font = `900 ${fs}px "${fontFam}", "Anton", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${letterSp}px`;

  const totalH = (lines.length - 1) * lineStep;
  const startY = posY - totalH / 2;

  const drawSinglePass = (lineText, cx, cy, passAlpha, drawShadowGlow) => {
    const tw = Math.max(fs * 0.8, ctx.measureText(lineText).width);
    const x0 = cx - tw / 2;
    const x1 = cx + tw / 2;

    ctx.save();
    ctx.globalAlpha = passAlpha;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    if (drawShadowGlow) {
      // 1) Crisp drop shadow under sticker
      ctx.save();
      ctx.shadowColor = 'rgba(18, 4, 10, 0.58)';
      ctx.shadowBlur = 10 * s;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 5 * s;
      ctx.lineWidth = fs * 0.255;
      ctx.strokeStyle = outlineCol;
      ctx.strokeText(lineText, cx, cy);
      ctx.restore();

      // 2) Soft white outer aura halo
      ctx.save();
      ctx.shadowColor = 'rgba(255, 255, 255, 0.62)';
      ctx.shadowBlur = 24 * s;
      ctx.lineWidth = fs * 0.245;
      ctx.strokeStyle = outlineCol;
      ctx.strokeText(lineText, cx, cy);
      ctx.restore();
    }

    // 3) Thick solid pure-white sticker outline
    ctx.lineWidth = fs * 0.245;
    ctx.strokeStyle = outlineCol;
    ctx.strokeText(lineText, cx, cy);

    // 4) Horizontal Left->Right Red-to-Deep-Burgundy gradient fill
    const grad = ctx.createLinearGradient(x0, cy, x1, cy);
    grad.addColorStop(0, cLeft);
    grad.addColorStop(0.46, cMid);
    grad.addColorStop(1, cRight);
    ctx.fillStyle = grad;
    ctx.fillText(lineText, cx, cy);
    ctx.restore();
  };

  lines.forEach((lineText, li) => {
    const cy = startY + li * lineStep;
    ctx.save();
    ctx.translate(posX, cy);
    ctx.scale(scaleX, scaleY);

    if (blurAmt < 0.018) {
      drawSinglePass(lineText, 0, 0, alpha, true);
    } else {
      // 17-sample directional horizontal shutter motion-blur streak
      const samples = 17;
      const half = (samples - 1) / 2;
      const spread = 105 * s * blurAmt;
      let wSum = 0;
      const weights = [];
      for (let i = 0; i < samples; i++) {
        const d = (i - half) / half;
        const w = Math.exp(-0.5 * (d / 0.58) * (d / 0.58));
        weights.push(w);
        wSum += w;
      }
      // Subtle wide white streak glow behind blur
      ctx.save();
      ctx.globalAlpha = alpha * 0.36 * blurAmt;
      ctx.shadowColor = 'rgba(255,255,255,0.85)';
      ctx.shadowBlur = 28 * s;
      ctx.lineJoin = 'round';
      ctx.lineWidth = fs * 0.26;
      ctx.strokeStyle = outlineCol;
      ctx.strokeText(lineText, 0, 0);
      ctx.restore();

      for (let i = 0; i < samples; i++) {
        const d = (i - half) / half;
        const dx = d * spread;
        const passAlpha = alpha * (weights[i] / wSum) * 1.85;
        drawSinglePass(lineText, dx, 0, Math.min(1, passAlpha), false);
      }
    }
    ctx.restore();
  });
  ctx.restore();
}

function drawFbCloudFeatherWipe(ctx, W, H, p, elapsedSec) {
  const s = W / 1080;
  const fontFam = p.font_family || 'Alfa Slab One';
  const fs = Math.max(24, Math.round((Number(p.fontsize) || 68) * s));
  const posX = (Number.isFinite(Number(p.pos_x)) ? Number(p.pos_x) : 0.5) * W;
  const posY = (Number.isFinite(Number(p.pos_y)) ? Number(p.pos_y) : 0.65) * H;
  const letterSp = (Number.isFinite(Number(p.letter_spacing)) ? Number(p.letter_spacing) : 2.0) * s;
  const lineStep = fs * 1.18;
  const mainCol = p.color_text || '#0B2142';
  const softCol = p.color_high || '#5E7EA3';
  const cloudCol = p.color_shadow || '#FFFFFF';

  const defaultSegs = [
    { mode: 'wipe', lines: ['CUỘC ĐỜI BIẾT RÕ', 'BẠN LÀ NGƯỜI TỐT'], dur: 3.1 },
    { mode: 'wipe', lines: ['MỘT TRÁI TIM', 'ĐẦY LÒNG NHÂN HẬU'], dur: 3.1 },
    { mode: 'word_build', lines: ['HÀNH TRÌNH MỚI', 'MANG NHIỀU NIỀM VUI', 'THẬT RỰC RỠ'], dur: 3.6 },
    { mode: 'word_build', lines: ['HÃY LAN TỎA', 'YÊU THƯƠNG NHÉ'], dur: 2.9 },
  ];
  const segs = Array.isArray(p.preview_segments) && p.preview_segments.length
    ? p.preview_segments
    : defaultSegs;

  const totalDur = segs.reduce((a, b) => a + (b.dur || 3.0), 0);
  let t = ((elapsedSec % totalDur) + totalDur) % totalDur;
  let seg = segs[0];
  for (const item of segs) {
    const d = item.dur || 3.0;
    if (t < d) { seg = item; break; }
    t -= d;
  }
  const segDur = seg.dur || 3.0;
  const mode = seg.mode || 'wipe';
  const lines = (Array.isArray(seg.lines) ? seg.lines : [String(seg.text || 'CUỘC ĐỜI BIẾT RÕ')]).map((l) => l.toUpperCase());

  const off = createHelperCanvas(ctx.canvas, W, H);
  const octx = off ? off.getContext('2d') : ctx;
  if (off) octx.clearRect(0, 0, W, H);

  octx.save();
  octx.font = `900 ${fs}px "${fontFam}", "Alfa Slab One", serif`;
  octx.textBaseline = 'middle';
  octx.textAlign = 'center';
  if ('letterSpacing' in octx) octx.letterSpacing = `${letterSp}px`;

  const totalH = (lines.length - 1) * lineStep;
  const startY = posY - totalH / 2;

  // Measure lines and bounding box
  let minX = W;
  let maxX = 0;
  const lineInfos = lines.map((lineText, li) => {
    const w = octx.measureText(lineText).width;
    const cy = startY + li * lineStep;
    minX = Math.min(minX, posX - w / 2);
    maxX = Math.max(maxX, posX + w / 2);
    return { text: lineText, w, cy, words: lineText.split(/\s+/).filter(Boolean) };
  });

  const drawCloudEllipse = (cx, cy, rw, alphaMul) => {
    if (alphaMul <= 0.005) return;
    octx.save();
    octx.translate(cx, cy);
    const rx = Math.max(rw * 0.72 + 75 * s, fs * 2.1);
    const ry = fs * 1.45;
    octx.scale(1, ry / rx);
    const g = octx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    g.addColorStop(0, hexWithAlpha(cloudCol, 0.90 * alphaMul));
    g.addColorStop(0.36, hexWithAlpha(cloudCol, 0.66 * alphaMul));
    g.addColorStop(0.66, hexWithAlpha(cloudCol, 0.24 * alphaMul));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = g;
    octx.beginPath();
    octx.arc(0, 0, rx, 0, Math.PI * 2);
    octx.fill();
    octx.restore();
  };

  if (mode === 'wipe') {
    // 1) Soft radial white cloud halo behind every line
    for (const li of lineInfos) {
      drawCloudEllipse(posX, li.cy, li.w, 1.0);
    }
    // 2) Dual-layer pure white glow around glyph strokes (zero hard outline!)
    for (const li of lineInfos) {
      octx.save();
      octx.shadowColor = hexWithAlpha(cloudCol, 0.96);
      octx.shadowBlur = 44 * s;
      octx.fillStyle = mainCol;
      octx.fillText(li.text, posX, li.cy);
      octx.shadowBlur = 18 * s;
      octx.fillText(li.text, posX, li.cy);
      octx.restore();

      // 3) Crisp deep navy-blue fill on top
      octx.fillStyle = mainCol;
      octx.fillText(li.text, posX, li.cy);
    }
    octx.restore();

    // 4) True horizontal soft-feather alpha wipe-in & wipe-out mask
    if (off) {
      const wipeInDur = 0.68;
      const wipeOutDur = 0.65;
      const feather = 230 * s;
      const padL = Math.max(0, minX - 110 * s);
      const padR = Math.min(W, maxX + 110 * s);

      if (t < wipeInDur) {
        const u = Math.max(0, Math.min(1, t / wipeInDur));
        const ease = 1 - Math.pow(1 - u, 2.2);
        const front = padL - feather * 0.2 + ease * (padR - padL + feather * 1.4);
        octx.save();
        octx.globalCompositeOperation = 'destination-in';
        const mg = octx.createLinearGradient(front - feather, 0, front, 0);
        mg.addColorStop(0, 'rgba(0,0,0,1)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        octx.fillStyle = mg;
        octx.fillRect(0, 0, W, H);
        octx.restore();
      } else if (t > segDur - wipeOutDur) {
        const v = Math.max(0, Math.min(1, (t - (segDur - wipeOutDur)) / wipeOutDur));
        const ease = Math.pow(v, 1.35);
        const front = padL - feather * 0.2 + ease * (padR - padL + feather * 1.4);
        octx.save();
        octx.globalCompositeOperation = 'destination-in';
        const mg = octx.createLinearGradient(front - feather, 0, front, 0);
        mg.addColorStop(0, 'rgba(0,0,0,0)');
        mg.addColorStop(1, 'rgba(0,0,0,1)');
        octx.fillStyle = mg;
        octx.fillRect(0, 0, W, H);
        octx.restore();
      }
      ctx.drawImage(off, 0, 0);
    }
  } else {
    // Word-by-word soft misty accumulation (matching ÉL -> ÉL QUIERE -> QUE AYUDES)
    const allWords = [];
    for (const li of lineInfos) {
      let curX = posX - li.w / 2;
      li.words.forEach((word, wi) => {
        const piece = wi < li.words.length - 1 ? `${word} ` : word;
        const ww = octx.measureText(word).width;
        const pw = octx.measureText(piece).width;
        allWords.push({ word, cx: curX + ww / 2, x: curX, w: ww, cy: li.cy });
        curX += pw;
      });
    }
    const fadeOutDur = 0.42;
    const globalOut = t > segDur - fadeOutDur
      ? Math.max(0, 1 - (t - (segDur - fadeOutDur)) / fadeOutDur)
      : 1;
    const stepT = Math.min(0.36, (segDur - fadeOutDur - 0.55) / Math.max(1, allWords.length));

    // Draw cloud behind revealed words
    allWords.forEach((wObj, idx) => {
      const wt = t - idx * stepT;
      if (wt <= 0) return;
      const rev = Math.min(1, wt / 0.28);
      drawCloudEllipse(wObj.cx, wObj.cy, wObj.w + 30 * s, rev * globalOut);
    });

    // Draw each revealed word transitioning from soft misty blue -> deep navy
    octx.textAlign = 'left';
    allWords.forEach((wObj, idx) => {
      const wt = t - idx * stepT;
      if (wt <= 0) return;
      const rev = Math.min(1, wt / 0.28);
      const ease = 1 - Math.pow(1 - rev, 2.2);
      octx.save();
      octx.globalAlpha = ease * globalOut;
      octx.shadowColor = hexWithAlpha(cloudCol, 0.96);
      octx.shadowBlur = 36 * s;
      // Blend misty appearance on entry
      octx.fillStyle = rev < 0.75 ? softCol : mainCol;
      octx.fillText(wObj.word, wObj.x, wObj.cy);
      if (rev > 0.35) {
        octx.globalAlpha = ((rev - 0.35) / 0.65) * globalOut;
        octx.shadowBlur = 16 * s;
        octx.fillStyle = mainCol;
        octx.fillText(wObj.word, wObj.x, wObj.cy);
      }
      octx.restore();
    });
    octx.restore();
    if (off) ctx.drawImage(off, 0, 0);
  }
}

export function drawVnSubtitleFrame(ctx, W, H, p, elapsedSec) {
  ctx.clearRect(0, 0, W, H);
  const s = W / 1080;
  const anim = String(p.anim_in_type || 'pop');
  if (anim === 'fb_whip_blur_sticker') {
    drawFbWhipBlurSticker(ctx, W, H, p, elapsedSec);
    return;
  }
  if (anim === 'fb_cloud_feather_wipe') {
    drawFbCloudFeatherWipe(ctx, W, H, p, elapsedSec);
    return;
  }
  const isStatic = anim === 'none';
  const isMulti4 = Boolean(p.scrolling_mode) || Boolean(p.fullpage_typewriter) || anim.startsWith('rolling_');
  const isTypewriter = anim === 'typewriter' || anim === 'zoom_typewriter' || Boolean(p.fullpage_typewriter);
  const isWave = anim === 'char_wave' || anim === 'letter_jump' || anim === 'char_bounce' || anim === 'char_pop_elastic';
  const isSingleSeg = p.max_words_per_segment === 1;

  let canonicalRows;
  let loopT;
  let progress;
  if (isSingleSeg) {
    canonicalRows = [['BÌNH AN']];
    loopT = isStatic ? 1.55 : (elapsedSec % 3.0);
    progress = loopT / 3.0;
  } else if (isMulti4) {
    canonicalRows = FOUR_LINES;
    loopT = isStatic ? 3.2 : (elapsedSec % 6.0);
    progress = loopT / 6.0;
  } else if (isStatic && elapsedSec <= 2.0) {
    canonicalRows = TWO_LINES;
    loopT = 1.55;
    progress = loopT / 3.5;
  } else {
    const fullT = elapsedSec % 6.0;
    if (fullT < 2.5) {
      canonicalRows = ONE_LINE;
      loopT = isStatic ? 1.35 : fullT;
      progress = loopT / 2.5;
    } else {
      canonicalRows = TWO_LINES;
      loopT = isStatic ? 1.9 : (fullT - 2.5);
      progress = loopT / 3.5;
    }
  }

  const fontFam = p.font_family || 'Montserrat';
  const weight = p.bold === false ? 500 : (Number(p.font_weight) || 800);
  const italicStr = p.italic ? 'italic ' : '';
  const baseFs = Math.max(22, Math.round((Number(p.fontsize) || 90) * s));
  const posX = (Number.isFinite(Number(p.pos_x)) ? Number(p.pos_x) : 0.5) * W;
  const posY = (Number.isFinite(Number(p.pos_y)) ? Number(p.pos_y) : 0.7) * H;

  if (p.global_mask_enabled && Number(p.global_mask_opacity) > 0) {
    ctx.save();
    ctx.fillStyle = hexWithAlpha(p.global_mask_color || '#05070B', Math.min(0.58, Number(p.global_mask_opacity)));
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  if (p.ambient_lighting_enabled || anim === 'holy_glow' || anim === 'kinetic_glow_stack') {
    ctx.save();
    const gCol = p.color_high || '#FFD400';
    const rGrad = ctx.createRadialGradient(posX, posY, 10, posX, posY, 220 * s * 1.8);
    rGrad.addColorStop(0, hexWithAlpha(gCol, 0.28));
    rGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  let entScale = 1;
  let entDx = 0;
  let entDy = 0;
  let entAlpha = 1;
  let entBlur = 0;
  let entRot = 0;
  let entScaleX = 1;
  let entScaleY = 1;

  const isAeMagnetic = anim === 'ae_magnetic_karaoke';
  const isAeGoldSweep = anim === 'ae_gold_sweep';
  const isAe3dExtrude = anim === 'ae_3d_extrude';
  const isAeSaberGlow = anim === 'ae_saber_glow';
  const isAeWhipSlam = anim === 'ae_whip_slam';
  const isAeJellyCascade = anim === 'ae_jelly_cascade';
  const isAeHolyRays = anim === 'ae_holy_rays';
  const isAeBrushReveal = anim === 'ae_brush_reveal';
  const isAeSplitCurtain = anim === 'ae_split_curtain';
  const isAeSwingDrop = anim === 'ae_swing_drop';
  const isAePrismWave = anim === 'ae_prism_wave';
  const isAeParticleSparkle = anim === 'ae_particle_sparkle';

  if (!isStatic) {
    if (anim === 'pop' || anim === 'spring_pop' || anim === 'kinetic_glow_stack' || isAeMagnetic || isAeHolyRays || isAeParticleSparkle) {
      if (loopT < 0.15) {
        const u = loopT / 0.15;
        entScale = 0.76 + 0.32 * u;
        entAlpha = Math.min(1, u * 1.5);
      } else if (loopT < 0.26) {
        entScale = 1.08 - 0.08 * ((loopT - 0.15) / 0.11);
      }
    } else if (isAeWhipSlam) {
      if (loopT < 0.18) {
        const u = 1 - Math.pow(1 - loopT / 0.18, 3);
        entDx = -(1 - u) * 240 * s;
        entScaleX = 1.24 - 0.24 * u;
        entScaleY = 0.84 + 0.16 * u;
        entAlpha = Math.min(1, u * 2.2);
      } else if (loopT < 0.34) {
        const osc = Math.sin(((loopT - 0.18) / 0.16) * Math.PI) * (1 - (loopT - 0.18) / 0.16);
        entScaleX = 1 - 0.10 * osc;
        entScaleY = 1 + 0.12 * osc;
      }
    } else if (isAeSwingDrop) {
      if (loopT < 0.55) {
        const u = loopT / 0.55;
        entRot = Math.sin(u * Math.PI * 2.5) * Math.exp(-u * 4.0) * 0.24;
        entDy = -(1 - Math.min(1, u * 2.5)) * 42 * s;
        entAlpha = Math.min(1, u * 3.0);
      }
    } else if (isAe3dExtrude || isAeGoldSweep || isAeSaberGlow || isAeBrushReveal || isAePrismWave) {
      if (loopT < 0.24) {
        const u = 1 - Math.pow(1 - loopT / 0.24, 3);
        entDy = (1 - u) * 28 * s;
        entScale = 0.90 + 0.10 * u;
        entAlpha = u;
      }
    } else if (isAeSplitCurtain) {
      if (loopT < 0.20) {
        entAlpha = Math.min(1, loopT / 0.12);
      }
    } else if (anim === 'slide_up') {
      if (loopT < 0.28) {
        const u = 1 - Math.pow(1 - loopT / 0.28, 3);
        entDy = (1 - u) * 64 * s;
        entAlpha = u;
      }
    } else if (anim === 'slide_down') {
      if (loopT < 0.28) {
        const u = 1 - Math.pow(1 - loopT / 0.28, 3);
        entDy = -(1 - u) * 64 * s;
        entAlpha = u;
      }
    } else if (anim === 'slide_left') {
      if (loopT < 0.28) {
        const u = 1 - Math.pow(1 - loopT / 0.28, 3);
        entDx = (1 - u) * 92 * s;
        entAlpha = u;
      }
    } else if (anim === 'slide_right') {
      if (loopT < 0.28) {
        const u = 1 - Math.pow(1 - loopT / 0.28, 3);
        entDx = -(1 - u) * 92 * s;
        entAlpha = u;
      }
    } else if (anim === 'fade' || anim === 'holy_glow' || anim === 'rolling_quill_karaoke') {
      if (loopT < 0.3) entAlpha = loopT / 0.3;
    } else if (anim === 'blur_sharp' || anim === 'feather_wipe' || anim === 'speech_feather_wipe') {
      if (loopT < 0.32) {
        const u = loopT / 0.32;
        entAlpha = 0.18 + 0.82 * u;
        entBlur = (1 - u) * 10;
      }
    } else if (anim === 'char_center_spread') {
      if (loopT < 0.34) {
        const u = 1 - Math.pow(1 - loopT / 0.34, 3);
        entScale = 0.86 + 0.14 * u;
        entAlpha = u;
      }
    } else if (anim === 'pulse' || anim === 'word_pop_random_pulse') {
      entScale = 1 + 0.055 * Math.sin(elapsedSec * Math.PI * 2.5);
    } else if (anim === 'floating') {
      entDy = Math.sin(elapsedSec * Math.PI * 1.6) * 12 * s;
    }
  }

  ctx.save();
  ctx.globalAlpha = entAlpha;
  if (entBlur > 0.25) ctx.filter = `blur(${entBlur.toFixed(1)}px)`;
  ctx.textBaseline = 'middle';
  const baseLsPx = (Number(p.letter_spacing) || 0) * s;
  const spreadOffset = (!isStatic && anim === 'char_center_spread' && loopT < 0.35)
    ? (-4 * s * (1 - loopT / 0.35))
    : 0;
  const letterSpacingPx = baseLsPx + spreadOffset;
  if ('letterSpacing' in ctx || typeof ctx.letterSpacing === 'string') {
    ctx.letterSpacing = `${letterSpacingPx.toFixed(2)}px`;
  }
  const lhScale = Math.max(0.55, Math.min(2.4, Number(p._lh_scale) || 1));

  const hasStroke = Boolean(p.use_stroke) && Number(p.border_width) > 0;
  const strokeW = hasStroke ? Math.max(1.2, Number(p.border_width) * 2 * s) : 0;
  const expandStrokeW = p.stroke_expand_enabled ? Math.max(4, ((Number(p.border_width) || 6) + 10) * s) : 0;
  const effectiveStrokeW = Math.max(strokeW, expandStrokeW);
  const padX = p.use_box ? Math.max(10 * s, (Number(p.box_padding_x) || 24) * s) : 0;
  const padY = p.use_box ? Math.max(6 * s, (Number(p.box_padding_y) || 14) * s) : 0;
  const mixed = String(p.mixed_layout || '');
  const wrapPct = Math.min(90, Math.max(36, Number(p.wrap_width_percent) || 86));
  const maxAllowedLineW = Math.max(100 * s, Math.min(W * (wrapPct / 100), W - 28 * s) - padX * 2 - effectiveStrokeW * 0.8);
  const highlightScaleEnabled = Boolean(p.highlight_scale_enabled);
  const highlightScaleFactor = highlightScaleEnabled
    ? Math.max(0.5, Math.min(3.0, (Number(p.highlight_scale) || 125) / 100))
    : 1.0;
  const pushApartEnabled = highlightScaleEnabled && p.highlight_push_apart !== false && highlightScaleFactor > 1.001;
  const pushApartExtraPad = pushApartEnabled
    ? Math.max(4, (p.use_stroke !== false ? (Number(p.border_width) || 3) * 0.9 : 2)) * (highlightScaleFactor - 1.0) * s
    : 0;
  const isWordBounceAnim = anim === 'char_drop_bounce' || anim === 'char_float_up' || anim === 'char_squash_bounce';
  const isMetronome = anim === 'metronome';
  const isLineFocus = anim === 'line_focus';
  const isFlash = anim === 'flash_highlight';
  const isBullet = anim === 'bullet_reveal';
  const isThreeFocus = anim === 'three_word_focus_stack';
  const maxAnimScale = Math.max(1, entScale, (anim === 'pop' || anim === 'spring_pop' || anim === 'kinetic_glow_stack') ? 1.08 : 1);

  const computeLineH = (fsVal) => {
    const rawLs = Number(p.line_spacing);
    const requestedLineH = (Number.isFinite(rawLs) && rawLs > 0 && rawLs <= 4)
      ? fsVal * rawLs
      : fsVal + Math.max(22, Number.isFinite(rawLs) ? rawLs : 28) * s;
    const tm = ctx.measureText('Ánh nắng bình minh luôn nâng đỡ bạn');
    const measuredH = (tm.actualBoundingBoxAscent && tm.actualBoundingBoxDescent)
      ? (tm.actualBoundingBoxAscent + tm.actualBoundingBoxDescent) * 1.04
      : 0;
    const zoomVertReserve = highlightScaleEnabled && highlightScaleFactor > 1 ? (1 + (highlightScaleFactor - 1) * 0.6) : 1;
    const minRatio = (TALL_FONT_MIN_RATIO[fontFam] || 1.48) * zoomVertReserve;
    const strokeExtra = effectiveStrokeW > 0 ? effectiveStrokeW * 1.05 * zoomVertReserve : 0;
    const boxExtra = p.use_box ? Math.max(16 * s, padY * 1.1) : 0;
    const waveExtra = (isWave || isWordBounceAnim) ? 20 * s : 0;
    const baseLineH = Math.max(fsVal * minRatio, measuredH * zoomVertReserve, requestedLineH) + strokeExtra + boxExtra + waveExtra;
    const sepAirGap = (p.use_box && p.box_adaptive_width && p.box_connected !== true)
      ? (fsVal * 1.18 + strokeW * 0.5 + padY * 0.55 + Math.max(10 * s, Math.round(fsVal * 0.22)))
      : 0;
    return Math.round(Math.max(baseLineH, sepAirGap) * lhScale);
  };

  let fs = isMulti4 ? Math.round(baseFs * 0.74) : baseFs;
  let wordRows = canonicalRows;
  let lineH = computeLineH(fs);
  const keepSingleLine = canonicalRows.length === 1 && wrapPct >= 70;
  const wordZoomReserve = Math.max(1, highlightScaleFactor, (anim.includes('word_pop') || anim === 'pulse') ? 1.14 : 1);

  for (let pass = 0; pass < 6; pass++) {
    ctx.font = `${italicStr}${weight} ${fs}px "${fontFam}", "Segoe UI", sans-serif`;
    wordRows = keepSingleLine ? canonicalRows : wrapSampleWords(ctx, canonicalRows, maxAllowedLineW, Boolean(p.uppercase));
    lineH = computeLineH(fs);
    const stairSpan = mixed === 'stairs' ? (wordRows.length - 1) * 38 * s : 0;
    const maxRowW = Math.max(...wordRows.map((rw) => {
      const str = p.uppercase ? rw.join(' ').toUpperCase() : rw.join(' ');
      const baseW = ctx.measureText(str).width;
      const maxWordW = Math.max(...rw.map((w) => ctx.measureText(p.uppercase ? w.toUpperCase() : w).width));
      return baseW + maxWordW * (wordZoomReserve - 1) + pushApartExtraPad * 2;
    }));
    const sideAllowance = p.use_box ? padX * 2 + effectiveStrokeW * 0.8 : effectiveStrokeW * 1.2 + 16 * s;
    const neededW = (maxRowW + sideAllowance + stairSpan) * maxAnimScale;
    const neededH = ((wordRows.length - 1) * lineH + fs * 1.48 + effectiveStrokeW + padY * 2) * maxAnimScale;

    if (maxRowW <= maxAllowedLineW * 1.01 && neededW <= W - 28 * s && neededH <= H - 32 * s) break;
    const shrink = Math.min(
      maxRowW > maxAllowedLineW ? maxAllowedLineW / maxRowW : 1,
      neededW > W - 28 * s ? (W - 28 * s) / neededW : 1,
      neededH > H - 32 * s ? (H - 32 * s) / neededH : 1,
    ) * 0.96;
    const nextFs = Math.max(18, Math.floor(fs * shrink));
    if (nextFs >= fs) break;
    fs = nextFs;
  }
  ctx.font = `${italicStr}${weight} ${fs}px "${fontFam}", "Segoe UI", sans-serif`;

  const totalWords = wordRows.reduce((acc, r) => acc + r.length, 0);
  const activeWordIdx = isStatic ? Math.min(totalWords - 1, 3) : Math.min(totalWords - 1, Math.floor(progress * totalWords));
  const totalBlockH = wordRows.length * lineH;

  let metricWordIdx = 0;
  const rowMetrics = wordRows.map((rw, ri) => {
    const wordsUpper = p.uppercase ? rw.map((x) => x.toUpperCase()) : rw;
    const str = wordsUpper.join(' ');
    let rowActualW = 0;
    wordsUpper.forEach((word, wi) => {
      const wIdx = metricWordIdx++;
      const piece = wi < wordsUpper.length - 1 ? `${word} ` : word;
      const wordOnlyW = ctx.measureText(word).width;
      const pieceW = ctx.measureText(piece).width;
      const isActiveWord = wIdx === activeWordIdx && !isStatic;
      const wScale = isActiveWord ? Math.max((anim.includes('word_pop') || anim === 'pulse') ? 1.14 : 1, highlightScaleFactor) : 1;
      const extraW = (wScale > 1.001 ? wordOnlyW * (wScale - 1) : 0) + (isActiveWord && pushApartEnabled ? pushApartExtraPad * 2 : 0);
      rowActualW += pieceW + extraW;
    });
    const stairX = mixed === 'stairs' ? (ri - (wordRows.length - 1) / 2) * 38 * s : 0;
    const y = (ri - (wordRows.length - 1) / 2) * lineH;
    return { words: wordsUpper, str, w: rowActualW, xCenter: stairX, y };
  });

  // Clamp center X and Y so rendered text + stroke + box ALWAYS stays inside the 9:16 stage
  const sidePad = (p.use_box ? padX + effectiveStrokeW * 0.35 : effectiveStrokeW * 0.6 + 8 * s) + (p.dynamic_box ? 12 * s : 0);
  const relMinX = Math.min(...rowMetrics.map((m) => m.xCenter - m.w / 2 - sidePad));
  const relMaxX = Math.max(...rowMetrics.map((m) => m.xCenter + m.w / 2 + sidePad));
  const scaleGuard = Math.max(1, entScale);
  const minCX = 14 * s - relMinX * scaleGuard;
  const maxCX = W - 14 * s - relMaxX * scaleGuard;
  const safeCenterX = minCX <= maxCX ? Math.max(minCX, Math.min(maxCX, posX + entDx)) : W / 2;

  const halfBlockH = ((wordRows.length - 1) * lineH + fs * 1.44 + effectiveStrokeW + padY * 2) * 0.5 * scaleGuard;
  const minCY = halfBlockH + 16 * s;
  const maxCY = H - halfBlockH - 16 * s;
  const safeCenterY = minCY <= maxCY ? Math.max(minCY, Math.min(maxCY, posY + entDy)) : H / 2;

  ctx.translate(safeCenterX, safeCenterY);
  if (entRot !== 0) ctx.rotate(entRot);
  ctx.scale(entScale * entScaleX, entScale * entScaleY);

  // AE Holy Ray Halo Burst (12 rotating warm golden god-rays behind subtitle block)
  if (isAeHolyRays && !isStatic) {
    ctx.save();
    const rayR = Math.max(220 * s, (relMaxX - relMinX) * 0.65);
    const rotBase = elapsedSec * 0.45;
    const pulse = 0.72 + 0.28 * Math.sin(elapsedSec * 4.5);
    for (let k = 0; k < 12; k++) {
      const ang = rotBase + (k * Math.PI * 2) / 12;
      ctx.save();
      ctx.rotate(ang);
      const rg = ctx.createLinearGradient(0, 0, rayR, 0);
      rg.addColorStop(0, hexWithAlpha(p.color_high || '#FFE066', 0.34 * pulse));
      rg.addColorStop(0.65, hexWithAlpha('#FFB703', 0.14 * pulse));
      rg.addColorStop(1, 'rgba(255,215,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rayR, -22 * s);
      ctx.lineTo(rayR, 22 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // AE Split Curtain Center Light-Blade Reveal
  if (isAeSplitCurtain && !isStatic && loopT < 0.48) {
    const u = 1 - Math.pow(1 - Math.min(1, loopT / 0.48), 3);
    const halfW = ((relMaxX - relMinX) * 0.56 + 32 * s) * u;
    const bladeH = totalBlockH + 80 * s;
    ctx.save();
    const lg = ctx.createLinearGradient(-12 * s, 0, 12 * s, 0);
    lg.addColorStop(0, 'rgba(255,244,180,0)');
    lg.addColorStop(0.5, hexWithAlpha('#FFF3B0', (1 - u) * 0.95));
    lg.addColorStop(1, 'rgba(255,244,180,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-halfW - 10 * s, -bladeH / 2, 20 * s, bladeH);
    ctx.fillRect(halfW - 10 * s, -bladeH / 2, 20 * s, bladeH);
    ctx.restore();
    ctx.beginPath();
    ctx.rect(-halfW, -bladeH / 2, halfW * 2, bladeH);
    ctx.clip();
  }

  // Directional Wipe Clip if anim === 'box_wipe' (applies smoothly to both boxed and unboxed subtitles!)
  const wipeActive = Boolean(p.box_wipe_enabled) || anim === 'box_wipe';
  let boxWipeCursorX = null;
  let boxWipeCursorY = null;
  if (wipeActive && !isStatic && loopT < 0.55) {
    const clipLeft = relMinX - 24 * s;
    const clipW = (relMaxX - relMinX) + 48 * s;
    const wp = Math.min(1, Math.max(0.08, loopT / 0.55));
    boxWipeCursorX = clipLeft + clipW * wp;
    const wipeRow = rowMetrics[Math.min(rowMetrics.length - 1, Math.floor(wp * rowMetrics.length))];
    boxWipeCursorY = (wipeRow ? wipeRow.y : 0) + fs * 0.25;
    ctx.beginPath();
    ctx.rect(clipLeft, -totalBlockH / 2 - 30 * s, clipW * wp, totalBlockH + 60 * s);
    ctx.clip();
  }

  // Pass 1: Connected Silhouette / Non-Overlapping Subtitle Box / Brush Substrate
  if (p.use_box) {
    const rad = (Number(p.box_radius) ?? 12) * s;
    const brush = String(p.box_brush_style || 'rect');
    const cutoutCfg = CUTOUT_BACKING_STYLES[brush];
    const supportsConnected = brush === 'rect' || (cutoutCfg && !cutoutCfg.tornEdge);
    const isConnectedRect = p.box_adaptive_width && supportsConnected && p.box_connected === true && !wipeActive && rowMetrics.length > 1;
    const isPerLineBrush = p.box_adaptive_width !== false && brush !== 'rect';

    let drewConnected = false;
    if (isConnectedRect) {
      const slabH = Math.min(fs * 1.24 + strokeW * 0.7 + padY * 1.15, lineH - Math.max(2 * s, 1));
      const slabs = rowMetrics.map((rm) => {
        const bw = rm.w + padX * 2 + strokeW * 0.6;
        return {
          left: rm.xCenter - bw / 2,
          right: rm.xCenter + bw / 2,
          top: rm.y - slabH / 2,
          bottom: rm.y + slabH / 2,
        };
      });
      drewConnected = drawConnectedAdaptiveBox(ctx, slabs, rad, p, s);
    }

    if (!drewConnected) {
      if (isPerLineBrush || p.box_adaptive_width) {
        // Enforce a clean visible gap between per-line adaptive strips (S-073/S-074/S-075, etc.)
        const airGap = Math.max(10 * s, Math.round(fs * 0.22)) * lhScale;
        const bh = Math.min(fs * 1.18 + strokeW * 0.5 + padY * 0.55, Math.max(8 * s, lineH - airGap));
        rowMetrics.forEach((rm, ri) => {
          const bw = rm.w + padX * 2 + strokeW * 0.6;
          drawBrushSubstrate(ctx, rm.xCenter - bw / 2, rm.y - bh / 2, bw, bh, rad, p, ri, s);
        });
      } else {
        // Unified single-pass capsule/card wrapping all rows cleanly with ZERO internal seam!
        const maxW = Math.max(...rowMetrics.map((m) => m.w));
        const bw = maxW + padX * 2 + strokeW * 0.6;
        const bh = (rowMetrics.length - 1) * lineH + fs * 1.32 + strokeW * 0.6 + padY * 1.15;
        drawBrushSubstrate(ctx, -bw / 2, -bh / 2, bw, bh, rad, p, 0, s);
      }
    }
  }

  // Pass 2: 3D Extrude / Multi-layer Stroke / Character Stroke / Word Fill & Wave Motion
  let globalW = 0;
  let activeCursorX = null;
  let activeCursorY = null;
  let activeRowIdx = 0;
  {
    let cnt = 0;
    for (let ri = 0; ri < rowMetrics.length; ri++) {
      cnt += rowMetrics[ri].words.length;
      if (activeWordIdx < cnt) {
        activeRowIdx = ri;
        break;
      }
    }
  }

  rowMetrics.forEach((rm, ri) => {
    let curX = rm.xCenter - rm.w / 2;
    const isRowFocused = !isLineFocus || ri === activeRowIdx || isStatic;
    const rowScale = isRowFocused ? 1 : 0.88;
    const rowAlpha = isRowFocused ? 1 : 0.54;

    ctx.save();
    ctx.globalAlpha *= rowAlpha;
    if (rowScale !== 1) {
      ctx.translate(rm.xCenter, rm.y);
      ctx.scale(rowScale, rowScale);
      ctx.translate(-rm.xCenter, -rm.y);
    }

    if (p.extrude_3d_enabled || isAe3dExtrude) {
      const extCol = p.extrude_3d_color || (isAe3dExtrude ? '#B45309' : (p.color_outline || '#9A3412'));
      const layers = isAe3dExtrude ? 6 : 4;
      ctx.save();
      ctx.textAlign = 'center';
      for (let d = layers; d >= 1; d--) {
        ctx.fillStyle = isAe3dExtrude ? (d % 2 === 0 ? extCol : '#D97706') : extCol;
        ctx.fillText(rm.str, rm.xCenter + d * 1.7 * s, rm.y + d * 2.1 * s);
      }
      ctx.restore();
    }

    // AE Whip Slam directional speed-blur ghost trails
    if (isAeWhipSlam && !isStatic && loopT < 0.22) {
      const trailFade = 1 - loopT / 0.22;
      ctx.save();
      ctx.textAlign = 'center';
      for (let g = 3; g >= 1; g--) {
        ctx.globalAlpha = 0.22 * trailFade * (4 - g) * 0.35;
        ctx.fillStyle = p.color_high || '#FFE066';
        ctx.fillText(rm.str, rm.xCenter - g * 24 * s * trailFade, rm.y);
      }
      ctx.restore();
    }

    if (p.stroke_expand_enabled) {
      const expCols = String(p.stroke_expand_colors || p.stroke_expand_color || '#00E5FF').split(',');
      ctx.save();
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, ((Number(p.border_width) || 6) + 10) * s);
      ctx.strokeStyle = expCols[0].trim() || '#00E5FF';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12 * s;
      ctx.strokeText(rm.str, rm.xCenter, rm.y);
      ctx.restore();
    }

    const strokeCol = p.color_outline || '#000000';

    rm.words.forEach((word, wi) => {
      const wIdx = globalW++;
      if ((isTypewriter || isBullet) && !isStatic && wIdx > activeWordIdx) return;

      const piece = wi < rm.words.length - 1 ? `${word} ` : word;
      const wordOnlyW = ctx.measureText(word).width;
      const pieceW = ctx.measureText(piece).width;
      const isCurrent = wIdx === activeWordIdx;
      const isPast = wIdx <= activeWordIdx;

      const staggerT = Math.max(0, Math.min(1, (loopT - wIdx * 0.055) / 0.24));
      let bounceDy = 0;
      let wordAlpha = 1;
      let squashX = 1;
      let squashY = 1;
      if (!isStatic) {
        if (anim === 'char_drop_bounce' || isAeJellyCascade) {
          bounceDy = staggerT < 1 ? (-Math.abs(Math.sin(staggerT * Math.PI * 1.5)) * (1 - staggerT) * (isAeJellyCascade ? 26 : 14) * s) : 0;
          wordAlpha = Math.min(1, staggerT * 2);
          if (isAeJellyCascade && staggerT < 1) {
            const jOsc = Math.sin(staggerT * Math.PI * 2.2) * (1 - staggerT);
            squashX = 1 + 0.18 * jOsc;
            squashY = 1 - 0.14 * jOsc;
          }
        } else if (anim === 'char_float_up') {
          bounceDy = (1 - staggerT) * 12 * s;
          wordAlpha = staggerT;
        } else if (anim === 'char_squash_bounce' && staggerT < 1) {
          const osc = Math.sin(staggerT * Math.PI * 2) * (1 - staggerT);
          squashX = 1 + 0.14 * osc;
          squashY = 1 - 0.10 * osc;
        } else if (isThreeFocus && !isPast) {
          wordAlpha = 0.28;
        }
      }

      const waveDy = (!isStatic && (isWave || isAePrismWave))
        ? Math.sin(elapsedSec * 5.6 - wIdx * 0.85) * (isAePrismWave ? 11 : 9) * s
        : 0;
      const drawY = rm.y + waveDy + bounceDy;

      const popWord = ((anim.includes('word_pop') || anim === 'pulse' || isMetronome || isThreeFocus || isAeMagnetic) && isCurrent && !isStatic) ? (isAeMagnetic ? 1.24 : 1.12) : 1;
      const wordScale = (isCurrent && !isStatic) ? Math.max(popWord, highlightScaleFactor) : 1;
      const extraWordW = wordScale > 1.001 ? wordOnlyW * (wordScale - 1) : 0;
      const pushPad = (isCurrent && !isStatic && (pushApartEnabled || isAeMagnetic)) ? Math.max(pushApartExtraPad, isAeMagnetic ? 12 * s : 0) : 0;
      const wordSlotX = curX + pushPad;

      // AE Brush Reveal warm highlighter brushstroke behind read words
      if (isAeBrushReveal && isPast) {
        ctx.save();
        const bProg = isCurrent && !isStatic ? Math.min(1, ((progress * totalWords) % 1) * 1.45) : 1;
        const bx = wordSlotX - 6 * s;
        const bw = (wordOnlyW * wordScale + 12 * s) * bProg;
        const bh = fs * 0.44;
        const by = drawY + fs * 0.08;
        const bgGrad = ctx.createLinearGradient(bx, by, bx + Math.max(8, bw), by);
        bgGrad.addColorStop(0, hexWithAlpha(p.color_high_bg || '#C81E1E', 0.82));
        bgGrad.addColorStop(1, hexWithAlpha('#F59E0B', 0.72));
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8 * s);
        ctx.fill();
        ctx.restore();
      }

      if (p.dynamic_box && isCurrent) {
        ctx.save();
        ctx.fillStyle = hexWithAlpha(p.color_high_bg || p.color_high || '#7C3AED', 0.92);
        const dpx = 12 * s, dpy = 8 * s;
        ctx.beginPath();
        ctx.roundRect(wordSlotX - dpx, drawY - fs * 0.54 - dpy * 0.3, wordOnlyW * wordScale + dpx * 2, fs + dpy * 0.8, 10 * s);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha *= wordAlpha;
      if (wordScale !== 1 || squashX !== 1 || squashY !== 1) {
        ctx.translate(wordSlotX + (wordOnlyW * wordScale) / 2, drawY);
        ctx.scale(wordScale * squashX, wordScale * squashY);
        ctx.translate(-(wordSlotX + wordOnlyW / 2), -drawY);
      }

      if (isAeSaberGlow && !isStatic) {
        const sPulse = 0.75 + 0.25 * Math.sin(elapsedSec * 5.0 - wIdx * 0.6);
        ctx.shadowColor = isCurrent ? (p.color_high || '#FFF3B0') : '#F59E0B';
        ctx.shadowBlur = (isCurrent ? 28 : 16) * s * sPulse;
      } else if (isFlash && isCurrent && !isStatic) {
        ctx.shadowColor = p.color_high || '#FFFF00';
        ctx.shadowBlur = 16 * s;
      } else if (Number(p.shadow_blur) > 0 && !p.use_box) {
        ctx.shadowColor = hexWithAlpha(p.color_shadow || '#000000', 0.65);
        ctx.shadowBlur = Number(p.shadow_blur) * s;
      }

      ctx.textAlign = 'left';
      if (hasStroke) {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = strokeCol;
        ctx.strokeText(word, wordSlotX, drawY);
      }

      if (isAeGoldSweep && !isStatic) {
        const sweepCycle = (elapsedSec * 0.75) % 1.4;
        const gx0 = wordSlotX - wordOnlyW * 0.4 + sweepCycle * wordOnlyW * 1.4;
        const sheen = ctx.createLinearGradient(gx0 - fs * 0.6, drawY - fs * 0.5, gx0 + fs * 0.6, drawY + fs * 0.5);
        const baseFill = (isCurrent && p.color_high) ? p.color_high : (p.color_text || '#FFD700');
        sheen.addColorStop(0, baseFill);
        sheen.addColorStop(0.45, '#FFFBEB');
        sheen.addColorStop(0.55, '#FFFFFF');
        sheen.addColorStop(1, baseFill);
        ctx.fillStyle = sheen;
      } else if (anim === 'rolling_rainbow_karaoke' && isPast) {
        ctx.fillStyle = RAINBOW_COLS[wIdx % RAINBOW_COLS.length];
      } else if (p.gradient_text_enabled && p.gradient_colors) {
        ctx.fillStyle = makeFillGradientOrColor(ctx, wordSlotX, drawY - fs / 2, wordOnlyW, fs, p.gradient_colors, 'linear_v', 1);
      } else if (isCurrent && (p.karaoke_highlight !== false || p.color_high)) {
        ctx.fillStyle = p.color_high || p.color_text || '#FFD400';
      } else if (anim.startsWith('rolling_') && isPast) {
        ctx.fillStyle = p.color_high || '#FFD400';
      } else {
        ctx.fillStyle = p.color_text || '#FFFFFF';
      }

      if (isAePrismWave && !isStatic) {
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.fillStyle = '#FDE047';
        ctx.fillText(word, wordSlotX - 2.8 * s, drawY - 1.2 * s);
        ctx.fillStyle = '#FB7185';
        ctx.fillText(word, wordSlotX + 2.8 * s, drawY + 1.2 * s);
        ctx.restore();
      } else if (anim.includes('glitch') || String(p.name || '').includes('故障')) {
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = '#00FFFF';
        ctx.fillText(word, wordSlotX - 2.5 * s, drawY);
        ctx.fillStyle = '#FF0055';
        ctx.fillText(word, wordSlotX + 2.5 * s, drawY);
        ctx.restore();
      }

      ctx.fillText(word, wordSlotX, drawY);

      if ((isAeParticleSparkle || isAeMagnetic) && isCurrent && !isStatic) {
        ctx.save();
        ctx.shadowBlur = 0;
        const spCount = isAeParticleSparkle ? 7 : 4;
        for (let k = 0; k < spCount; k++) {
          const ph = (elapsedSec * 2.4 + k * 0.91 + wIdx * 0.5) % 1;
          const sx = wordSlotX + ((k * 0.37 + 0.13) % 1) * wordOnlyW;
          const sy = drawY - fs * 0.45 - ph * 28 * s + Math.sin(k * 2.1) * 10 * s;
          const sr = (1 - ph) * (isAeParticleSparkle ? 6.5 : 5.0) * s;
          if (sr > 0.8) {
            ctx.globalAlpha = (1 - ph) * 0.92;
            ctx.fillStyle = k % 2 === 0 ? '#FFFBEB' : '#FACC15';
            ctx.beginPath();
            ctx.moveTo(sx, sy - sr * 1.6);
            ctx.lineTo(sx + sr * 0.45, sy - sr * 0.45);
            ctx.lineTo(sx + sr * 1.6, sy);
            ctx.lineTo(sx + sr * 0.45, sy + sr * 0.45);
            ctx.lineTo(sx, sy + sr * 1.6);
            ctx.lineTo(sx - sr * 0.45, sy + sr * 0.45);
            ctx.lineTo(sx - sr * 1.6, sy);
            ctx.lineTo(sx - sr * 0.45, sy - sr * 0.45);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      if ((p.use_underline || anim === 'underline_sweep') && isPast) {
        ctx.fillStyle = p.color_high || '#FFD400';
        ctx.fillRect(wordSlotX, drawY + fs * 0.52, wordOnlyW, Math.max(2, 5 * s));
      }

      ctx.restore();
      if (isCurrent) {
        activeCursorX = wordSlotX + wordOnlyW * wordScale + 4 * s;
        activeCursorY = drawY + fs * 0.34;
      }
      curX += pieceW + extraWordW + pushPad * 2;
    });
    ctx.restore();
  });

  ctx.restore();

  if (p.subtitle_cursor_enabled || (p.fullpage_typewriter_cursor && p.fullpage_typewriter_cursor_kind)) {
    const rawCurX = boxWipeCursorX !== null ? boxWipeCursorX : activeCursorX;
    const rawCurY = boxWipeCursorY !== null ? boxWipeCursorY : activeCursorY;
    if (rawCurX !== null && rawCurY !== null) {
      const tipScale = Number(p.fullpage_typewriter_cursor_scale) || 1.15;
      const tipSize = Math.max(16 * s, fs * tipScale);
      const tipAngle = Number(p.fullpage_typewriter_cursor_angle) || 0;
      const tipKind = String(p.fullpage_typewriter_cursor_kind || 'quill');
      const cx = Math.max(18 * s, Math.min(W - 22 * s, safeCenterX + rawCurX * entScale));
      const cy = Math.max(28 * s, Math.min(H - 18 * s, safeCenterY + rawCurY * entScale));
      ctx.save();
      ctx.globalAlpha = entAlpha;
      drawSpeechWritingTip(ctx, tipKind, cx, cy, tipSize, tipAngle);
      ctx.restore();
    }
  }
}

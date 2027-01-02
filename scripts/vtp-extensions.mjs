// vtp-effects/lib/geometry.mjs
var pi = Math.PI;
var { sin, cos, abs, min, max, exp, sqrt } = Math;
var sat = (u) => min(1, max(0, u));
var smooth = (u) => 0.5 - 0.5 * cos(pi * sat(u));
var mix = (a, b, u) => a + (b - a) * u;
var clean = (s) => String(s ?? "").normalize("NFC").trim().replace(/\s+/gu, " ");
var JAN_STANDARD_PARAMS = Object.freeze([
  "font",
  "bold",
  "italic",
  "fs",
  "wrap_w",
  "dx",
  "dy",
  "lh",
  "ls",
  "tc",
  "hc",
  "stroke",
  "box",
  "text"
]);
function setup({ ctx: c, width: w, height: h, params: p = {}, time: t, state, cues: all, locale, kit }, fg, em) {
  const i = state.cueIndex, cur = state.cue, dt = t - cur.start, len = max(1e-3, cur.end - cur.start), q = sat(dt / len);
  const style = kit?.resolveStyle ? kit.resolveStyle(p, { font: "Be Vietnam Pro", weight: 700, tc: fg, hc: em, boxOn: false, bo: 55, br: 18, bc: "#0B1020", wrapW: 86 }, { width: w, locale, text: cur.text }) : null;
  const a = style?.textColor || p.tc || fg, b = style?.highlightColor || p.hc || em;
  const km = style ? style.isKm : locale === "km", ff = style ? style.fontFamily : p.font || (km ? "Kantumruy Pro" : "Be Vietnam Pro");
  const fw = style ? style.fontWeight : p.bold === false || p.bold === 0 || p.bold === "0" ? 400 : p.bold === true || p.bold === 1 || p.bold === "1" ? 800 : 700;
  const fs = style ? style.fontStyle : p.italic ? "italic" : "normal";
  const rawFs = Number(p.fs ?? p.font_size ?? p.fontSize);
  const hasExplicitFs = Number.isFinite(rawFs) && rawFs > 0;
  const hasFsOverride = true;
  const fsFactor = hasExplicitFs ? 1.06 * min(240, max(16, Math.round(rawFs))) / 100 : 1.06;
  const scaleFs = (sz) => max(16, Math.round(sz * fsFactor));
  const wrapMaxW = style ? style.maxWidth : Math.round(w * 0.86);
  const lhMul = style ? style.lineHeight / max(1, style.fontSize) / (km ? 1.54 : 1.28) : 1;
  const ls = km ? 0 : style?.letterSpacing || 0;
  const hasStrokeOverride = p?.stroke_on !== void 0 || p?.sc !== void 0 || p?.sw !== void 0;
  const strokeOn = p?.stroke_on !== void 0 ? Boolean(p.stroke_on) : hasStrokeOverride ? style ? style.strokeOn !== false : true : true;
  const strokeCol = p?.sc && style?.strokeColor ? style.strokeColor : "#761837";
  const swMul = p?.sw !== void 0 ? max(0.25, Number(p.sw) / 6) : 1;
  c.translate(w / 2, h * 0.552);
  const sc = min(1, h / 1040);
  c.scale(sc, sc);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.textBaseline = "alphabetic";
  c.textAlign = "center";
  if (style?.boxOn) {
    c.save();
    c.globalAlpha *= sat((style.boxOpacity ?? 55) / 100);
    box4(-490, -240, 980, 480, Number.isFinite(style.boxRadius) ? style.boxRadius : 18, style.boxColor || "#0B1020");
    c.restore();
  }
  function fontStr(s) {
    return fs + " " + fw + " " + s + 'px "' + ff + '", sans-serif';
  }
  function font(s) {
    c.font = fontStr(s);
    if ("letterSpacing" in c) c.letterSpacing = ls ? `${ls}px` : "0px";
  }
  function width(str, s) {
    font(s);
    return c.measureText(str).width;
  }
  function fit(str, s, limit) {
    return min(s, Math.floor(s * limit / max(1, width(str, s))));
  }
  function effLimit(limit = 940) {
    return min(limit, wrapMaxW);
  }
  function wrapLines(raw, s, limit = 940) {
    const maxW = effLimit(limit);
    if (kit?.layoutLines) {
      const out5 = kit.layoutLines(c, String(raw ?? ""), { fontCss: fontStr(s), maxWidth: maxW, letterSpacing: ls });
      if (out5.length) return out5;
    }
    const paras = String(raw ?? "").normalize("NFC").split(/\r?\n/).map(clean).filter(Boolean);
    const out4 = [];
    for (const para of paras) {
      if (width(para, s) <= maxW) {
        out4.push(para);
        continue;
      }
      const words = para.split(" ");
      let curLine = "";
      for (const word of words) {
        const next = curLine ? curLine + " " + word : word;
        if (curLine && width(next, s) > maxW) {
          out4.push(curLine);
          curLine = word;
        } else curLine = next;
      }
      if (curLine) out4.push(curLine);
    }
    return out4.length ? out4 : [clean(raw)];
  }
  function text(str, x, y, s, col, limit = 940) {
    const k = hasFsOverride ? fit(str, scaleFs(s), effLimit(limit)) : fit(str, s, limit);
    font(k);
    const ty = y + (km ? 0.26 : 0.34) * k;
    if (hasStrokeOverride && strokeOn) {
      c.lineWidth = max(2, k * 0.08 * swMul);
      c.strokeStyle = strokeCol;
      c.strokeText(str, x, ty);
    }
    c.fillStyle = col;
    c.fillText(str, x, ty);
  }
  function g(x, y, fn, rot = 0, scale = 1, alpha = 1) {
    if (alpha <= 0 || scale <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(scale, scale);
    c.globalAlpha *= sat(alpha);
    fn();
    c.restore();
  }
  function clip(x, y, cw, ch, fn) {
    c.save();
    c.beginPath();
    c.rect(x, y, cw, ch);
    c.clip();
    fn();
    c.restore();
  }
  function box4(x, y, bw, bh, r, col) {
    c.beginPath();
    c.roundRect(x, y, bw, bh, r);
    c.fillStyle = col;
    c.fill();
  }
  function line(x, y, X, Y, col, l = 2) {
    c.strokeStyle = col;
    c.lineWidth = l;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function poly3(v, col) {
    c.fillStyle = col;
    c.beginPath();
    v.forEach(([px, py], j) => j ? c.lineTo(px, py) : c.moveTo(px, py));
    c.closePath();
    c.fill();
  }
  function grad4(x, y, X, Y, ...colors) {
    const v = c.createLinearGradient(x, y, X, Y);
    colors.forEach((f, j) => v.addColorStop(j / (colors.length - 1), f));
    return v;
  }
  function dot4(x, y, r, col) {
    c.beginPath();
    c.arc(x, y, r, 0, pi * 2);
    c.fillStyle = col;
    c.fill();
  }
  function lines(raw, s = 80, limit = 940) {
    if (hasFsOverride) return wrapLines(raw, scaleFs(s), limit);
    const st = String(raw || "").split(/\n/).map(clean).filter(Boolean);
    if (st.length === 2) return st;
    const toks = clean(raw).split(" ");
    if (toks.length < 2) return [clean(raw)];
    let n = 1, best = 1e8;
    for (let j = 1; j < toks.length; j++) {
      const d = abs(width(toks.slice(0, j).join(" "), 80) - width(toks.slice(j).join(" "), 80));
      if (d < best) {
        n = j;
        best = d;
      }
    }
    return [toks.slice(0, n).join(" "), toks.slice(n).join(" ")];
  }
  return {
    c,
    t,
    dt,
    len,
    q,
    i,
    all,
    cur,
    a,
    b,
    km,
    style,
    p,
    ls,
    strokeOn,
    strokeCol,
    swMul,
    hasFsOverride,
    fsFactor,
    scaleFs,
    lhMul,
    wrapMaxW,
    effLimit,
    wrapLines,
    lines,
    width,
    fit,
    font,
    text,
    g,
    clip,
    line,
    box: box4,
    grad: grad4,
    dot: dot4,
    poly: poly3
  };
}

// vtp-effects/jan-intentions.mjs
var meta = { id: "jan-intentions", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: true, sc: "#761837", sw: 6 } };
function draw(input) {
  if (!input.state.cue) return;
  const { c, i, cur, len, q, dt, all, a, b, hasFsOverride, scaleFs, lhMul, g, text, font, width, fit, lines, box: box4, line, poly: poly3, grad: grad4, dot: dot4 } = setup(input, "#fffbe6", "#ffe655");
  const question = input.params.question ?? "T\u1ED1i nay, con c\u1EA7u nguy\u1EC7n\ncho ai?";
  const p = question ? lines(question, 77, 820) : [], closing = i === all.length - 1, k = closing ? smooth(dt / 0.55) : 0;
  const pearl = "#fff0a7";
  const A = cur.text.trim(), gap = A === "\u2026", multi = A.includes("\n") || width(A, 84) > 850;
  const row = hasFsOverride ? lines(A, 99, 867) : multi ? lines(A) : [A];
  const sep = hasFsOverride ? scaleFs(99) * 1.32 * lhMul : 134;
  const mainHalfH = (row.length - 1) * sep / 2 + 88;
  const qStep = hasFsOverride ? max(108, scaleFs(77) * 1.38 * lhMul) : 108;
  const qPillH = hasFsOverride ? max(130, scaleFs(77) * 1.48) : 130;
  const qHalfH = p.length ? ((p.length - 1) * qStep + qPillH) / 2 : 0;
  const top = hasFsOverride ? mix(min(row.length > 1 ? -206 : -153, -(mainHalfH + 40)), 0, k) : mix(row.length > 1 ? -206 : -153, 0, k);
  const y = (hasFsOverride ? max(147, top + mainHalfH + qHalfH + 34) : 147) + 65 * k, alpha = 1 - k;
  function spark2(x, sy, r) {
    g(x, sy, () => {
      const f = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
      f.addColorStop(0, "#fffec7aa");
      f.addColorStop(1, "#ffd44200");
      dot4(0, 0, r * 2.2, f);
      poly3([[-r, 0], [-r * 0.2, -r * 0.17], [0, -r * 1.43], [r * 0.2, -r * 0.17], [r, 0], [r * 0.2, r * 0.17], [0, r * 1.43], [-r * 0.2, r * 0.17]], "#fffcca");
    });
  }
  if (p.length) {
    g(0, y, () => {
      const qfs = hasFsOverride ? scaleFs(77) : min(...p.map((s) => fit(s, 77, 820)));
      const ww = p.map((s) => max(328, width(s, qfs) + 98));
      const bar = (j, col, offset, ext) => box4(-ww[j] / 2 - ext, (j - (p.length - 1) / 2) * qStep - qPillH / 2 + offset - ext, ww[j] + ext * 2, qPillH + ext * 2, 32, col);
      for (const [col, d, e] of [["#003c3c", 9, 5], ["#ffd771", 0, 4], [grad4(0, -125, 0, 125, "#039c6c", "#04735b", "#015446"), 0, 0]]) p.forEach((_, j) => bar(j, col, d, e));
      p.forEach((s, j) => text(s, 0, (j - (p.length - 1) / 2) * qStep - 2, 77, a, 820));
    }, 0, 1, alpha);
  }
  const u = smooth(dt / min(0.34, len * 0.24)), v = closing ? smooth((dt - len + 0.43) / 0.43) : smooth((dt - len + 0.18) / 0.18);
  g(0, top + 32 * (1 - u) - 24 * v, () => {
    if (gap) {
      for (let n = -1; n <= 1; n++) g(n * 62, -12 * sin(q * 2 * pi - n), () => dot4(0, 0, 13, pearl), 0, 1, 0.7 + 0.25 * cos(q * 2 * pi - n));
      return;
    }
    let maxW = 0;
    row.forEach((s, j) => {
      const fs = hasFsOverride ? fit(s, scaleFs(j ? 117 : 99), 867) : fit(s, j ? 117 : 99, 867);
      const yy = (j - (row.length - 1) * 0.5) * sep;
      const w = width(s, fs);
      maxW = max(w, maxW);
      const words = s.split(" "), space = width(" ", fs), lens = words.map((val) => width(val, fs));
      let xx = -(lens.reduce((x, yv) => x + yv, 0) + (words.length - 1) * space) / 2;
      words.forEach((word, h) => {
        const z = sat((q * row.length - j) * words.length - h), em = sin(pi * z);
        const offset = xx + lens[h] / 2;
        g(offset, yy - 9 * em, () => {
          font(fs);
          c.strokeStyle = "#6c1533";
          c.lineWidth = 11;
          c.strokeText(word, 0, fs * 0.34 + 5);
          c.lineWidth = 6;
          c.strokeStyle = "#9a2232";
          c.strokeText(word, 0, fs * 0.34);
          c.fillStyle = z > 0 ? grad4(0, -fs * 0.5, 0, fs * 0.5, "#fffdf5", b, "#ffad38") : a;
          c.fillText(word, 0, fs * 0.34);
        }, 0, 1 + 0.042 * em);
        xx += space + lens[h];
      });
    });
    const track = min(maxW * 0.58, 444), pos = track * (2 * q - 1), base = (row.length - 1) * sep / 2 + 78;
    line(-track, base, track, base, "#ffecac77", 2);
    line(-track, base, pos, base, "#ffdc55", 4);
    spark2(pos, base, 13);
  }, 0, 1 + 0.06 * sin(pi * u), (0.38 + 0.62 * u) * (1 - v));
  if (!closing) {
    const n = all.length - 1;
    const dotsY = hasFsOverride ? max(323, y + qHalfH + 46) : 323;
    for (let j = 0; j < n; j++) g((j - (n - 1) * 0.5) * 46, dotsY, () => dot4(0, 0, j === i ? 9 : 6, j <= i ? pearl : "#fff8db8c"));
  }
}

// vtp-effects/jan-j07a.mjs
var meta2 = { id: "jan-j07a", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: false } };
function computeStackedYs(centerIdx, frac, items, gap) {
  const ysAt = (cIdx) => {
    const out4 = /* @__PURE__ */ new Map();
    if (!items.has(cIdx)) return out4;
    out4.set(cIdx, 0);
    const keys = [...items.keys()].sort((a, b) => a - b);
    for (let k = cIdx + 1; k <= keys[keys.length - 1]; k++) {
      if (items.has(k) && out4.has(k - 1)) {
        out4.set(k, out4.get(k - 1) + items.get(k - 1).h + items.get(k).h + gap);
      }
    }
    for (let k = cIdx - 1; k >= keys[0]; k--) {
      if (items.has(k) && out4.has(k + 1)) {
        out4.set(k, out4.get(k + 1) - items.get(k + 1).h - items.get(k).h - gap);
      }
    }
    return out4;
  };
  const y0 = ysAt(centerIdx);
  const y1 = frac > 0 && items.has(centerIdx + 1) ? ysAt(centerIdx + 1) : y0;
  const res = /* @__PURE__ */ new Map();
  for (const k of items.keys()) {
    res.set(k, mix(y0.get(k) ?? 0, y1.get(k) ?? 0, frac));
  }
  return res;
}
function draw2(input) {
  if (!input.state.cue) return;
  const { i, dt, len, all, a, b, hasFsOverride, scaleFs, lhMul, wrapLines, g, text, poly: poly3, grad: grad4 } = setup(input, "#fffbed", "#ffe563");
  const roll = smooth(dt / min(0.49, len * 0.39));
  const index = i ? i - 1 + roll : 0;
  const jMin = max(0, i - 2), jMax = min(i + 1, all.length - 1);
  const sz = scaleFs(68);
  const step = sz * 1.18 * lhMul;
  const items = /* @__PURE__ */ new Map();
  for (let j = jMin; j <= jMax; j++) {
    const s = clean(all[j].text);
    const rows = hasFsOverride ? wrapLines(s, sz, 842) : [s];
    const h = hasFsOverride ? max(78, rows.length * step / 2 + 26) : 78;
    items.set(j, { s, rows, h });
  }
  const cIdx = Math.floor(index), frac = index - cIdx;
  const ys = hasFsOverride ? computeStackedYs(cIdx, frac, items, 22) : null;
  for (let j = jMin; j <= jMax; j++) {
    const d = j - index, focus = max(0, 1 - abs(d));
    const { s, rows, h } = items.get(j);
    const yPos = hasFsOverride ? ys.get(j) ?? 178 * d : 178 * d;
    g(0, yPos, () => {
      const w = 460;
      for (const e of [0, 3]) {
        const x = w - e, y = h - e;
        poly3([[-x + 24, -y], [x - 24, -y], [x, -y + 24], [x, y - 24], [x - 24, y], [-x + 24, y], [-x, y - 24], [-x, -y + 24]], e ? grad4(0, -h, 0, h, "#166490", "#092756") : "#ffe1a1");
      }
      if (hasFsOverride) {
        rows.forEach((lineStr, k) => text(lineStr, 0, (k - (rows.length - 1) / 2) * step - 2, 68, focus > 0.5 ? b : a, 842));
      } else {
        text(s, 0, -2, 84, focus > 0.5 ? b : a, 842);
      }
    }, 0, 0.88 + 0.12 * focus, sat(2 - abs(d)) * (0.7 + 0.3 * focus));
  }
}

// vtp-effects/jan-j07b.mjs
var meta3 = { id: "jan-j07b", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: true, sc: "#761837", sw: 6 } };
function draw3(input) {
  if (!input.state.cue) return;
  const { strokeOn, strokeCol, swMul, c, i, dt, len, all, a, b, hasFsOverride, scaleFs, lhMul, wrapLines, g, clip, fit, font, box: box4, line, grad: grad4 } = setup(input, "#fffbed", "#ffe563");
  const roll = smooth(dt / min(0.49, len * 0.39));
  function outline(s, sz, col) {
    font(sz);
    if (strokeOn) {
      c.lineWidth = sz * 0.103 * swMul;
      c.strokeStyle = strokeCol;
      c.strokeText(s, 0, sz * 0.34 + 3);
    }
    c.fillStyle = col;
    c.fillText(s, 0, sz * 0.34);
  }
  const index = i ? i - 1 + roll : 0;
  const jMin = max(i - 2, 0), jMax = min(i + 1, all.length - 1);
  const items = /* @__PURE__ */ new Map();
  for (let j = jMin; j <= jMax; j++) {
    const s = clean(all[j].text), d = j - index, focus = 1 - sat(abs(d));
    const sz = hasFsOverride ? scaleFs(68 + 10 * focus) : fit(s, 73 + 13 * focus, 875);
    const rows = hasFsOverride ? wrapLines(s, sz, 875) : [s];
    const step = sz * 1.15 * lhMul;
    const halfH = max(55, rows.length * step / 2 + 12);
    items.set(j, { s, d, focus, sz, rows, step, halfH });
  }
  const curItem = items.get(i);
  const bannerHalfH = hasFsOverride && curItem ? max(77, curItem.halfH + 20) : 77;
  box4(-479, -bannerHalfH, 958, bannerHalfH * 2, 31, grad4(0, -bannerHalfH, 0, bannerHalfH, "#bd2a50", "#881133"));
  line(-391, bannerHalfH, 391, bannerHalfH, "#ffdc80", 4);
  const clipHalfH = max(226, bannerHalfH * 2.2);
  clip(-505, -clipHalfH, 1010, clipHalfH * 2, () => {
    const cIdx = Math.floor(index), frac = index - cIdx;
    const ysAt = (ci) => {
      const m = /* @__PURE__ */ new Map([[ci, 0]]);
      for (let k = ci + 1; k <= jMax; k++) if (items.has(k) && m.has(k - 1)) m.set(k, m.get(k - 1) + items.get(k - 1).halfH + items.get(k).halfH + 34);
      for (let k = ci - 1; k >= jMin; k--) if (items.has(k) && m.has(k + 1)) m.set(k, m.get(k + 1) - items.get(k + 1).halfH - items.get(k).halfH - 34);
      return m;
    };
    const y0 = hasFsOverride ? ysAt(cIdx) : null;
    const y1 = hasFsOverride && frac > 0 && items.has(cIdx + 1) ? ysAt(cIdx + 1) : y0;
    for (let j = jMin; j <= jMax; j++) {
      const { s, d, focus, sz, rows, step } = items.get(j);
      const y = hasFsOverride ? mix(y0.get(j) ?? 0, y1.get(j) ?? 0, frac) : 145 * d;
      if (hasFsOverride) {
        g(0, y, () => rows.forEach((ls, k) => g(0, (k - (rows.length - 1) / 2) * step, () => outline(ls, fit(ls, sz, 875), focus > 0.54 ? b : a))), 0, 1, sat(1.65 - abs(d)));
      } else {
        g(0, y, () => outline(s, sz, focus > 0.54 ? b : a), 0, 1, sat(1.65 - abs(d)));
      }
    }
  });
}

// vtp-effects/jan-j07c.mjs
var meta4 = { id: "jan-j07c", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: false } };
function draw4(input) {
  if (!input.state.cue) return;
  const { cur, dt, len, a, b, hasFsOverride, scaleFs, lhMul, lines, g, clip, text, box: box4, line, dot: dot4, grad: grad4 } = setup(input, "#fffbed", "#ffe563");
  const rows = lines(cur.text, 80, 833), enter = smooth(dt / min(0.31, len * 0.32));
  const step = hasFsOverride ? scaleFs(90) * 1.24 * lhMul : 111;
  const h = hasFsOverride ? max(153, rows.length * step / 2 + 54) : 153;
  const w = 456;
  g(0, 0, () => {
    for (const side of [-1, 1]) {
      g(side * (1 - enter) * 42, 0, () => {
        clip(side === 1 ? 0 : -w, -h, w, h * 2, () => {
          box4(-w, -h, 2 * w, 2 * h, 30, "#ffdd8d");
          box4(-w + 4, -h + 4, 2 * w - 8, 2 * h - 8, 26, grad4(-w, 0, w, 0, "#0c4983", "#4d255f", "#941542"));
        });
      });
    }
    dot4(0, -h, 45, "#ffda83");
    dot4(0, -h, 42, "#152f5b");
    line(0, -h - 23, 0, -h + 24, "#ffe493", 8);
    line(-16, -h - 9, 16, -h - 9, "#ffe493", 7);
    rows.forEach((s, k) => text(s, 0, 11 + (k - (rows.length - 1) / 2) * step, k ? 100 : 80, k ? b : a, 833));
  }, 0, 0.94 + 0.06 * enter, 0.28 + 0.72 * enter);
}

// vtp-effects/jan-j13a.mjs
var meta5 = { id: "jan-j13a", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: true, sc: "#761837", sw: 6 } };
function draw5(input) {
  if (!input.state.cue) return;
  const { strokeOn, strokeCol, swMul, c, cur, q, a, b, hasFsOverride, scaleFs, lhMul, wrapLines, g, fit, font, width, grad: grad4 } = setup(input, "#fffbed", "#ffe563");
  function outline(s2, sz, col) {
    font(sz);
    if (strokeOn) {
      c.lineWidth = sz * 0.103 * swMul;
      c.strokeStyle = strokeCol;
      c.strokeText(s2, 0, sz * 0.34 + 3);
    }
    c.fillStyle = col;
    c.fillText(s2, 0, sz * 0.34);
  }
  const s = clean(cur.text);
  if (hasFsOverride) {
    const size2 = scaleFs(88);
    const rows = wrapLines(s, size2, 904);
    const step = size2 * 1.25 * lhMul;
    const space2 = width(" ", size2);
    const lineWords = rows.map((r) => {
      const words2 = r.split(" ").filter(Boolean);
      const lens2 = words2.map((x2) => width(x2, size2));
      return { words: words2, lens: lens2, totalW: lens2.reduce((u, v) => u + v, 0) + space2 * Math.max(0, words2.length - 1) };
    });
    const total = lineWords.reduce((acc, lw) => acc + lw.words.length, 0) || 1;
    let gi = 0;
    lineWords.forEach((lw, rIdx) => {
      const yy = (rIdx - (lineWords.length - 1) / 2) * step;
      let x2 = -lw.totalW / 2;
      for (let j = 0; j < lw.words.length; j++) {
        const z = sat(q * total * 1.1 - gi), p = sin(pi * z);
        g(x2 + lw.lens[j] / 2, yy - 13 * p, () => outline(lw.words[j], size2, z ? grad4(0, -size2 * 0.44, 0, size2 * 0.42, "#ffffda", b, "#ffaf30") : a), 0, 1 + 0.065 * p);
        x2 += lw.lens[j] + space2;
        gi++;
      }
    });
    return;
  }
  const size = fit(s, 116, 904), words = s.split(" "), space = width(" ", size), lens = words.map((x2) => width(x2, size));
  let x = -(lens.reduce((u, v) => u + v, 0) + space * (words.length - 1)) / 2;
  for (let j = 0; j < words.length; j++) {
    const z = sat(q * words.length * 1.1 - j), p = sin(pi * z);
    g(x + lens[j] / 2, -13 * p, () => outline(words[j], size, z ? grad4(0, -size * 0.44, 0, size * 0.42, "#ffffda", b, "#ffaf30") : a), 0, 1 + 0.065 * p);
    x += lens[j] + space;
  }
}

// vtp-effects/jan-j13b.mjs
var meta6 = { id: "jan-j13b", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: false } };
function draw6(input) {
  if (!input.state.cue) return;
  const { cur, dt, len, a, hasFsOverride, scaleFs, lhMul, lines, g, fit, width, text, box: box4, grad: grad4 } = setup(input, "#fffbed", "#ffe563");
  const rows = lines(cur.text, 87, 837), enter = smooth(dt / min(0.31, len * 0.32));
  const size = hasFsOverride ? scaleFs(87) : min(...rows.map((s) => fit(s, 87, 837)));
  const step = size * 1.35 * lhMul;
  g(0, 22 * (1 - enter), () => {
    for (const [e, col] of [[4, "#ffdb78"], [0, grad4(0, -125, 0, 125, "#0d9c66", "#006447", "#004c3d")]]) {
      rows.forEach((s, k) => {
        const w = width(s, size) + 96;
        box4(-w / 2 - e, (k - (rows.length - 1) / 2) * step - step * 0.57 - e, w + 2 * e, step * 1.14 + 2 * e, 29, col);
      });
    }
    rows.forEach((s, k) => text(s, 0, (k - (rows.length - 1) / 2) * step - 2, 87, a, 844));
  }, 0, 0.88 + 0.12 * enter + 0.035 * sin(pi * enter));
}

// vtp-effects/jan-j13c.mjs
var meta7 = {
  id: "jan-j13c",
  srtMode: "exact",
  designSize: { width: 1080, height: 1920 },
  params: JAN_STANDARD_PARAMS,
  defaults: { strokeOn: true, sc: "#761837", sw: 6 }
};
function draw7(input) {
  if (!input.state.cue) return;
  const { c, cur, q, a, b, style, p, hasFsOverride, scaleFs, lhMul, lines, g, fit, font, width, line, poly: poly3, grad: grad4 } = setup(input, "#fffbed", "#ffe563");
  const rows = lines(cur.text, 96, 894);
  const strokeOn = p?.stroke_on !== void 0 ? Boolean(p.stroke_on) : style ? style.strokeOn !== false : true;
  const strokeCol = p?.sc && style?.strokeColor ? style.strokeColor : "#761837";
  const swMul = p?.sw !== void 0 ? Math.max(0.25, Number(p.sw) / 6) : 1;
  function outline(s, sz, col) {
    font(sz);
    if (strokeOn) {
      c.lineWidth = sz * 0.103 * swMul;
      c.strokeStyle = strokeCol;
      c.strokeText(s, 0, sz * 0.34 + 3);
    }
    c.fillStyle = col;
    c.fillText(s, 0, sz * 0.34);
  }
  const step = hasFsOverride ? scaleFs(108) * 1.38 * lhMul : 146;
  const rowData = rows.map((s, k) => {
    const baseSz = k ? 124 : 96;
    const sz = hasFsOverride ? fit(s, scaleFs(baseSz), 894) : fit(s, baseSz, 894);
    const words = s.split(/\s+/).filter(Boolean);
    const space = width(" ", sz);
    const lens = words.map((w) => width(w, sz));
    const totalW = lens.reduce((u, v) => u + v, 0) + space * Math.max(0, words.length - 1);
    return { s, sz, words, space, lens, totalW };
  });
  const totalWords = rowData.reduce((acc, r) => acc + r.words.length, 0) || 1;
  let gi = 0;
  rowData.forEach((rd, k) => {
    const yy = (k - (rowData.length - 1) / 2) * step;
    let x = -rd.totalW / 2;
    let activeStarX = null;
    for (let j = 0; j < rd.words.length; j++) {
      const z = sat(q * totalWords * 1.15 - gi);
      const bounce3 = sin(pi * z);
      const liftY = -16 * bounce3;
      const popScale = 1 + 0.11 * bounce3;
      const cx = x + rd.lens[j] / 2;
      const fillCol = z > 0.02 ? grad4(0, -rd.sz * 0.44, 0, rd.sz * 0.42, "#ffffda", b, "#ffaf30") : a;
      g(cx, yy + liftY, () => outline(rd.words[j], rd.sz, fillCol), 0, popScale);
      if (z > 0 && z < 1) {
        activeStarX = x + rd.lens[j] * z;
      }
      x += rd.lens[j] + rd.space;
      gi++;
    }
    if (activeStarX !== null) {
      g(0, yy, () => {
        line(-rd.totalW / 2, rd.sz * 0.67, activeStarX, rd.sz * 0.67, b, 5);
        g(activeStarX, rd.sz * 0.67, () => poly3([[-20, 0], [-4, -4], [0, -24], [4, -4], [20, 0], [4, 4], [0, 24], [-4, 4]], "#fffbcc"));
      });
    }
  });
}

// vtp-effects/jan-unity.mjs
var meta8 = { id: "jan-unity", srtMode: "exact", designSize: { width: 1080, height: 1920 }, params: JAN_STANDARD_PARAMS, defaults: { strokeOn: false } };
function draw8(input) {
  if (!input.state.cue) return;
  const { c, t, i, cur, len, dt, all, a, b, hasFsOverride, scaleFs, lhMul, g, text, fit, lines, box: box4, line, poly: poly3, clip, grad: grad4, dot: dot4 } = setup(input, "#fff8df", "#ffe272");
  const j = all.length - 1, fin = i === j, merge = fin ? smooth(dt / min(0.78, len * 0.35)) : 0;
  const enter = smooth(dt / min(0.48, len * 0.34)), p = i === 0 ? 0 : i - 1 + enter;
  const gold = "#ffdb82";
  function jewel(x, y, r) {
    poly3([[x - r, y], [x, y - 1.42 * r], [x + r, y], [x, y + 1.42 * r]], gold);
    poly3([[x - r * 0.5, y], [x, y - r], [x + r * 0.5, y], [x, y + r]], "#fff8d3");
  }
  function plaque(w, h, active, side) {
    const ww = w / 2, hh = h / 2;
    const shape2 = (inset, col) => {
      const x = ww - inset, y = hh - inset;
      poly3([[-x + 29, -y], [x - 29, -y], [x, -y + 29], [x, y - 29], [x - 29, y], [-x + 29, y], [-x, y - 29], [-x, -y + 29]], col);
    };
    shape2(0, active ? gold : "#f5e2aa88");
    shape2(3, side < 0 ? grad4(0, -hh, 0, hh, "#1f86a4", "#124883", "#112c59") : grad4(0, -hh, 0, hh, "#be4967", "#962146", "#6c1438"));
    shape2(10, active ? "#fff3ab44" : "#f6d4c133");
    shape2(11, side < 0 ? "#0c4578" : "#922141");
    for (const s of [-1, 1]) jewel(s * (ww - 22), 0, 6);
  }
  function cross(x, y, r) {
    g(x, y, () => {
      dot4(0, 0, 39, "#112751");
      c.beginPath();
      c.arc(0, 0, 37, 0, pi * 2);
      c.strokeStyle = gold;
      c.lineWidth = 3;
      c.stroke();
      box4(-4, -23, 8, 48, 2, gold);
      box4(-16, -10, 32, 7, 2, gold);
    }, 0, r);
  }
  g(0, 0, () => {
    line(0, -313, 0, 313, "#ffedaa9c", 3);
    jewel(0, -316, 9);
    jewel(0, 316, 9);
    for (let z = 0; z < 19; z++) dot4(0, -279 + z * 31, 4, gold);
    const pos = fin ? 0 : mix(-55, 55, 0.5 - 0.5 * cos(pi * p));
    cross(0, pos, 0.83);
  }, 0, 1, 1 - merge);
  const sideFs = hasFsOverride ? scaleFs(56) : 56;
  const sideStep = hasFsOverride ? sideFs * 1.2 * lhMul : 69;
  const rowCache = [];
  let maxPh = 202;
  for (let n = 0; n < j; n++) {
    const row = lines(all[n].text, 56, 358);
    const ph = hasFsOverride ? max(202, row.length * sideStep + 76) : 202;
    if (ph > maxPh) maxPh = ph;
    rowCache.push({ row, ph });
  }
  const rowPitch = hasFsOverride ? max(247, maxPh + 45) : 247;
  for (let n = 0; n < j; n++) {
    const side = n % 2 ? 1 : -1, delta = n - p;
    if (abs(delta) > 3.15) continue;
    const group4 = Math.floor(n / 2), slot = Math.floor(i / 2), drift = i % 2 === 0 && i !== 0 ? 1 - enter : 0;
    const y = (group4 - slot + drift) * rowPitch - 81 + side * 47;
    const focus = 1 - sat(abs(delta)), active = focus > 0.5;
    const { row, ph } = rowCache[n];
    const op = 0.84 + 0.16 * focus;
    const f = sat((t - all[n].start) / (all[n].end - all[n].start));
    const off3 = merge * 153;
    g(side * (254 + off3), y - 14 * focus, () => {
      plaque(418, ph, active, side);
      row.forEach((v, k) => text(v, 0, (k - (row.length - 1) / 2) * sideStep - 2, 56, active && f * row.length > k ? b : a, 358));
      if (active) {
        const barY = ph / 2 - 15;
        line(-144, barY, 144, barY, "#fff3ca55", 2);
        line(-144, barY, 288 * f - 144, barY, gold, 4);
        jewel(288 * f - 144, barY, 7);
      }
    }, 0, 0.91 + 0.09 * focus, op * sat((409 - abs(y)) / 170) * (1 - merge));
  }
  if (fin) {
    const row = lines(cur.text, 81, 728), end = smooth((dt - len + 0.52) / 0.52);
    const finStep = hasFsOverride ? scaleFs(92) * 1.25 * lhMul : 117;
    const finH = hasFsOverride ? max(328, row.length * finStep + 120) : 328;
    g(0, 0, () => {
      const w = 810, offset = (1 - merge) * 96;
      for (const s of [-1, 1]) g(s * offset, 0, () => clip(s < 0 ? -415 : 0, -finH / 2 - 40, 415, finH + 80, () => plaque(w, finH, true, s)));
      if (merge > 0.03) {
        g(0, 0, () => {
          box4(-389, -finH / 2 + 16, 778, finH - 32, 20, grad4(-360, 0, 360, 0, "#123b78", "#462861", "#792249"));
          row.forEach((str, k) => text(str, 0, (k - (row.length - 1) / 2) * finStep, k ? 103 : 81, k ? b : a, 728));
          cross(0, -finH / 2, 1.12);
          line(-173, finH / 2 - 25, 173, finH / 2 - 25, gold, 3);
          jewel(0, finH / 2 - 25, 10);
        }, 0, 1, smooth((merge - 0.36) / 0.64));
      }
    }, 0, 0.88 + 0.12 * merge, (1 - end) * smooth(dt / 0.33));
  }
}

// vtp-effects/lib/viet-flash-lib.mjs
var TAU = 2 * Math.PI;
var cap = (x) => Math.max(0, Math.min(1, x));
var ss = (x) => {
  const c = cap(x);
  return c * c * (3 - 2 * c);
};
var out = (x) => 1 - (1 - cap(x)) ** 4;
var mod = (n, k) => (n % k + k) % k;
var rand = (n) => mod(Math.sin(n * 71.129 + 96.41) * 4653.735, 1);
var cleanText = (s) => String(s || "").replace(/[,.]/g, "");
var upperClean = (s) => cleanText(s).toUpperCase();
var VTP_FLASH_PARAMS = Object.freeze([
  "font",
  "bold",
  "italic",
  "scale",
  "fs",
  "dx",
  "dy",
  "lh",
  "ls",
  "tc",
  "hc",
  "stroke",
  "box",
  "wrap_w",
  "text"
]);
var FLASH_STYLES = Object.freeze({
  fire: ["#862023", "#fff9dd", "#9f2325", ["#ffffe0", "#ffeb38", "#ffa311"], 0.033],
  ember: ["#8d123d", "#fff9f5", "#961834", ["#ff6160", "#ef112e", "#bf0527"], 0.02],
  white: ["#511639", "#7b1734", "#691534", ["#ffffff", "#fff0ce"], 0.019],
  honey: ["#502048", "#792449", "#78243a", ["#fffd94", "#ffe331"], 0.035],
  sea: ["#1a225e", "#232059", "#201459", ["#ffffff", "#c5faff"], 0.01],
  pop: ["#352354", "#261248", "#271744", ["#fff56c", "#ffe829", "#ffc914"], 0.024],
  pink: ["#382450", "#211041", "#602059", ["#fff3fe", "#ff58c9", "#fd33ad"], 0.02],
  gold: ["#57200d", "#9f4609", "#ffdb6a", ["#ffffde", "#ffc757", "#ffffe7", "#ffcf46", "#de8312"], 0.05],
  brass: ["#55120c", "#8c260c", "#ffdc65", ["#ffeb83", "#ffe032", "#fff7bf", "#ffb30b"], 0.055],
  wine: ["#6f1034", "#fbffff", "#901233", ["#ff4349", "#d60024"], 0.028],
  mist: ["#192447", "#29326d", "#28285b", ["#ffffea", "#fff7ec"], 0.016],
  quiet: ["#153368", "#122e56", "#ffd974", ["#fffceb", "#fff9dd"], 5e-3]
});
var artCache = /* @__PURE__ */ new Map();
function memoSet(map, key, val, maxEntries = 140) {
  if (map.size >= maxEntries) {
    const firstKey = map.keys().next().value;
    if (firstKey !== void 0) map.delete(firstKey);
  }
  map.set(key, val);
  return val;
}
function makeCanvas(w, h, hostCtx = null) {
  const cw = Math.max(1, Math.ceil(w));
  const ch = Math.max(1, Math.ceil(h));
  if (typeof globalThis.__vnCreateCanvas === "function") {
    return globalThis.__vnCreateCanvas(cw, ch);
  }
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const el = document.createElement("canvas");
    el.width = cw;
    el.height = ch;
    return el;
  }
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(cw, ch);
  }
  if (hostCtx?.canvas?.constructor) {
    return new hostCtx.canvas.constructor(cw, ch);
  }
  throw new Error("No offscreen canvas constructor available");
}
function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(Number.isFinite(Number(r)) ? Number(r) : 0, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function hexToRgba(hex, alpha01 = 1) {
  const clean2 = String(hex || "#000000").replace(/^#/, "");
  const full = clean2.length === 3 ? clean2[0] + clean2[0] + clean2[1] + clean2[1] + clean2[2] + clean2[2] : clean2.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16) || 0;
  const r = n >> 16 & 255;
  const g = n >> 8 & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${cap(alpha01).toFixed(3)})`;
}
function shadeHex(hex, delta) {
  const clean2 = String(hex || "#ffffff").replace(/^#/, "");
  const full = clean2.length === 3 ? clean2[0] + clean2[0] + clean2[1] + clean2[1] + clean2[2] + clean2[2] : clean2.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16) || 0;
  const adj = (v) => Math.max(0, Math.min(255, Math.round(v + delta * 255)));
  const r = adj(n >> 16 & 255);
  const g = adj(n >> 8 & 255);
  const b = adj(n & 255);
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}
function group(ctx, x, y, fn, ang = 0, s = 1, h = s, a = 1) {
  if (a <= 0 || Math.abs(s) <= 1e-3 || Math.abs(h) <= 1e-3) return;
  ctx.save();
  ctx.translate(x, y);
  if (ang) ctx.rotate(ang);
  if (s !== 1 || h !== 1) ctx.scale(s, h);
  ctx.globalAlpha *= cap(a);
  fn();
  ctx.restore();
}
function grad(ctx, y, h, ...cols) {
  const g = ctx.createLinearGradient(0, y, 0, h);
  const denom = Math.max(1, cols.length - 1);
  cols.forEach((v, i) => g.addColorStop(i / denom, v));
  return g;
}
function dot(ctx, x, y, r, col) {
  if (r <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = col;
  ctx.fill();
}
function seg(ctx, x, y, X, Y, l, col) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(X, Y);
  ctx.lineWidth = l;
  ctx.strokeStyle = col;
  ctx.stroke();
}
function box(ctx, x, y, w, h, r, col) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = col;
  ctx.fill();
}
function spark(ctx, x, y, r, clr = "#ffc52d", spin = 0) {
  if (r < 0.2) return;
  group(ctx, x, y, () => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.5);
    g.addColorStop(0, "#ffffed");
    g.addColorStop(0.23, clr + "af");
    g.addColorStop(1, clr + "00");
    dot(ctx, 0, 0, r * 2.5, g);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const z = i * Math.PI / 4;
      const t = (i % 2 ? 0.14 : 1) * r;
      const px = Math.cos(z) * t * 1.25;
      const py = Math.sin(z) * t;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#fffde2";
    ctx.fill();
  }, spin);
}
function burst(ctx, u, N, r, seed = 1, colors = ["#ffd51c", "#fff8bc", "#f8403e"], arc = 1) {
  if (u < 0 || u > 1.5) return;
  for (let i = 0; i < N; i++) {
    const a = TAU * (i / N + rand(i + seed) / N);
    const b = cap((u - rand(seed * 37 + i) * 0.11) * (0.91 + 0.4 * rand(i * 25)));
    const v = 1 - (1 - b) ** 3;
    if (!b || b >= 1) continue;
    const d = (0.39 + 0.6 * rand(i * 18 + seed)) * r;
    const dx = Math.cos(a) * d;
    const dy = Math.sin(a) * d * arc;
    const x = dx * v;
    const y = dy * v + 54 * b * b;
    const col = colors[i % colors.length];
    const rr = 1 + 3 * rand(i * 2);
    ctx.save();
    ctx.globalAlpha *= 1 - b * b;
    if (i % 7 === 0) {
      spark(ctx, x, y, rr * 3.5 * (1 - b), col, b * 5);
    } else if (i % 4 === 0) {
      group(ctx, x, y, () => {
        ctx.fillStyle = col;
        ctx.fillRect(-rr, -rr * 1.65, 2 * rr, 3.3 * rr);
      }, a + b * 9, 1, 0.3 + Math.abs(Math.cos(i + b * 9)));
    } else {
      const len = 0.18 * (1 - b) ** 3;
      seg(ctx, x, y, x - dx * len, y - dy * len, rr * (1 - b) + 0.4, col);
      dot(ctx, x, y, rr * 0.57, "#ffffe7");
    }
    ctx.restore();
  }
}
function calibrateFontSize(size, params = null) {
  const s = Number(size) || 80;
  const base = s >= 90 ? Math.round(64 + Math.min(6, (s - 90) * 0.09)) : s >= 60 ? Math.round(52 + (s - 60) / 29 * 8) : Math.round(Math.max(40, Math.min(48, s * 0.84)));
  if (params && Number.isFinite(Number(params.fs)) && Number(params.fs) > 0) {
    const fsFactor = Number(params.fs) * (720 / 1080) / 66;
    return Math.max(14, Math.round(base * fsFactor));
  }
  return base;
}
function resolveRoleFont(fontKey, style, params) {
  if (style?.isKm) {
    return { family: "Kantumruy Pro", weight: style.fontWeight || 700, fontStyle: style.fontStyle || "normal" };
  }
  const pFont = params?.font ? String(params.font).trim() : "";
  const hasExplicitFont = Boolean(pFont && !["vietimpact", "vietflash", "default"].includes(pFont.toLowerCase()));
  if (hasExplicitFont) {
    return { family: style.fontFamily, weight: style.fontWeight || 700, fontStyle: style.fontStyle || "normal" };
  }
  const boldOpt = params?.bold;
  const isBoldOff = boldOpt === false || boldOpt === 0 || boldOpt === "0";
  const roleMap = {
    r: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    m: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    l: { family: "Baloo 2", weight: isBoldOff ? 500 : 800 },
    a: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    b: { family: "Montserrat", weight: isBoldOff ? 400 : 700 },
    c: { family: "Montserrat", weight: isBoldOff ? 400 : 700 },
    s: { family: "Yeseva One", weight: 400 }
  };
  const role = roleMap[fontKey] || roleMap.r;
  return { family: role.family, weight: role.weight, fontStyle: style?.fontStyle || "normal" };
}
function buildSystemFontCss(style, pxSize, fontKey = "r", params = null) {
  const role = resolveRoleFont(fontKey, style, params);
  return `${role.fontStyle} ${role.weight} ${Math.max(10, Math.round(pxSize))}px "${role.family}"`;
}
function measureSystemText(ctx, text, ls) {
  if (!ls || Math.abs(ls) < 0.05) return ctx.measureText(text).width;
  const chars = [...String(text)];
  let w = 0;
  for (let i = 0; i < chars.length; i++) {
    w += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) w += ls;
  }
  return w;
}
function drawSystemTextRun(ctx, method, text, x, y, ls) {
  if (!ls || Math.abs(ls) < 0.05) {
    ctx[method](text, x, y);
    return;
  }
  const chars = [...String(text)];
  let cx = x;
  for (let i = 0; i < chars.length; i++) {
    ctx[method](chars[i], cx, y);
    cx += ctx.measureText(chars[i]).width + ls;
  }
}
function resolveColors(style, params, defaultFill, defaultStroke = null, defaultSw = 0) {
  const hasTc = Boolean(params?.tc && String(params.tc).trim());
  const fill = hasTc ? style.textColor : defaultFill;
  const strokeNum = params?.stroke !== void 0 && params?.stroke !== null && params?.stroke !== "" ? Number(params.stroke) : NaN;
  const hasStrokeParam = Number.isFinite(strokeNum) ? strokeNum > 0 : Boolean(params?.stroke);
  const hasStrokeOverride = Boolean(params?.sc || params?.sw !== void 0 || params?.stroke_on !== void 0 || params?.stroke !== void 0);
  const strokeOn = hasStrokeOverride ? params?.stroke_on !== void 0 || params?.sw !== void 0 || params?.sc ? style.strokeOn : hasStrokeParam : Boolean(defaultStroke && defaultSw > 0);
  const strokeCol = (params?.sc ? style.strokeColor : null) || defaultStroke || style.strokeColor;
  const strokeW = hasStrokeOverride ? Number.isFinite(strokeNum) && params?.sw === void 0 ? strokeNum : style.strokeWidth : defaultSw;
  return { fill, strokeOn, strokeCol, strokeW, hasTc };
}
function wrapSystemText(ctx, text, maxW, ls, isKm = false) {
  const raw = String(text || "").normalize("NFC").trim();
  if (!raw) return [""];
  const paras = raw.split(/\r?\n/);
  const lines = [];
  for (const para of paras) {
    const p = para.trim();
    if (!p) continue;
    if (measureSystemText(ctx, p, ls) <= maxW) {
      lines.push(p);
      continue;
    }
    const tokens = isKm && typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("km", { granularity: "word" }).segment(p)].map((s) => s.segment).filter((s) => s.trim()) : p.split(/\s+/).filter(Boolean);
    let cur = "";
    for (const tok of tokens) {
      const cand = cur ? isKm ? cur + tok : cur + " " + tok : tok;
      if (!cur || measureSystemText(ctx, cand, ls) <= maxW) {
        cur = cand;
      } else {
        lines.push(cur);
        cur = tok;
      }
    }
    if (cur) lines.push(cur);
  }
  return lines.length ? lines : [raw];
}
function art(t, f, size, maxw, styleName, opts = {}) {
  const { style, params, hostCtx, state } = opts;
  const text = String(t || "").normalize("NFC");
  const wrapPct = params?.wrap_w ? Number(params.wrap_w) : 90;
  const effMaxW = Math.max(120, maxw * (wrapPct / 90));
  const ls = style?.letterSpacing || 0;
  const lhMul = style ? style.lineHeight / Math.max(1, style.fontSize * (style.isKm ? 1.54 : 1.28)) : 1;
  const [defDeep, defOuter, defInner, defColors, depth] = FLASH_STYLES[styleName] || FLASH_STYLES.gold;
  const { fill, strokeOn, strokeCol, strokeW, hasTc } = resolveColors(style, params, null, defOuter, 4);
  const baseFill = hasTc && fill ? fill : null;
  const colors = baseFill ? [shadeHex(baseFill, 0.28), baseFill, shadeHex(baseFill, -0.22)] : defColors;
  const outer = strokeOn && (params?.sc || params?.stroke !== void 0 || params?.sw !== void 0) ? strokeCol : defOuter;
  const deep = defDeep;
  const inner = defInner;
  const finalFs = calibrateFontSize(size, params);
  const fontCss = buildSystemFontCss(style, finalFs, f, params);
  const revLen = style?.highlightColor && state?.revealedText ? String(state.revealedText).normalize("NFC").trim().length : style?.highlightColor && state?.word?.text ? text.length : 0;
  const k = ["vf2", text, fontCss, finalFs, effMaxW.toFixed(0), lhMul.toFixed(2), ls, styleName, colors.join(","), strokeOn ? 1 : 0, outer, strokeW, style?.highlightColor ?? "", revLen, params?.bold ?? ""].join("|");
  if (artCache.has(k)) return artCache.get(k);
  const probe = makeCanvas(10, 10, hostCtx).getContext("2d");
  probe.font = fontCss;
  const lines = wrapSystemText(probe, text, effMaxW, ls, style?.isKm);
  const lineWidths = lines.map((ln) => Math.max(10, measureSystemText(probe, ln, ls)));
  const w = Math.max(...lineWidths, 10);
  const singleH = finalFs * 1.18;
  const lineStep = finalFs * 1.26 * lhMul;
  const h = singleH + (lines.length - 1) * lineStep;
  const res = 1.38;
  const m = 32;
  const v = makeCanvas(Math.ceil((w + 2 * m) * res), Math.ceil((h + 2 * m) * res), hostCtx);
  const vc = v.getContext("2d");
  vc.font = fontCss;
  vc.textBaseline = "middle";
  vc.textAlign = "left";
  vc.lineJoin = "round";
  vc.lineCap = "round";
  const isBoldOn = params?.bold === true || params?.bold === 1 || params?.bold === "1";
  const boldBoost = isBoldOn ? 1.8 : 0;
  const topY = v.height * 0.5 - (lines.length - 1) * lineStep * res / 2;
  let charPos = 0;
  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    const lw = lineWidths[li];
    const sx = -lw / 2;
    const ly = topY + li * lineStep * res;
    vc.save();
    vc.translate(v.width * 0.5, ly);
    vc.scale(res, res);
    const traceSys = (col, lineW, dy) => {
      vc.save();
      vc.translate(0, dy);
      vc.strokeStyle = col;
      vc.lineWidth = lineW + boldBoost;
      drawSystemTextRun(vc, "strokeText", ln, sx, 0, ls);
      vc.restore();
    };
    if (strokeOn) {
      const swScale = params?.sw !== void 0 ? Math.max(0.25, Number(strokeW) / 5) : 1;
      traceSys(deep, finalFs * (styleName === "fire" ? 0.24 : 0.2) * swScale, Math.max(2, depth * finalFs * 1.1 + 2));
      traceSys(outer, finalFs * (styleName === "fire" ? 0.21 : 0.175) * swScale, 0);
      if (styleName === "gold" || styleName === "brass") {
        traceSys("#783214", finalFs * 0.115 * swScale, 1.5);
        traceSys(inner, finalFs * 0.068 * swScale, 0);
      } else {
        traceSys(inner, finalFs * (styleName === "fire" ? 0.08 : 0.052) * swScale, 0);
      }
    }
    vc.fillStyle = grad(vc, -singleH * 0.45, singleH * 0.45, ...colors);
    drawSystemTextRun(vc, "fillText", ln, sx, 0, ls);
    if (style?.highlightColor && revLen > 0 && charPos < revLen) {
      const hiCount = Math.min(ln.length, Math.max(0, revLen - charPos));
      if (hiCount > 0) {
        vc.fillStyle = style.highlightColor;
        drawSystemTextRun(vc, "fillText", ln.slice(0, hiCount), sx, 0, ls);
      }
    }
    if (style?.fauxBoldStroke > 0 || isBoldOn && f === "s") {
      vc.lineWidth = Math.max(1.2, style?.fauxBoldStroke || 1.4);
      vc.strokeStyle = colors[0];
      drawSystemTextRun(vc, "strokeText", ln, sx, 0, ls);
    }
    vc.restore();
    charPos += ln.length + 1;
  }
  const a = { v, w, h, W: v.width / res, H: v.height / res, sh: null, z: 1, lines, finalFs };
  return memoSet(artCache, k, a, 100);
}
function blit(ctx, o, x = 0, y = 0) {
  ctx.drawImage(o.v, x - o.W / 2, y - o.H / 2, o.W, o.H);
}
function splitBalancedLines(text, targetLines, style) {
  const raw = String(text || "").normalize("NFC").trim();
  if (!raw) return Array(targetLines).fill("");
  const explicit = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (explicit.length >= targetLines) {
    const outLines = explicit.slice(0, targetLines - 1);
    outLines.push(explicit.slice(targetLines - 1).join(" "));
    return outLines;
  }
  if (explicit.length > 1) {
    while (explicit.length < targetLines) explicit.push("");
    return explicit;
  }
  const words = style?.isKm && typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("km", { granularity: "word" }).segment(raw)].map((s) => s.segment.trim()).filter(Boolean) : raw.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    const res2 = [words[0] || ""];
    while (res2.length < targetLines) res2.push("");
    return res2;
  }
  const res = [];
  let cursor = 0;
  for (let l = 0; l < targetLines; l++) {
    if (l === targetLines - 1) {
      res.push(words.slice(cursor).join(style?.isKm ? "" : " "));
      break;
    }
    const remainingLines = targetLines - l;
    const targetLen = words.slice(cursor).reduce((a, w) => a + w.length, 0) / remainingLines;
    const cur = [];
    let len = 0;
    while (cursor < words.length - (remainingLines - 1)) {
      const w = words[cursor];
      if (cur.length > 0 && len + w.length > targetLen * 1.15) break;
      cur.push(w);
      len += w.length;
      cursor++;
    }
    res.push(cur.join(style?.isKm ? "" : " "));
  }
  return res;
}
function beginFlashEffect({ ctx, width, height, time, state, params, locale, kit }, defaults = {}, boxDim = { w: 660, h: 320 }) {
  if (!state?.cue) return null;
  const rawText = typeof params?.text === "string" && params.text.trim() ? params.text.trim() : String(state.activeText || "");
  const text = rawText.normalize("NFC");
  if (!text.trim()) return null;
  const style = kit.resolveStyle(params, { br: 18, bo: 55, ...defaults }, { width, locale, text });
  const F = Math.min(width / 720, height / 520);
  const cx = width / 2;
  const cy = height * 0.545;
  const u = Math.max(0, time - state.cue.start);
  const dur = Math.max(0.1, state.cue.end - state.cue.start);
  const rem = Math.max(0, state.cue.end - time);
  const lhMul = style.lineHeight / Math.max(1, style.fontSize * (style.isKm ? 1.54 : 1.28));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(F, F);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (style.boxOn && style.boxOpacity > 0) {
    const bw = boxDim.w * (params?.wrap_w ? Number(params.wrap_w) / 90 : 1);
    const bh = boxDim.h * Math.max(0.7, lhMul);
    const br = Number.isFinite(style.boxRadius) ? style.boxRadius : 18;
    box(ctx, -bw / 2, -bh / 2, bw, bh, br, hexToRgba(style.boxColor, style.boxOpacity / 100));
  }
  return { style, text, F, u, dur, rem, lhMul };
}

// vtp-effects/viet-v01.mjs
var meta9 = Object.freeze({
  id: "viet-v01",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_FLASH_PARAMS
});
function draw9(env) {
  const eff = beginFlashEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 660, h: 360 });
  if (!eff) return;
  const { ctx, state, params, cues } = env;
  const { style, text, u, lhMul } = eff;
  const j = Math.max(0, state.cueIndex || 0);
  const ph = ss(u / 0.25);
  const getClean = (k) => {
    if (k < 0) return "";
    const raw = k === j ? text : Array.isArray(cues) && cues[k]?.text ? String(cues[k].text) : "";
    return raw ? style.isKm ? raw.trim() : upperClean(raw) : "";
  };
  const curStr = getClean(j);
  const prevStr = getClean(j - 1);
  const nextStr = getClean(j + 1);
  const oCur = curStr ? art(curStr, "r", 151, 572, "fire", { style, params, hostCtx: ctx, state }) : null;
  const oPrev = prevStr ? art(prevStr, "r", 151, 572, "white", { style, params, hostCtx: ctx, state: null }) : null;
  const oNext = nextStr ? art(nextStr, "r", 151, 572, "white", { style, params, hostCtx: ctx, state: null }) : null;
  const gap = 24 * lhMul;
  const curH = oCur ? oCur.h : 80;
  const prevDist = oPrev ? curH * 0.5 + oPrev.h * 0.5 * 0.44 + gap : 138 * lhMul;
  const nextDist = oNext ? curH * 0.5 + oNext.h * 0.5 * 0.44 + gap : 124 * lhMul;
  const items = [
    { k: j - 1, o: oPrev, prev: true, active: false },
    { k: j + 1, o: oNext, prev: false, active: false },
    { k: j, o: oCur, prev: false, active: true }
  ];
  for (const it of items) {
    if (!it.o) continue;
    const { active, prev, o } = it;
    const scale = active ? (j === 0 ? 1 : 0.44 + 0.56 * ph) + 0.069 * Math.sin(Math.PI * cap(u / 0.3)) : prev ? 1 - 0.56 * ph : 0.44;
    const y = active ? j === 0 ? 0 : nextDist * (1 - ph) : prev ? -prevDist * ph : nextDist + 45 * (1 - ph);
    const tilt = active ? -0.042 + 0.026 * ss(u) : prev ? -0.042 + 0.042 * ph : 0.015;
    const alpha = active ? 1 : prev ? 0.85 * (1 - ss((u - 0.38) / 0.32)) : 0.86 * ph;
    group(ctx, 0, y, () => blit(ctx, o), tilt, scale, scale, alpha);
  }
  if (u < 0.62) {
    for (const d of [-1, 1]) {
      group(ctx, d * 242, 0, () => burst(ctx, (u - 0.124) * 2.25, 20, 85, 17 + j), 0, 1, 1);
    }
  }
  ctx.restore();
}

// vtp-effects/viet-v03.mjs
var meta10 = Object.freeze({
  id: "viet-v03",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_FLASH_PARAMS
});
function draw10(env) {
  const eff = beginFlashEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 680, h: 360 });
  if (!eff) return;
  const { ctx, state, params } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const j = Math.max(0, state.cueIndex || 0);
  const [topPart, botPart] = splitBalancedLines(text, 2, style);
  const topStr = botPart.trim() ? topPart : "";
  const stampRaw = botPart.trim() ? botPart : topPart;
  const stampStr = style.isKm ? stampRaw.trim() : upperClean(cleanText(stampRaw));
  const hitDelay = Math.min(0.43, dur * 0.22);
  const hit = u - hitDelay;
  const jump = hit < 0 ? 0 : Math.sin(hit * 41) * Math.exp(-hit * 13);
  const topObj = topStr.trim() ? art(topStr, "b", 59, 614, "white", { style, params, hostCtx: ctx, state }) : null;
  const wrapPct = params?.wrap_w ? Number(params.wrap_w) : 90;
  const effMaxW = Math.max(160, 520 * (wrapPct / 90));
  const finalFs = calibrateFontSize(96, params);
  const role = resolveRoleFont("c", style, params);
  const fontCss = `${role.fontStyle} ${role.weight} ${finalFs}px "${role.family}"`;
  const ls = style.letterSpacing || 0;
  ctx.save();
  ctx.font = fontCss;
  const lines = wrapSystemText(ctx, stampStr, effMaxW, ls, style.isKm);
  const lineWidths = lines.map((ln) => ctx.measureText(ln).width + Math.max(0, ln.length - 1) * ls);
  ctx.restore();
  const lineStep = finalFs * 1.2 * lhMul;
  const maxLineW = Math.max(140, ...lineWidths);
  const totalH = finalFs + (lines.length - 1) * lineStep;
  const w = maxLineW + 85;
  const h = totalH + 58;
  const gap = 22 * lhMul;
  const pairH = (topObj ? topObj.h + gap : 0) + h;
  const topY = topObj ? -pairH / 2 + topObj.h / 2 : 0;
  const badgeY = topObj ? pairH / 2 - h / 2 : 0;
  if (topObj) {
    group(ctx, 0, topY + 12 * jump, () => blit(ctx, topObj), 0, 1, 1, 0.5 + 0.5 * ss(u / 0.12));
  }
  if (hit >= -0.21) {
    const z = 1 + 0.094 * (1 - cap(1 + hit / 0.21)) ** 2 - 0.09 * jump;
    const exitDur = Math.min(0.16, dur * 0.15);
    const fadeOut = rem < exitDur ? 1 - ss((exitDur - rem) / exitDur) : 1;
    group(ctx, 0, badgeY - 6, () => burst(ctx, hit * 1.4, 86, 325, j + 8, ["#fff29d", "#ffb216", "#ff5d24"], 0.53));
    group(ctx, 0, badgeY + 8 * jump, () => {
      const paint = (e, col) => {
        ctx.fillStyle = col;
        roundRectPath(ctx, -w / 2 + e, -h / 2 + e, w - 2 * e, h - 2 * e, 13);
        ctx.fill();
      };
      paint(0, "#fff1ce");
      paint(4, "#9e001b");
      paint(9, "#ffdb78");
      paint(11, grad(ctx, -h / 2, h / 2, "#b70817", "#e91127", "#b10724"));
      for (let i = 0; i < 280; i++) {
        dot(ctx, (rand(i * 53) - 0.5) * (w - 32), (rand(i + 651) - 0.5) * (h - 26), rand(i + 1) * 1.48, "#ffb76069");
      }
      for (const s of [-1, 1]) {
        dot(ctx, s * (w / 2 - 23), 0, 6, "#ffe186");
        dot(ctx, s * (w / 2 - 23), 0, 3, "#b80323");
      }
      const { fill, strokeOn, strokeCol, strokeW } = resolveColors(style, params, "#fffbe2", null, 0);
      ctx.save();
      ctx.font = fontCss;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const topLy = -((lines.length - 1) * lineStep) / 2;
      for (let li = 0; li < lines.length; li++) {
        const ln = lines[li];
        const ly = topLy + li * lineStep;
        if (strokeOn && strokeCol && strokeW > 0) {
          ctx.lineWidth = strokeW * 1.2;
          ctx.strokeStyle = strokeCol;
          ctx.strokeText(ln, 0, ly);
        }
        ctx.fillStyle = style.highlightColor || fill;
        ctx.fillText(ln, 0, ly);
      }
      ctx.restore();
    }, -0.084 + 0.075 * (1 - ss((hit + 0.2) / 0.2)), z, 1 + (z - 1) * 3.5, ss((hit + 0.21) / 0.18) * fadeOut);
    if (hit > 0 && hit < 0.75) {
      const v = out(hit / 0.75);
      group(ctx, 0, badgeY, () => {
        ctx.strokeStyle = "#ffcf40";
        ctx.lineWidth = 4 * (1 - v) + 0.7;
        roundRectPath(ctx, -w / 2, -h / 2, w, h, 16);
        ctx.stroke();
      }, -0.084, 1 + 0.2 * v, 1 + 0.53 * v, 1 - v);
    }
  }
  ctx.restore();
}

// vtp-effects/viet-v05.mjs
var meta11 = Object.freeze({
  id: "viet-v05",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_FLASH_PARAMS,
  defaults: Object.freeze({ font: "Baloo 2", strokeOn: true, sc: "#261248", sw: 5 })
});
function draw11(env) {
  const eff = beginFlashEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 660, h: 420 });
  if (!eff) return;
  const { ctx, state, params, cues } = env;
  const { style, text, u, dur, lhMul } = eff;
  const j = Math.max(0, state.cueIndex || 0);
  const p = ss(u / 0.24);
  const startIdx = Math.max(0, j - 3);
  const entries = [];
  for (let i = startIdx; i <= j; i++) {
    const s = i === j ? text : Array.isArray(cues) && cues[i]?.text ? String(cues[i].text) : "";
    if (!s.trim()) continue;
    const active = i === j;
    const o = art(s, "l", 98, 588, "pop", { style, params, hostCtx: ctx, state: active ? state : null });
    const pink = active ? art(s, "l", 98, 588, "pink", { style, params, hostCtx: ctx, state }) : null;
    entries.push({ i, active, o, pink });
  }
  const gap = 22 * lhMul;
  const positions = new Array(entries.length);
  if (entries.length > 0) {
    const lastIdx = entries.length - 1;
    const lastStep = entries[lastIdx].o.h + gap;
    positions[lastIdx] = (j === 0 ? 0 : (1 - p) * lastStep) + 60 * lhMul;
    for (let idx = lastIdx - 1; idx >= 0; idx--) {
      const cur = entries[idx];
      const below = entries[idx + 1];
      positions[idx] = positions[idx + 1] - (below.o.h / 2 + cur.o.h / 2 + gap);
    }
  }
  for (let idx = 0; idx < entries.length; idx++) {
    const { i, active, o, pink } = entries[idx];
    const offset = positions[idx];
    const wipeDur = Math.min(0.96, dur * 0.85);
    const fill = active ? 1 - (1 - cap((u + 0.065) / wipeDur)) ** 1.67 : 1;
    const edge = -o.w / 2 + (o.w + 9) * fill;
    group(ctx, 0, offset, () => {
      if (!active || !pink) {
        blit(ctx, o);
        return;
      }
      const pct = ss((u - wipeDur * 0.49) / (wipeDur * 0.5));
      const clipH = Math.max(210, o.H + 30);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-o.W / 2, -clipH / 2, edge + o.W / 2, clipH);
      ctx.clip();
      blit(ctx, pink);
      ctx.beginPath();
      ctx.rect(-o.W / 2, -clipH / 2, (o.w + 22) * pct + (o.W - o.w) / 2 - 10, clipH);
      ctx.clip();
      blit(ctx, o);
      ctx.restore();
      if (u < wipeDur * 0.96) {
        const x = edge + 9;
        const y = 17 + Math.sin(11 * u) * 12;
        for (let n = 1; n <= 15; n++) {
          dot(ctx, x - n * 2.1, y - 12 * Math.sin(n * 0.24), 2.6 - n * 0.15, n % 2 ? "#ffa9fc" : "#ffdf49");
        }
        spark(ctx, x, y, 15 + 4 * Math.sin(32 * u), "#ff8ce8", u * 4);
      }
    }, 0, 1, 1, i === j - 3 ? 1 - p : 1);
  }
  ctx.restore();
}

// vtp-effects/viet-v08.mjs
var meta12 = Object.freeze({
  id: "viet-v08",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_FLASH_PARAMS
});
function draw12(env) {
  const eff = beginFlashEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 660, h: 420 });
  if (!eff) return;
  const { ctx, state, params, cues } = env;
  const { style, text, u, dur, lhMul } = eff;
  const j = Math.max(0, state.cueIndex || 0);
  const index = j === 0 ? 0 : j - 1 + ss(u / 0.36);
  const items = [];
  for (let i = j - 3; i <= j + 2; i++) {
    if (i < 0) continue;
    const s = i === j ? text : Array.isArray(cues) && cues[i]?.text ? String(cues[i].text) : "";
    if (!s.trim()) continue;
    const d = i - index;
    const v = Math.abs(d);
    if (v >= 2.16) continue;
    const p = Math.max(0, 1 - v);
    const sc = 0.55 + 0.45 * p;
    const a = art(s, "b", 103, 597, p > 0.5 ? "wine" : "mist", {
      style,
      params,
      hostCtx: ctx,
      state: i === j ? state : null
    });
    items.push({ i, d, v, p, sc, a });
  }
  const maxH = items.length ? Math.max(...items.map((it) => it.a.h)) : 60;
  const primaryStep = Math.max(123, maxH * 0.92 + 34) * lhMul;
  const outerStep = Math.max(79, maxH * 0.65 + 24) * lhMul;
  for (const it of items) {
    const { d, v, p, sc, a } = it;
    const y = Math.sign(d) * (v < 1 ? primaryStep * v : primaryStep + outerStep * (v - 1));
    group(ctx, 0, y, () => {
      blit(ctx, a);
      if (p > 0.62) {
        const progDur = Math.min(0.7, dur * 0.75);
        const x = -a.w / 2 + a.w * ss((u - 0.19) / progDur);
        seg(ctx, -a.w / 2, a.h / 2 + 11, x, a.h / 2 + 11, 5, "#ffdd45");
        dot(ctx, x, a.h / 2 + 11, 5, "#fffbd6");
      }
    }, 0, sc, sc * (1 - 0.16 * Math.min(2, v)), (1 - 0.19 * v) * cap((2.16 - v) / 0.64));
  }
  ctx.restore();
}

// vtp-effects/viet-v10.mjs
var meta13 = Object.freeze({
  id: "viet-v10",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_FLASH_PARAMS
});
function draw13(env) {
  const eff = beginFlashEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 680, h: 320 });
  if (!eff) return;
  const { ctx, state, params } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const lines = splitBalancedLines(text, 2, style).filter((s) => s.trim());
  const exitDur = Math.min(0.23, dur * 0.15);
  const fadeOut = rem < exitDur ? 1 - ss((exitDur - rem) / exitDur) : 1;
  const objs = lines.map((txt, row) => art(txt, "s", row ? 119 : 78, 610, "gold", { style, params, hostCtx: ctx, state }));
  const gap = 20 * lhMul;
  const totalH = objs.reduce((sum, o) => sum + o.h, 0) + Math.max(0, objs.length - 1) * gap;
  let curY = -totalH / 2;
  lines.forEach((txt, row) => {
    const o = objs[row];
    const rowDelay = row * Math.min(0.45, dur * 0.25);
    const traceDur = Math.max(0.45, dur * 0.65);
    const p = cap((u - rowDelay) / traceDur);
    const Y = curY + o.h / 2;
    curY += o.h + gap;
    group(ctx, 0, Y, () => {
      const { w } = o;
      const outlineLines = o.lines && o.lines.length ? o.lines : [txt];
      const finalFs = o.finalFs || calibrateFontSize(row ? 119 : 78);
      const role = resolveRoleFont("s", style, params);
      const lineStep = finalFs * 1.26 * lhMul;
      const topLy = -((outlineLines.length - 1) * lineStep) / 2;
      ctx.save();
      ctx.font = `${role.fontStyle} ${role.weight} ${finalFs}px "${role.family}"`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      const lwScale = finalFs / 80;
      for (let li = 0; li < outlineLines.length; li++) {
        const ln = outlineLines[li];
        const ly = topLy + li * lineStep;
        ctx.strokeStyle = "#162d63";
        ctx.lineWidth = 10 * lwScale;
        ctx.strokeText(ln, 0, ly);
        ctx.fillStyle = "#4d72a5";
        ctx.fillText(ln, 0, ly);
        ctx.strokeStyle = "#fff5b9";
        ctx.lineWidth = 2.8 * lwScale;
        ctx.strokeText(ln, 0, ly);
      }
      ctx.restore();
      if (p > 0.08) {
        const clipH = Math.max(315, o.H + 36);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w / 2 - 28, -clipH / 2, (w + 55) * ss(p), clipH);
        ctx.clip();
        blit(ctx, o);
        ctx.restore();
      }
      if (p > 0 && p < 1) {
        const xx = -w / 2 + w * ss(p);
        for (let k = 0; k < 25; k++) {
          const r = rand(k + 3);
          const f = mod(p * 4 + r, 1);
          dot(ctx, xx - 62 * f, Math.cos(k * 9.54) * 43 - 18 * f, 2.5 * (1 - f), "#fff2ab");
        }
        spark(ctx, xx, -Math.cos(p * Math.PI * 6) * o.h * 0.39, 17 * Math.sin(p * Math.PI), "#ffba13", p * 4);
      }
      if (p === 1) {
        spark(ctx, w * 0.38, -o.h * 0.33, Math.max(0, 14 * Math.sin((u - (rowDelay + traceDur)) * Math.PI / 0.68)), "#ffd361", u * 2);
      }
    }, 0, 1, 1, fadeOut);
  });
  ctx.restore();
}

// vtp-effects/viet-v12.mjs
var meta14 = Object.freeze({
  id: "viet-v12",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_FLASH_PARAMS
});
function draw14(env) {
  const eff = beginFlashEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 680, h: 360 });
  if (!eff) return;
  const { ctx, time, state, params } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const j = Math.max(0, state.cueIndex || 0);
  const words = style.isKm && typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("km", { granularity: "word" }).segment(text)].map((s) => s.segment.trim()).filter(Boolean) : text.trim().split(/\s+/).filter(Boolean);
  const heroCount = words.length >= 7 ? 3 : words.length >= 4 ? 2 : 1;
  const heroRaw = words.length > 1 ? words.slice(-heroCount).join(style.isKm ? "" : " ") : words[0] || text;
  const topStr = words.length > heroCount ? words.slice(0, -heroCount).join(style.isKm ? "" : " ") : "";
  const heroStr = style.isKm ? heroRaw : upperClean(heroRaw.replace(/\.$/, ""));
  const burstAt = Math.min(0.85, dur * 0.35);
  const dt = u - burstAt;
  const shown = out(dt / 0.33);
  const exitDur = Math.min(0.25, dur * 0.16);
  const fadeOut = rem < exitDur ? 1 - ss((exitDur - rem) / exitDur) : 1;
  const zoom = 1 - 0.13 * ss((u - burstAt * 0.75) / 0.29);
  const progChars = Math.max(1, Math.ceil(cap(u / Math.max(0.25, dur * 0.8)) * text.length));
  const progState = style.highlightColor ? { ...state, revealedText: state?.revealedText || text.slice(0, progChars) } : state;
  const topObj = topStr.trim() ? art(topStr, "b", 65, 626, "sea", { style, params, hostCtx: ctx, state: progState }) : null;
  const heroObj = art(heroStr, "r", heroStr.length <= 6 ? 165 : 115, 566, "brass", {
    style,
    params,
    hostCtx: ctx,
    state: progState
  });
  const gap = 24 * lhMul;
  const totalH = (topObj ? topObj.h + gap : 0) + heroObj.h;
  const topY = topObj ? -totalH / 2 + topObj.h / 2 : 0;
  const heroY = topObj ? totalH / 2 - heroObj.h / 2 : 49 * lhMul;
  if (topObj) {
    group(ctx, 0, topY * shown, () => {
      blit(ctx, topObj);
    }, 0, zoom, zoom, fadeOut);
  }
  if (dt < 0) {
    for (let l = 0; l < 32; l++) {
      const f = 1 - ss((u - 0.15) / Math.max(0.2, burstAt - 0.15));
      const r = (38 + rand(l) * 282) * f;
      const A = l * 0.69 + u * 2;
      dot(ctx, r * Math.cos(A), heroY + 0.62 * r * Math.sin(A), 1 + rand(l + 17) * 2, "#ffe79c");
    }
    spark(ctx, 0, heroY, 9 + 17 * ss(u / Math.max(0.2, burstAt)), "#ffd64c", time * 3);
  } else {
    group(ctx, 0, heroY, () => {
      burst(ctx, dt * 0.72, 192, 326, 14 + j, ["#ffa410", "#ffff89", "#ffc71e", "#ff4c59", "#fff8cf"], 0.65);
      for (const dir of [-1, 1]) {
        group(ctx, 200 * dir, -69, () => burst(ctx, (dt - 0.28) * 1.05, 72, 125, j * 61 + dir, ["#fcbe34", "#fffcf6", "#fa6852"], 0.95));
      }
      for (let i = 0; i < 49; i++) {
        const a = TAU * i / 49;
        const r = rand(i + 13);
        const b = cap((dt - 0.14 - r * 0.18) * 0.84);
        if (!b || b >= 1) continue;
        const h = Math.sin(Math.PI * b);
        const x = Math.cos(a) * (158 + 100 * b + 49 * r);
        const y = Math.sin(a) * (60 + 106 * b + 36 * r);
        if (i % 4 === 0) spark(ctx, x, y, h * 9, "#ffbf22", i + b * 5);
        else seg(ctx, x, y, x - 22 * h * Math.cos(a), y - 14 * h * Math.sin(a), h * 2.4, "#ffea75");
      }
      const s = 0.18 + 0.82 * shown + 0.064 * Math.sin(Math.PI * cap(dt / 0.35));
      group(ctx, 0, 0, () => {
        blit(ctx, heroObj);
        if (dt > 0.25) {
          for (let k = 0; k < 4; k++) {
            const v = cap((dt - k * 0.17 - 0.25) / 0.68);
            spark(ctx, (-0.43 + k * 0.275) * heroObj.w, (k % 2 ? 0.38 : -0.36) * heroObj.h, 19 * Math.sin(Math.PI * v), "#ffbe41", v * 1.8);
          }
        }
      }, 0, s, s * (1 + 0.11 * Math.sin(22 * dt) * Math.exp(-dt * 4)), fadeOut);
    });
  }
  ctx.restore();
}

// vtp-effects/lib/viet-impact-lib.mjs
var TAU2 = 2 * Math.PI;
var cap2 = (x) => Math.max(0, Math.min(1, x));
var ss2 = (x) => {
  const c = cap2(x);
  return c * c * (3 - 2 * c);
};
var out2 = (x) => 1 - (1 - cap2(x)) ** 4;
var mod2 = (n, k) => (n % k + k) % k;
var rand2 = (n) => mod2(Math.sin(n * 71.129 + 96.41) * 4653.735, 1);
var bounce = (time, decay = 10, freq = 30) => time < 0 ? 0 : Math.sin(freq * time) * Math.exp(-decay * time);
var cleanText2 = (s) => String(s || "").replace(/[,.]/g, "");
var upperClean2 = (s) => cleanText2(s).toUpperCase();
var VTP_STANDARD_PARAMS = Object.freeze([
  "font",
  "bold",
  "italic",
  "scale",
  "fs",
  "dx",
  "dy",
  "lh",
  "ls",
  "tc",
  "hc",
  "stroke",
  "box",
  "wrap_w",
  "text"
]);
var STYLES = Object.freeze({
  fire: ["#862023", "#fff9dd", "#9f2325", ["#ffffe0", "#ffeb38", "#ffa311"], 0.033],
  ember: ["#8d123d", "#fff9f5", "#961834", ["#ff6160", "#ef112e", "#bf0527"], 0.02],
  white: ["#511639", "#7b1734", "#691534", ["#ffffff", "#fff0ce"], 0.019],
  honey: ["#502048", "#792449", "#78243a", ["#fffd94", "#ffe331"], 0.035],
  sea: ["#1a225e", "#232059", "#201459", ["#ffffff", "#c5faff"], 0.01],
  pop: ["#352354", "#261248", "#271744", ["#fff56c", "#ffe829", "#ffc914"], 0.024],
  pink: ["#382450", "#211041", "#602059", ["#fff3fe", "#ff58c9", "#fd33ad"], 0.02],
  gold: ["#57200d", "#9f4609", "#ffdb6a", ["#ffffde", "#ffc757", "#ffffe7", "#ffcf46", "#de8312"], 0.05],
  brass: ["#55120c", "#8c260c", "#ffdc65", ["#ffeb83", "#ffe032", "#fff7bf", "#ffb30b"], 0.055],
  wine: ["#6f1034", "#fbffff", "#901233", ["#ff4349", "#d60024"], 0.028],
  mist: ["#192447", "#29326d", "#28285b", ["#ffffea", "#fff7ec"], 0.016],
  quiet: ["#153368", "#122e56", "#ffd974", ["#fffceb", "#fff9dd"], 5e-3],
  water: ["#05276e", "#105587", "#007994", ["#fffbed", "#fcffff", "#65fff3", "#28cef9"], 0.043]
});
var artCache2 = /* @__PURE__ */ new Map();
var stockCache = /* @__PURE__ */ new Map();
function memoSet2(map, key, val, maxEntries = 140) {
  if (map.size >= maxEntries) {
    const firstKey = map.keys().next().value;
    if (firstKey !== void 0) map.delete(firstKey);
  }
  map.set(key, val);
  return val;
}
function saved(key, fn) {
  if (stockCache.has(key)) return stockCache.get(key);
  return memoSet2(stockCache, key, fn(), 100);
}
function makeCanvas2(w, h, hostCtx = null) {
  const cw = Math.max(1, Math.ceil(w));
  const ch = Math.max(1, Math.ceil(h));
  if (typeof globalThis.__vnCreateCanvas === "function") {
    return globalThis.__vnCreateCanvas(cw, ch);
  }
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const el = document.createElement("canvas");
    el.width = cw;
    el.height = ch;
    return el;
  }
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(cw, ch);
  }
  if (hostCtx?.canvas?.constructor) {
    return new hostCtx.canvas.constructor(cw, ch);
  }
  throw new Error("No offscreen canvas constructor available");
}
function off(w, h, drawFn, hostCtx = null) {
  const canv = makeCanvas2(w, h, hostCtx);
  const oc = canv.getContext("2d");
  oc.lineJoin = "round";
  oc.lineCap = "round";
  drawFn(oc);
  return canv;
}
function roundRectPath2(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(Number.isFinite(Number(r)) ? Number(r) : 0, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function hexToRgba2(hex, alpha01 = 1) {
  const clean2 = String(hex || "#000000").replace(/^#/, "");
  const full = clean2.length === 3 ? clean2[0] + clean2[0] + clean2[1] + clean2[1] + clean2[2] + clean2[2] : clean2.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16) || 0;
  const r = n >> 16 & 255;
  const g = n >> 8 & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${cap2(alpha01).toFixed(3)})`;
}
function shadeHex2(hex, delta) {
  const clean2 = String(hex || "#ffffff").replace(/^#/, "");
  const full = clean2.length === 3 ? clean2[0] + clean2[0] + clean2[1] + clean2[1] + clean2[2] + clean2[2] : clean2.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16) || 0;
  const adj = (v) => Math.max(0, Math.min(255, Math.round(v + delta * 255)));
  const r = adj(n >> 16 & 255);
  const g = adj(n >> 8 & 255);
  const b = adj(n & 255);
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}
function group2(ctx, x, y, fn, ang = 0, s = 1, h = s, a = 1) {
  if (a <= 0 || Math.abs(s) <= 1e-3 || Math.abs(h) <= 1e-3) return;
  ctx.save();
  ctx.translate(x, y);
  if (ang) ctx.rotate(ang);
  if (s !== 1 || h !== 1) ctx.scale(s, h);
  ctx.globalAlpha *= cap2(a);
  fn();
  ctx.restore();
}
function grad2(ctx, y, h, ...cols) {
  const g = ctx.createLinearGradient(0, y, 0, h);
  const denom = Math.max(1, cols.length - 1);
  cols.forEach((v, i) => g.addColorStop(i / denom, v));
  return g;
}
function dot2(ctx, x, y, r, col) {
  if (r <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU2);
  ctx.fillStyle = col;
  ctx.fill();
}
function seg2(ctx, x, y, X, Y, l, col) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(X, Y);
  ctx.lineWidth = l;
  ctx.strokeStyle = col;
  ctx.stroke();
}
function box2(ctx, x, y, w, h, r, col) {
  roundRectPath2(ctx, x, y, w, h, r);
  ctx.fillStyle = col;
  ctx.fill();
}
function poly(ctx, a, col) {
  if (!a || !a.length) return;
  ctx.beginPath();
  ctx.moveTo(a[0][0], a[0][1]);
  for (let i = 1; i < a.length; i++) ctx.lineTo(a[i][0], a[i][1]);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
}
function rectclip(ctx, x, y, w, h, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  fn();
  ctx.restore();
}
function metal(ctx, x, y, r, shade = 0) {
  const g = ctx.createRadialGradient(x - r * 0.41, y - r * 0.48, r * 0.04, x, y, r);
  const palettes = [
    ["#fffefd", "#fffdd8", "#fec340", "#90420b", "#ffca60"],
    ["#ffffff", "#fff9e7", "#bcd0ea", "#5c678a", "#fcfcff"],
    ["#fffaf4", "#ff8c9c", "#f81651", "#7c032a", "#ff5b85"]
  ];
  const stops = [0, 0.21, 0.58, 0.86, 1];
  const colors = palettes[shade] || palettes[0];
  colors.forEach((v, i) => g.addColorStop(stops[i], v));
  dot2(ctx, x, y, r, g);
}
function calibrateFontSize2(size, params = null) {
  const s = Number(size) || 80;
  const base = s >= 90 ? Math.round(64 + Math.min(6, (s - 90) * 0.09)) : s >= 60 ? Math.round(52 + (s - 60) / 29 * 8) : Math.round(Math.max(40, Math.min(48, s * 0.84)));
  if (params && Number.isFinite(Number(params.fs)) && Number(params.fs) > 0) {
    const fsFactor = Number(params.fs) * (720 / 1080) / 66;
    return Math.max(14, Math.round(base * fsFactor));
  }
  return base;
}
function resolveRoleFont2(fontKey, style, params) {
  if (style?.isKm) {
    return { family: "Kantumruy Pro", weight: style.fontWeight || 700, fontStyle: style.fontStyle || "normal" };
  }
  const pFont = params?.font ? String(params.font).trim() : "";
  const hasExplicitFont = Boolean(pFont && !["vietimpact", "vietflash", "default"].includes(pFont.toLowerCase()));
  if (hasExplicitFont) {
    return { family: style.fontFamily, weight: style.fontWeight || 700, fontStyle: style.fontStyle || "normal" };
  }
  const boldOpt = params?.bold;
  const isBoldOff = boldOpt === false || boldOpt === 0 || boldOpt === "0";
  const roleMap = {
    r: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    m: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    l: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    a: { family: "Rowdies", weight: isBoldOff ? 400 : 700 },
    b: { family: "Montserrat", weight: isBoldOff ? 400 : 700 },
    c: { family: "Montserrat", weight: isBoldOff ? 400 : 700 },
    s: { family: "Yeseva One", weight: 400 }
  };
  const role = roleMap[fontKey] || roleMap.r;
  return { family: role.family, weight: role.weight, fontStyle: style?.fontStyle || "normal" };
}
function buildSystemFontCss2(style, pxSize, fontKey = "r", params = null) {
  const role = resolveRoleFont2(fontKey, style, params);
  return `${role.fontStyle} ${role.weight} ${Math.max(10, Math.round(pxSize))}px "${role.family}"`;
}
function measureSystemText2(ctx, text, ls) {
  if (!ls || Math.abs(ls) < 0.05) return ctx.measureText(text).width;
  const chars = [...String(text)];
  let w = 0;
  for (let i = 0; i < chars.length; i++) {
    w += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) w += ls;
  }
  return w;
}
function drawSystemTextRun2(ctx, method, text, x, y, ls) {
  if (!ls || Math.abs(ls) < 0.05) {
    ctx[method](text, x, y);
    return;
  }
  const chars = [...String(text)];
  let cx = x;
  for (let i = 0; i < chars.length; i++) {
    ctx[method](chars[i], cx, y);
    cx += ctx.measureText(chars[i]).width + ls;
  }
}
function resolveColors2(style, params, defaultFill, defaultStroke = null, defaultSw = 0) {
  const hasTc = Boolean(params?.tc && String(params.tc).trim());
  const fill = hasTc ? style.textColor : defaultFill;
  const strokeNum = params?.stroke !== void 0 && params?.stroke !== null && params?.stroke !== "" ? Number(params.stroke) : NaN;
  const hasStrokeParam = Number.isFinite(strokeNum) ? strokeNum > 0 : Boolean(params?.stroke);
  const hasStrokeOverride = Boolean(params?.sc || params?.sw !== void 0 || params?.stroke_on !== void 0 || params?.stroke !== void 0);
  const strokeOn = hasStrokeOverride ? params?.stroke_on !== void 0 || params?.sw !== void 0 || params?.sc ? style.strokeOn : hasStrokeParam : Boolean(defaultStroke && defaultSw > 0);
  const strokeCol = (params?.sc ? style.strokeColor : null) || defaultStroke || style.strokeColor;
  const strokeW = hasStrokeOverride ? Number.isFinite(strokeNum) && params?.sw === void 0 ? strokeNum : style.strokeWidth : defaultSw;
  return { fill, strokeOn, strokeCol, strokeW, hasTc };
}
function getHighlightWord(style, state, text) {
  if (!style?.highlightColor) return "";
  if (state?.word?.text && String(state.word.text).trim()) {
    return String(state.word.text).normalize("NFC").trim();
  }
  const rev = state?.revealedText ? String(state.revealedText).normalize("NFC").trim() : "";
  if (rev) {
    const parts = rev.split(/\s+/).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  const words = String(text || "").normalize("NFC").trim().split(/\s+/).filter(Boolean);
  return words.length ? words[Math.floor(words.length / 2)] : "";
}
function wrapSystemText2(ctx, text, maxW, ls, isKm = false) {
  const raw = String(text || "").normalize("NFC").trim();
  if (!raw) return [""];
  const paras = raw.split(/\r?\n/);
  const lines = [];
  for (const para of paras) {
    const p = para.trim();
    if (!p) continue;
    if (measureSystemText2(ctx, p, ls) <= maxW) {
      lines.push(p);
      continue;
    }
    const tokens = isKm && typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("km", { granularity: "word" }).segment(p)].map((s) => s.segment).filter((s) => s.trim()) : p.split(/\s+/).filter(Boolean);
    let cur = "";
    for (const tok of tokens) {
      const cand = cur ? isKm ? cur + tok : cur + " " + tok : tok;
      if (!cur || measureSystemText2(ctx, cand, ls) <= maxW) {
        cur = cand;
      } else {
        lines.push(cur);
        cur = tok;
      }
    }
    if (cur) lines.push(cur);
  }
  return lines.length ? lines : [raw];
}
function art2(t, f, size, maxw, styleName, opts = {}) {
  const { style, params, hostCtx, state } = opts;
  const text = String(t || "").normalize("NFC");
  const wrapPct = params?.wrap_w ? Number(params.wrap_w) : 90;
  const effMaxW = Math.max(120, maxw * (wrapPct / 90));
  const ls = style?.letterSpacing || 0;
  const lhMul = style ? style.lineHeight / Math.max(1, style.fontSize * (style.isKm ? 1.54 : 1.28)) : 1;
  const [defDeep, defOuter, defInner, defColors, depth] = STYLES[styleName] || STYLES.gold;
  const { fill, strokeOn, strokeCol, strokeW, hasTc } = resolveColors2(style, params, null, defOuter, 4);
  const baseFill = hasTc && fill ? fill : null;
  const colors = baseFill ? [shadeHex2(baseFill, 0.28), baseFill, shadeHex2(baseFill, -0.22)] : defColors;
  const outer = strokeOn && (params?.sc || params?.stroke !== void 0 || params?.sw !== void 0) ? strokeCol : defOuter;
  const deep = defDeep;
  const inner = defInner;
  const finalFs = calibrateFontSize2(size, params);
  const fontCss = buildSystemFontCss2(style, finalFs, f, params);
  const revLen = style?.highlightColor && state?.revealedText ? String(state.revealedText).normalize("NFC").trim().length : style?.highlightColor && state?.word?.text ? text.length : 0;
  const k = ["v2", text, fontCss, finalFs, effMaxW.toFixed(0), lhMul.toFixed(2), ls, styleName, colors.join(","), outer, strokeW, style?.highlightColor ?? "", revLen, params?.bold ?? ""].join("|");
  if (artCache2.has(k)) return artCache2.get(k);
  const probe = makeCanvas2(10, 10, hostCtx).getContext("2d");
  probe.font = fontCss;
  const lines = wrapSystemText2(probe, text, effMaxW, ls, style?.isKm);
  const lineWidths = lines.map((ln) => Math.max(10, measureSystemText2(probe, ln, ls)));
  const w = Math.max(...lineWidths, 10);
  const singleH = finalFs * 1.18;
  const lineStep = finalFs * 1.26 * lhMul;
  const h = singleH + (lines.length - 1) * lineStep;
  const res = 1.38;
  const m = 32;
  const v = makeCanvas2(Math.ceil((w + 2 * m) * res), Math.ceil((h + 2 * m) * res), hostCtx);
  const vc = v.getContext("2d");
  vc.font = fontCss;
  vc.textBaseline = "middle";
  vc.textAlign = "left";
  vc.lineJoin = "round";
  vc.lineCap = "round";
  const isBoldOn = params?.bold === true || params?.bold === 1 || params?.bold === "1";
  const boldBoost = isBoldOn ? 1.8 : 0;
  const topY = v.height * 0.5 - (lines.length - 1) * lineStep * res / 2;
  let charPos = 0;
  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    const lw = lineWidths[li];
    const sx = -lw / 2;
    const ly = topY + li * lineStep * res;
    vc.save();
    vc.translate(v.width * 0.5, ly);
    vc.scale(res, res);
    const traceSys = (col, lineW, dy) => {
      vc.save();
      vc.translate(0, dy);
      vc.strokeStyle = col;
      vc.lineWidth = lineW + boldBoost;
      drawSystemTextRun2(vc, "strokeText", ln, sx, 0, ls);
      vc.restore();
    };
    traceSys(deep, finalFs * (styleName === "fire" ? 0.24 : 0.2), Math.max(2, depth * finalFs * 1.1 + 2));
    traceSys(outer, finalFs * (styleName === "fire" ? 0.21 : 0.175), 0);
    if (styleName === "gold" || styleName === "brass") {
      traceSys("#783214", finalFs * 0.115, 1.5);
      traceSys(inner, finalFs * 0.068, 0);
    } else {
      traceSys(inner, finalFs * (styleName === "fire" ? 0.08 : 0.052), 0);
    }
    vc.fillStyle = grad2(vc, -singleH * 0.45, singleH * 0.45, ...colors);
    drawSystemTextRun2(vc, "fillText", ln, sx, 0, ls);
    if (style?.highlightColor && revLen > 0 && charPos < revLen) {
      const hiCount = Math.min(ln.length, Math.max(0, revLen - charPos));
      if (hiCount > 0) {
        vc.fillStyle = style.highlightColor;
        drawSystemTextRun2(vc, "fillText", ln.slice(0, hiCount), sx, 0, ls);
      }
    }
    if (style?.fauxBoldStroke > 0 || isBoldOn && f === "s") {
      vc.lineWidth = Math.max(1.2, style?.fauxBoldStroke || 1.4);
      vc.strokeStyle = colors[0];
      drawSystemTextRun2(vc, "strokeText", ln, sx, 0, ls);
    }
    vc.restore();
    charPos += ln.length + 1;
  }
  const a = { v, w, h, W: v.width / res, H: v.height / res, sh: null, z: 1, lines, finalFs };
  return memoSet2(artCache2, k, a, 80);
}
function blit2(ctx, o, x = 0, y = 0) {
  ctx.drawImage(o.v, x - o.W / 2, y - o.H / 2, o.W, o.H);
}
function stamp(ctx, str, f, size, maxw, x, y, col, stroke = null, th = 0, lim = 900, opts = {}) {
  const { style, params, state } = opts;
  const text = String(str || "").normalize("NFC");
  if (!text) return { lines: [""], maxLineW: 0, totalH: 0, finalFs: 36 };
  const wrapPct = params?.wrap_w ? Number(params.wrap_w) : 90;
  const effMaxW = Math.max(100, maxw * (wrapPct / 90));
  const ls = style?.letterSpacing || 0;
  const lhMul = style ? style.lineHeight / Math.max(1, style.fontSize * (style.isKm ? 1.54 : 1.28)) : 1;
  const { fill, strokeOn, strokeCol, strokeW } = resolveColors2(style, params, col, stroke, th);
  const revLen = style?.highlightColor && state?.revealedText ? String(state.revealedText).normalize("NFC").trim().length : 0;
  const activeWord = getHighlightWord(style, state, text);
  const isSingleChar = [...text].length <= 1;
  const fsFactor = params && Number.isFinite(Number(params.fs)) && Number(params.fs) > 0 ? Number(params.fs) * (720 / 1080) / 80 : 1;
  const finalFs = isSingleChar ? Math.max(24, Math.min(188, Math.round(Math.min(size * 0.78, lim * 0.85) * fsFactor))) : calibrateFontSize2(size, params);
  const fontCss = buildSystemFontCss2(style, finalFs, f, params);
  ctx.save();
  ctx.font = fontCss;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const lines = isSingleChar ? [text] : wrapSystemText2(ctx, text, effMaxW, ls, style?.isKm);
  const lineWidths = lines.map((ln) => measureSystemText2(ctx, ln, ls));
  const lineStep = finalFs * 1.24 * lhMul;
  const topY = y - (lines.length - 1) * lineStep / 2;
  const isBoldOn = params?.bold === true || params?.bold === 1 || params?.bold === "1";
  let charPos = 0;
  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    const totalW = lineWidths[li];
    const startX = x - totalW / 2;
    const ly = topY + li * lineStep;
    if (strokeOn && strokeCol && strokeW > 0) {
      ctx.lineWidth = Math.max(1, strokeW * 1.15);
      ctx.strokeStyle = strokeCol;
      drawSystemTextRun2(ctx, "strokeText", ln, startX, ly, ls);
    }
    ctx.fillStyle = fill;
    drawSystemTextRun2(ctx, "fillText", ln, startX, ly, ls);
    if (style?.fauxBoldStroke > 0 || isBoldOn && f === "s") {
      ctx.lineWidth = Math.max(1.2, style?.fauxBoldStroke || 1.4);
      ctx.strokeStyle = fill;
      drawSystemTextRun2(ctx, "strokeText", ln, startX, ly, ls);
    }
    if (style?.highlightColor) {
      if (revLen > 0 && charPos < revLen) {
        const hiCount = Math.min(ln.length, Math.max(0, revLen - charPos));
        if (hiCount > 0) {
          ctx.fillStyle = style.highlightColor;
          drawSystemTextRun2(ctx, "fillText", ln.slice(0, hiCount), startX, ly, ls);
        }
      } else if (activeWord) {
        const idx = ln.toLowerCase().indexOf(activeWord.toLowerCase());
        if (idx >= 0) {
          const preW = measureSystemText2(ctx, ln.slice(0, idx), ls) + (idx > 0 ? ls : 0);
          ctx.fillStyle = style.highlightColor;
          drawSystemTextRun2(ctx, "fillText", ln.slice(idx, idx + activeWord.length), startX + preW, ly, ls);
        }
      }
    }
    charPos += ln.length + 1;
  }
  ctx.restore();
  return {
    lines,
    maxLineW: Math.max(...lineWidths, 0),
    totalH: finalFs + (lines.length - 1) * lineStep,
    finalFs
  };
}
function splitBalancedLines2(text, targetLines, style) {
  const raw = String(text || "").normalize("NFC").trim();
  if (!raw) return Array(targetLines).fill("");
  const explicit = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (explicit.length >= targetLines) {
    const outLines = explicit.slice(0, targetLines - 1);
    outLines.push(explicit.slice(targetLines - 1).join(" "));
    return outLines;
  }
  if (explicit.length > 1) {
    while (explicit.length < targetLines) explicit.push("");
    return explicit;
  }
  const words = style?.isKm && typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("km", { granularity: "word" }).segment(raw)].map((s) => s.segment.trim()).filter(Boolean) : raw.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    if (targetLines === 3) return ["", words[0] || "", ""];
    const res2 = [words[0] || ""];
    while (res2.length < targetLines) res2.push("");
    return res2;
  }
  if (words.length === 2 && targetLines === 3) {
    return [words[0], words[1], ""];
  }
  const totalChars = words.reduce((a, w) => a + w.length, 0);
  const res = [];
  let cursor = 0;
  for (let l = 0; l < targetLines; l++) {
    if (l === targetLines - 1) {
      res.push(words.slice(cursor).join(style?.isKm ? "" : " "));
      break;
    }
    const remainingLines = targetLines - l;
    const targetLen = words.slice(cursor).reduce((a, w) => a + w.length, 0) / remainingLines;
    let cur = [];
    let len = 0;
    while (cursor < words.length - (remainingLines - 1)) {
      const w = words[cursor];
      if (cur.length > 0 && len + w.length > targetLen * 1.15) break;
      cur.push(w);
      len += w.length;
      cursor++;
    }
    res.push(cur.join(style?.isKm ? "" : " "));
  }
  if (totalChars > 0 && res.length < targetLines) {
    while (res.length < targetLines) res.push("");
  }
  return res;
}
function beginEffect({ ctx, width, height, time, state, params, locale, kit }, defaults = {}, boxDim = { w: 640, h: 320 }) {
  if (!state?.cue) return null;
  const rawText = typeof params?.text === "string" && params.text.trim() ? params.text.trim() : String(state.activeText || "");
  const text = rawText.normalize("NFC");
  if (!text.trim()) return null;
  const style = kit.resolveStyle(params, defaults, { width, locale, text });
  const F = Math.min(width / 720, height / 520);
  const cx = width / 2;
  const cy = height * 0.545;
  const u = Math.max(0, time - state.cue.start);
  const dur = Math.max(0.1, state.cue.end - state.cue.start);
  const rem = Math.max(0, state.cue.end - time);
  const lhMul = style.lineHeight / Math.max(1, style.fontSize * (style.isKm ? 1.54 : 1.28));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(F, F);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (style.boxOn && style.boxOpacity > 0) {
    const bw = boxDim.w * (params?.wrap_w ? Number(params.wrap_w) / 90 : 1);
    const bh = boxDim.h * Math.max(0.7, lhMul);
    const br = Number.isFinite(style.boxRadius) ? style.boxRadius : 18;
    box2(ctx, -bw / 2, -bh / 2, bw, bh, br, hexToRgba2(style.boxColor, style.boxOpacity / 100));
  }
  return { style, text, F, u, dur, rem, lhMul };
}

// vtp-effects/viet-v13.mjs
var meta15 = Object.freeze({
  id: "viet-v13",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_STANDARD_PARAMS
});
function splitFlipRows(str, maxCols = 14) {
  if (!str) return [""];
  if (str.length <= maxCols) return [str];
  const words = str.split(/\s+/).filter(Boolean);
  const rows = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w.slice(0, maxCols);
    } else if (cur.length + 1 + w.length <= maxCols) {
      cur += " " + w;
    } else {
      rows.push(cur);
      cur = w.slice(0, maxCols);
    }
    if (rows.length >= 3) break;
  }
  if (cur && rows.length < 3) rows.push(cur);
  return rows.length ? rows : [str.slice(0, maxCols)];
}
function getWordRanges(rowStr) {
  const ranges = [];
  let i = 0;
  while (i < rowStr.length) {
    if (rowStr[i] === " ") {
      i++;
      continue;
    }
    const start = i;
    while (i < rowStr.length && rowStr[i] !== " ") i++;
    ranges.push({ start, end: i });
  }
  return ranges;
}
function draw15(env) {
  const eff = beginEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 660, h: 190 });
  if (!eff) return;
  const { ctx, state, params, cues } = env;
  const { style, text, u, dur, lhMul } = eff;
  const nowStr = style.isKm ? text.trim() : upperClean2(text);
  const prevCue = state.cueIndex > 0 && Array.isArray(cues) ? cues[state.cueIndex - 1] : null;
  const prevStr = prevCue?.text ? style.isKm ? prevCue.text.trim() : upperClean2(prevCue.text) : "";
  const wrapScale = params?.wrap_w ? Math.max(0.5, Number(params.wrap_w) / 90) : 1;
  const maxCols = Math.max(8, Math.min(14, Math.round(12 * wrapScale)));
  const nowRows = splitFlipRows(nowStr, maxCols);
  const prevRows = splitFlipRows(prevStr, maxCols);
  const rowCount = Math.max(nowRows.length, 1);
  const n = Math.max(10, Math.min(maxCols, Math.max(...nowRows.map((r) => r.length), ...prevRows.map((r) => r.length))));
  const rowScale = rowCount === 1 ? 1 : rowCount === 2 ? 0.84 : 0.72;
  const sy = 119 * rowScale;
  const cw = Math.min(50.6, 620 * wrapScale / n);
  const px = 4 * rowScale;
  const rowGap = 148 * rowScale * lhMul;
  const s = ss2((u - 0.02) / 0.31);
  const rr = (i) => i - (n - 1) / 2;
  const allWordSlots = [];
  for (let r = 0; r < rowCount; r++) {
    for (const rng of getWordRanges(nowRows[r] || "")) {
      allWordSlots.push({ r, start: rng.start, end: rng.end });
    }
  }
  const wordCount = Math.max(1, allWordSlots.length);
  const wordDur = Math.max(0.28, dur / wordCount);
  const activeWordIdx = Math.min(wordCount - 1, Math.floor(u / wordDur));
  const wu = Math.max(0, u - activeWordIdx * wordDur);
  const activeSlot = allWordSlots[activeWordIdx] || null;
  const shake = bounce(u - 0.26, 12, 55) + 0.65 * bounce(wu, 10, 42);
  const tcKey = params?.tc ? style.textColor : "#b0062d";
  const fontKey = `${style.fontCss}|${params?.bold ?? ""}|${params?.font ?? ""}|${params?.fs ?? ""}|${tcKey}|${params?.hc ?? ""}|${params?.sc ?? ""}|${params?.sw ?? ""}|${params?.stroke ?? ""}`;
  function leaf(letter, half, fold, intensity = 1, isActiveWord = false) {
    if (!letter || letter === " ") {
      box2(ctx, -cw / 2 + 1, half < 0 ? -sy / 2 : 0, cw - 2, sy / 2, 0, "#311d37");
      return;
    }
    const key = `fl|${letter}|${fontKey}|${isActiveWord ? 1 : 0}`;
    const v = saved(key, () => off(166, 270, (oc) => {
      box2(oc, 4, 7, 158, 261, 12, "#532410");
      box2(oc, 4, 2, 158, 259, 11, grad2(oc, 0, 255, "#fff8bc", "#ffbc36", "#8e481c", "#f5be68"));
      const bgCols = isActiveWord ? ["#fffef5", "#fff29c", "#ffe152", "#fff9d6"] : ["#fffbe7", "#ffe4a0", "#ffda7d", "#fff6c7"];
      box2(oc, 8, 6, 150, 251, 9, grad2(oc, 0, 262, ...bgCols));
      const letterCol = isActiveWord && style.highlightColor ? style.highlightColor : "#b0062d";
      stamp(oc, letter, "a", 198, 130, 83, 130, letterCol, null, 0, 222, { style, params, state });
      box2(oc, 9, 126, 148, 5, 0, "#80270d45");
      box2(oc, 9, 132, 148, 2, 0, "#fff8d8");
    }, ctx));
    group2(ctx, 0, 0, () => {
      const top = half < 0 ? -sy * 0.5 : 0;
      const w = cw - px;
      ctx.drawImage(v, 0, half < 0 ? 0 : 135, 166, 135, -w / 2, top, w, sy * 0.5);
      if (intensity < 1) {
        box2(ctx, -w / 2, top, w, sy * 0.5, 1, `rgba(89,23,16,${(1 - intensity).toFixed(3)})`);
      }
    }, 0, 1, fold);
  }
  group2(ctx, 0, 6 * shake, () => {
    const span = cw * n + 20;
    const totalH = rowCount * rowGap;
    const topY = -totalH / 2 + rowGap / 2;
    for (let r = 0; r < rowCount; r++) {
      const now = nowRows[r] || "";
      const prev = prevRows[r] || "";
      const ry = topY + r * rowGap;
      group2(ctx, 0, ry, () => {
        const bh = 148 * rowScale;
        box2(ctx, -span / 2, -bh / 2 + 5, span, bh, 15, "#6d310c");
        box2(ctx, -span / 2, -bh / 2, span, bh, 15, grad2(ctx, -85 * rowScale, 85 * rowScale, "#ffe097", "#9d5529", "#ffbc43", "#fff18d"));
        box2(ctx, 4 - span / 2, -bh / 2 + 4, span - 8, bh - 9, 12, "#311d37");
        for (const side of [-1, 1]) {
          for (const vert of [-1, 1]) {
            metal(ctx, (span / 2 - 8) * side, vert * (bh * 0.41), 3);
          }
        }
        for (let i = 0; i < n; i++) {
          const place = (num) => i - Math.floor((n - num) / 2);
          const old = place(prev.length);
          const idx = place(now.length);
          const p = cap2((u - i / n * 0.2 - r * 0.06) / 0.22);
          const A = old >= 0 && old < prev.length ? prev[old] : "";
          const B = idx >= 0 && idx < now.length ? now[idx] : "";
          const offs = rr(i) + ((n - prev.length) % 2 * 0.5 * (1 - s) + (n - now.length) % 2 * 0.5 * s);
          if (!A && !B) continue;
          if (!A && p <= 0 || !B && p >= 1) continue;
          const isWordChar = Boolean(activeSlot && activeSlot.r === r && idx >= activeSlot.start && idx < activeSlot.end);
          const charOffset = isWordChar ? (idx - activeSlot.start) * 0.028 : 0;
          const comboFlip = isWordChar && p === 1 ? cap2((wu - charOffset) / 0.19) : 1;
          const popScale = isWordChar ? 1 + 0.11 * Math.sin(cap2(wu / 0.24) * Math.PI) : 1;
          const x = offs * cw;
          group2(ctx, x, 0, () => {
            if (p < 1) {
              leaf(B, -1, 1, 1, isWordChar);
              leaf(A, 1, 1, 1, isWordChar);
              if (p < 0.5) leaf(A, -1, Math.cos(p * Math.PI), 1 - 0.56 * p * 2, isWordChar);
              else leaf(B, 1, -Math.cos(p * Math.PI), 0.54 + 0.46 * (p - 0.5) * 2, isWordChar);
            } else if (comboFlip < 1) {
              leaf(B, -1, 1, 1, isWordChar);
              leaf(B, 1, 1, 1, false);
              if (comboFlip < 0.5) leaf(B, -1, Math.cos(comboFlip * Math.PI), 1 - 0.56 * comboFlip * 2, false);
              else leaf(B, 1, -Math.cos(comboFlip * Math.PI), 0.54 + 0.46 * (comboFlip - 0.5) * 2, isWordChar);
            } else {
              leaf(B, -1, 1, 1, isWordChar);
              leaf(B, 1, 1, 1, isWordChar);
            }
            if ((p < 0.5 ? A : B).trim()) {
              for (const dir of [-1, 1]) {
                box2(ctx, dir * (cw / 2 - 4) - 2, -6, 4, 12, 1, "#623619");
                box2(ctx, dir * (cw / 2 - 4) - 2, -3, 4, 6, 1, "#ffdc83");
              }
            }
          }, 0, popScale, popScale);
        }
      });
    }
  });
  ctx.restore();
}

// vtp-effects/viet-v14.mjs
var meta16 = Object.freeze({
  id: "viet-v14",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_STANDARD_PARAMS
});
function draw16(env) {
  const eff = beginEffect(env, { weight: 800, sw: 4, strokeOn: true }, { w: 660, h: 400 });
  if (!eff) return;
  const { ctx, time, state, params } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const [a, b, d] = splitBalancedLines2(text, 3, style);
  const exitDur = Math.min(0.32, dur * 0.25);
  const p = out2(u / 0.71);
  const q = rem < exitDur ? ss2((exitDur - rem) / exitDur) : 0;
  const turn = -1.34 * (1 - p) + q * 1.32;
  const drift = bounce(u - 0.45, 4, 11) * 0.18;
  const r = out2((u - 0.21) / 0.47);
  const heroObj = b.trim() ? art2(cleanText2(b), "s", 93, 500, "gold", { style, params, hostCtx: ctx, state }) : null;
  const extraHalfH = heroObj ? Math.max(0, (heroObj.h - 68) * 0.52) : 0;
  function necklace(sign) {
    const pts = [];
    for (let i = 0; i < 29; i++) {
      const n = i / 28;
      const angle = (n - 0.5) * 2.72 + 0.02 * Math.sin(time * 2);
      const x = 310 * Math.sin(angle);
      const y = sign * ((185 + extraHalfH) * Math.cos(angle) * lhMul + 11);
      const amt = cap2((u - n * 0.28 - 0.02) / 0.51);
      const k = out2(amt) * (1 - q);
      const dx = (1 - k) * sign * 125;
      const dy = 31 * Math.sin(n * 9 + u * 11) * (1 - 0.76 * k) + 12 * drift;
      pts.push([x * k + dx, (y + dy) * (0.25 + 0.75 * k), k]);
    }
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i > 0) seg2(ctx, pts[i - 1][0], pts[i - 1][1], x, y, 2, "#e8b95e");
      const pulse = Math.max(0, 1 - Math.abs((u * 0.47 - (sign === 1 ? 0.38 : 0)) * 28 - i) * 0.65);
      metal(ctx, x, y, (i % 7 ? 6 : 10) + pulse * 5, i % 7 ? 1 : 2);
    }
  }
  group2(ctx, 0, 0, () => {
    necklace(1);
    necklace(-1);
  }, drift, 1, 1, p * (1 - q));
  function arc(s, sign, tLocal) {
    const str = cleanText2(s).trim();
    if (!str) return;
    const wrapPct = params?.wrap_w ? Number(params.wrap_w) : 90;
    const maxArcW = 431 * (wrapPct / 90);
    const { fill, strokeOn, strokeCol, strokeW } = resolveColors2(style, params, "#fffadc", "#4c1642", 7.3);
    if (!style.isKm) {
      const fs = calibrateFontSize2(58, params);
      const role = resolveRoleFont2("m", style, params);
      const ls = style.letterSpacing || 0;
      const bend = 184e-5;
      const hiCol = style?.highlightColor || null;
      ctx.save();
      ctx.font = `${role.fontStyle} ${role.weight} ${fs}px "${role.family}"`;
      const chars = [...str];
      const widths = chars.map((ch) => ctx.measureText(ch).width + ls);
      const totalW = widths.reduce((acc, w) => acc + w, 0);
      const fitScale = totalW > maxArcW ? maxArcW / totalW : 1;
      ctx.restore();
      group2(ctx, 0, 0, () => {
        let curX = -(totalW * fitScale) / 2;
        for (let ci = 0; ci < chars.length; ci++) {
          const ch = chars[ci];
          const cw = widths[ci] * fitScale;
          const X = curX + cw * 0.5;
          curX += cw;
          const x = Math.sin(X * bend) / bend;
          const y = sign * ((112 + extraHalfH) * lhMul - (1 - Math.cos(X * bend)) / bend);
          group2(ctx, x, y, () => {
            ctx.font = `${role.fontStyle} ${role.weight} ${Math.round(fs * fitScale)}px "${role.family}"`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineJoin = "round";
            ctx.lineCap = "round";
            if (strokeOn && strokeCol && strokeW > 0) {
              ctx.strokeStyle = strokeCol;
              ctx.lineWidth = Math.max(3, strokeW * 1.15);
              ctx.strokeText(ch, 0, 0);
            }
            ctx.fillStyle = hiCol && ci >= Math.floor(chars.length / 2) ? hiCol : fill;
            ctx.fillText(ch, 0, 0);
          }, -sign * X * bend, 1, 1);
        }
      }, sign * (1 - out2(tLocal / 0.62)) * 1.52 + drift * 0.45 + sign * q, 1, 1, ss2(tLocal / 0.32) * (1 - q));
    } else {
      group2(ctx, 0, 0, () => {
        stamp(ctx, str, "m", 58, maxArcW, 0, sign * (108 + extraHalfH) * lhMul, fill, strokeCol, Math.max(2, strokeW), 900, { style, params, state });
      }, sign * (1 - out2(tLocal / 0.62)) * 1.52 + drift * 0.45 + sign * q, 1, 1, ss2(tLocal / 0.32) * (1 - q));
    }
  }
  arc(a, -1, u);
  arc(d, 1, Math.max(0, u - 0.35));
  if (heroObj) {
    group2(ctx, 0, 0, () => {
      ctx.drawImage(heroObj.v, -heroObj.W / 2, -heroObj.H / 2, heroObj.W, heroObj.H);
    }, turn * 0.4, 1, 1, (1 - q) * r);
  }
  ctx.restore();
}

// vtp-effects/viet-v15.mjs
var meta17 = Object.freeze({
  id: "viet-v15",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_STANDARD_PARAMS
});
function draw17(env) {
  const eff = beginEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 680, h: 320 });
  if (!eff) return;
  const { ctx, time, params, state } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const img = art2(text, "m", 113, 581, "water", { style, params, hostCtx: ctx, state });
  const fsFactor = params && Number.isFinite(Number(params.fs)) && Number(params.fs) > 0 ? Number(params.fs) * (720 / 1080) / 80 : 1;
  const splashScale = Math.max(0.85, Math.min(2.4, Math.max(fsFactor, img.h / 80)));
  const wSpan = Math.min(355, Math.max(316, img.w * 0.56 + 48 * splashScale));
  const spriteW = Math.max(720, Math.ceil(img.W + 80));
  const halfW = spriteW / 2;
  const spriteH = Math.max(320, Math.ceil(img.H + 120 * splashScale));
  const halfH = spriteH / 2;
  const lip = (44 + Math.max(0, (img.h - 110) * 0.35)) * lhMul;
  const waveAmp = Math.min(1.8, Math.max(0.85, splashScale));
  const waveX = (x, v) => waveAmp * (8 * Math.sin(x * 0.018 + v * 8) + 4 * Math.sin(x * 0.057 - v * 6) + 2 * Math.cos(x * 0.021 - v * 12));
  const pool = ctx.createLinearGradient(0, lip - 3, 0, lip + 140 * splashScale);
  pool.addColorStop(0, "#19dffe7d");
  pool.addColorStop(0.48, "#038bde44");
  pool.addColorStop(1, "#2048ba00");
  ctx.save();
  ctx.beginPath();
  for (let x = -wSpan; x <= wSpan; x += 3) ctx.lineTo(x, lip + waveX(x, time));
  ctx.lineTo(wSpan, lip + 136 * splashScale);
  ctx.lineTo(-wSpan, lip + 136 * splashScale);
  ctx.closePath();
  ctx.fillStyle = pool;
  ctx.fill();
  ctx.restore();
  const exitDur = Math.min(0.18, dur * 0.2);
  const rise = out2(u / 0.42);
  const drop = rem < exitDur ? ss2((exitDur - rem) / exitDur) : 0;
  const pos = lip - 33 * splashScale - img.h * 0.5 + (1 - rise + drop) * (img.h + 53 * splashScale) - 23 * splashScale * bounce(u - 0.12, 5, 15);
  const spriteKey = `pond|${spriteW}|${spriteH}|${text}|${style.fontCss}|${params?.fs ?? ""}|${params?.tc ?? ""}|${params?.hc ?? ""}|${params?.sc ?? ""}|${params?.sw ?? ""}|${params?.stroke ?? ""}|${params?.bold ?? ""}|${params?.wrap_w ?? ""}|${params?.ls ?? ""}`;
  const sprite = saved(spriteKey, () => off(spriteW, spriteH, (oc) => blit2(oc, img, halfW, halfH), ctx));
  for (let x = -halfW; x < halfW; x += 4) {
    const crest = waveX(x, time);
    const dy = pos + (1 - rise + drop) * crest * 2;
    const cut = Math.min(spriteH, halfH + lip + crest - dy);
    if (cut > 0) {
      ctx.drawImage(sprite, x + halfW, 0, 4, cut, x, dy - halfH, 4.5, cut);
    }
  }
  const refRows = Math.round(106 * splashScale);
  for (let row = 0; row < refRows; row += 2) {
    const g = row / refRows;
    const dx = (1 + g * 8) * Math.sin(row * 0.32 + time * 10) + 9 * Math.sin(row * 0.127 - time * 6);
    const atY = halfH + lip - row * 1.36 - pos;
    if (atY <= 2 || atY > spriteH - 2) continue;
    ctx.save();
    ctx.globalAlpha *= 0.63 * (1 - g) ** 1.2 * (0.82 + 0.18 * Math.sin(time * 7 + row));
    ctx.drawImage(sprite, 0, atY, spriteW, 2.7, dx - halfW, lip + row + 2, spriteW, 2.4);
    ctx.restore();
  }
  for (let i = 0; i < 63; i++) {
    const y = lip + (i / 63) ** 1.3 * 110 * splashScale;
    const x = (rand2(i * 17) - 0.5) * (wSpan * 1.8);
    const f = 0.5 + 0.5 * Math.sin(i * 25 + time * 6);
    group2(ctx, x, y, () => seg2(ctx, -23 * f * splashScale, 0, 23 * f * splashScale, 0, (0.8 + 1.5 * f) * Math.min(1.6, splashScale), "#92fafb"), 0, 1, 1, f * (1 - i / 64));
  }
  for (const side of [-1, 1]) {
    for (let h = 0; h < 3; h++) {
      const r = cap2((u - h * 0.048 - 0.01) / 0.55);
      const A = Math.sin(r * Math.PI);
      const height = A * (167 - h * 42) * splashScale;
      if (A < 0.015) continue;
      group2(ctx, 0, lip + 6, () => {
        ctx.scale(side, 1);
        const base = (111 + h * 48 + 22 * r) * Math.max(1, img.w / 460);
        const end = base + (64 * A + r * 19) * splashScale;
        const dx = (48 + 7 * h) * splashScale;
        ctx.beginPath();
        ctx.moveTo(base - 65 * splashScale, 2);
        ctx.bezierCurveTo(base + 20 * splashScale, -4, end - 62 * splashScale, -height * 0.72, end, -height);
        ctx.bezierCurveTo(end + 10 * splashScale, -height * 1.07, end + dx * 0.77, -height * 0.74, end + dx, -height * 0.9);
        ctx.bezierCurveTo(end + dx * 0.7, -height * 0.62, end - 7 * splashScale, -height * 0.98, base + 38 * splashScale, -height * 0.12);
        ctx.quadraticCurveTo(base + 36 * splashScale, -6, base + 86 * splashScale, 0);
        ctx.fillStyle = grad2(ctx, -height, 6, "#edffff", "#4edfffbe", "#008edf85", "#00bbdd12");
        ctx.fill();
        ctx.strokeStyle = "#adfaff";
        ctx.lineWidth = 1.2 * Math.min(1.6, splashScale);
        ctx.stroke();
      }, 0, 1, 1, A * 0.78);
    }
  }
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let x = -wSpan; x <= wSpan; x += 3) {
      const py = lip + waveX(x, time) + Math.sin(0.05 * x + time * 6) * k * 3 + k * 4;
      if (x === -wSpan) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = ["#edffff", "#46fbed", "#1ea6fb"][k];
    ctx.lineWidth = (2.4 - k * 0.53) * Math.min(1.6, splashScale);
    ctx.stroke();
  }
  for (let i = 0; i < 88; i++) {
    const a = rand2(i + 8);
    const v = cap2((u - 0.036 - 0.16 * rand2(i + 17)) / (0.42 + 0.5 * a));
    const h = Math.sin(Math.PI * v);
    if (h <= 1e-3) continue;
    const side = i % 2 ? 1 : -1;
    const xBase = Math.max(12, img.w * 0.18);
    const X = (xBase + (rand2(i) * 195 + 89 * v) * splashScale) * side;
    const Y = lip + waveX(X, time) - (28 + 155 * a) * h * splashScale;
    if (Math.abs(X) < img.w * 0.5 && Y > pos - img.h * 0.6 && Y < pos + img.h * 0.6) continue;
    const size = (0.8 + a * 2.8) * (0.35 + 0.65 * h) * splashScale;
    group2(ctx, X, Y, () => {
      dot2(ctx, 0, 0, size, "#5cdcfe");
      dot2(ctx, -size * 0.25, -size * 0.4, size * 0.47, "#ffffff");
    }, side * 0.43, 1, 1 + Math.abs(0.5 - v) * 2, 0.55 + 0.45 * h);
  }
  ctx.restore();
}

// vtp-effects/viet-v16.mjs
var meta18 = Object.freeze({
  id: "viet-v16",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_STANDARD_PARAMS
});
function draw18(env) {
  const eff = beginEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 680, h: 420 });
  if (!eff) return;
  const { ctx, time, state, params, cues } = env;
  const { style, text, u, lhMul } = eff;
  const curLines = splitBalancedLines2(text, 3, style);
  const prevCue = state.cueIndex > 0 && Array.isArray(cues) ? cues[state.cueIndex - 1] : null;
  const prevLines = prevCue?.text ? splitBalancedLines2(prevCue.text, 3, style) : ["", "", ""];
  const tints = ["#ffdb25", "#ed1841", "#fefcf0"];
  const textCols = ["#c00330", "#ffffeb", "#104797"];
  const angles = [-0.061, 0.042, -0.03];
  const styleKey = `${style.fontCss}|${params?.fs ?? ""}|${params?.tc ?? ""}|${params?.hc ?? ""}|${params?.sc ?? ""}|${params?.sw ?? ""}|${params?.stroke ?? ""}|${params?.bold ?? ""}|${params?.font ?? ""}|${params?.wrap_w ?? ""}|${params?.ls ?? ""}|${lhMul.toFixed(2)}`;
  function sticker(word, k) {
    const f = k === 1 ? "m" : "r";
    const label = style.isKm ? word.trim() : upperClean2(word);
    const key = `rip|${k}|${label}|${styleKey}`;
    return saved(key, () => {
      const wrapPct = params?.wrap_w ? Number(params.wrap_w) : 90;
      const effMaxW = Math.max(160, 550 * (wrapPct / 90));
      const measured = label ? stamp(ctx, label, f, 64, effMaxW, 0, -99999, textCols[k], null, 0, 900, { style, params, state }) : { maxLineW: 160, totalH: 50 };
      const w = Math.max(200, Math.min(650, measured.maxLineW + 84));
      const halfH = Math.max(55, Math.ceil(measured.totalH / 2 + 22));
      const ch = halfH * 2 + 52;
      const cy = ch / 2;
      const canv = off(700, ch, (oc) => {
        if (!label) return;
        oc.translate(350, cy);
        const a = [];
        for (let i = 0; i <= 75; i++) a.push([-w / 2 + w * (i / 75), -halfH + rand2(i + k * 76) * 7]);
        for (let i = 0; i < 14; i++) a.push([w / 2 - 8 * rand2(i * 17), -halfH + 5 + i / 13 * (halfH * 2 - 8)]);
        for (let i = 0; i <= 75; i++) a.push([w / 2 - w * (i / 75), halfH - 3 - rand2(i + k * 91) * 8]);
        for (let i = 0; i < 14; i++) a.push([-w / 2 + 8 * rand2(i + 15), halfH - 3 - i / 13 * (halfH * 2 - 8)]);
        group2(oc, 1, 7, () => poly(oc, a, "#5e1032ab"));
        poly(oc, a, "#fff6cf");
        oc.save();
        oc.beginPath();
        oc.moveTo(a[0][0], a[0][1]);
        for (let i = 1; i < a.length; i++) oc.lineTo(a[i][0], a[i][1]);
        oc.closePath();
        oc.clip();
        oc.translate(k === 1 ? 4 : -5, -5);
        poly(oc, a, tints[k]);
        for (let i = 0; i < 2400; i++) {
          dot2(oc, rand2(i * 7) * 650 - 325, rand2(i - 3) * (halfH * 2) - halfH, rand2(i) * 1.5, "#70261620");
        }
        oc.restore();
        stamp(oc, label, f, 64, effMaxW, 0, -3, textCols[k], null, 0, 900, { style, params, state });
      }, ctx);
      return { canv, ch, cy };
    });
  }
  const rowStickers = [];
  for (let k = 0; k < 3; k++) {
    const curWord = curLines[k] || "";
    const oldWord = prevLines[k] || "";
    if (!curWord && !oldWord) {
      rowStickers.push(null);
    } else {
      const old = sticker(oldWord, k);
      const current = sticker(curWord, k);
      rowStickers.push({ old, current, maxH: Math.max(old.ch, current.ch) });
    }
  }
  const activeHs = rowStickers.filter(Boolean).map((s) => s.maxH - 40);
  const stepY = Math.max(119, (activeHs.length ? Math.max(...activeHs) : 110) + 14) * lhMul;
  for (let k = 0; k < 3; k++) {
    const entry = rowStickers[k];
    if (!entry) continue;
    const { old, current } = entry;
    const dt = u - 0.135 * k;
    const dir = k === 1 ? -1 : 1;
    const f = ss2(dt / 0.48);
    const y = (k - 1) * stepY;
    const ang = angles[k] + Math.sin(u * 3 + k) * 0.014;
    const ch = current.ch;
    const cy = current.cy;
    group2(ctx, 6 * Math.sin(time * TAU2 / 3 + k), y, () => {
      if (f <= 0) {
        ctx.drawImage(old.canv, -350, -old.cy);
        return;
      }
      if (f >= 1) {
        ctx.drawImage(current.canv, -350, -cy);
        return;
      }
      const bound = dir * (f * 742 - 371);
      rectclip(ctx, dir > 0 ? -355 : bound, -cy - 3, dir > 0 ? bound + 358 : 355 - bound, ch + 6, () => {
        ctx.drawImage(current.canv, -350, -cy);
      });
      const edge = dir * (f * 742 - 371);
      const points = [];
      const steps = 35;
      for (let r = 0; r < steps; r++) {
        points.push([edge + dir * ((r - 17) * 0.78 + rand2(r * 143 + Math.floor(36 * f)) * 11), -cy + r / (steps - 1) * ch]);
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dir * 360, -cy - 4);
      for (const p of points) ctx.lineTo(p[0], p[1]);
      ctx.lineTo(dir * 360, cy + 4);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(old.canv, -350, -old.cy);
      ctx.restore();
      const w = Math.sin(f * Math.PI) * 79;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let n = 1; n < points.length; n++) ctx.lineTo(points[n][0], points[n][1]);
      for (let n = points.length - 1; n >= 0; n--) {
        ctx.lineTo(points[n][0] - dir * w * (0.8 + points[n][1] * 2e-3), points[n][1]);
      }
      ctx.closePath();
      ctx.clip();
      const g = ctx.createLinearGradient(edge - dir * w, -15, edge, 0);
      ["#b48b5e", "#fffdf0", "#fff1d2", "#c3a57e"].forEach((v, i) => g.addColorStop(i / 3, v));
      ctx.fillStyle = g;
      ctx.fillRect(-360, -cy + 16, 720, ch - 32);
      ctx.restore();
      for (let n = 0; n < 19; n++) {
        const a = rand2(n * 7 + 23);
        group2(ctx, edge - dir * rand2(n + 6) * 102, (a - 0.5) * ch, () => {
          poly(ctx, [[0, -3], [9, 0], [-4, 7]], n % 2 ? "#ffdc6d" : "#fffde1");
        }, n + f * 12, 1, 1, Math.sin(f * Math.PI));
      }
    }, ang + 0.045 * bounce(dt - 0.4, 15, 35), 1, 1);
  }
  ctx.restore();
}

// vtp-effects/viet-v17.mjs
var meta19 = Object.freeze({
  id: "viet-v17",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_STANDARD_PARAMS
});
function draw19(env) {
  const eff = beginEffect(env, { weight: 800, sw: 0, strokeOn: false }, { w: 680, h: 360 });
  if (!eff) return;
  const { ctx, state, params } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const halves = splitBalancedLines2(text, 2, style);
  const topLines = splitBalancedLines2(halves[0] || text, 2, style);
  const botText = halves[1] && halves[1].trim() ? halves[1] : halves[0];
  const botLines = splitBalancedLines2(botText, 2, style);
  const respStart = Math.min(0.55, dur * 0.25);
  const exitStart = Math.min(0.35, dur * 0.2);
  const st = out2((u - respStart) / 0.28);
  const knock = bounce(u - (respStart + 0.25), 10, 46);
  function piece(leader, main, entry, exit) {
    if (entry < 0) return;
    const sign = leader ? -1 : 1;
    const arrive = cap2(entry / 0.29);
    const leave = exit > 0 ? ss2(exit / 0.31) : 0;
    const recoil = bounce(entry - 0.29, 10, 36);
    const drift = (1 - arrive) ** 3 * 612 - 17 * recoil + leave * 594;
    const z = leader ? 1 - 0.19 * st : 1;
    const w = 576;
    const tilted = -0.066 * sign;
    const a = main[0] || "";
    const b = main[1] || "";
    const edge = leader ? "#adf4f6" : "#fffdbb";
    const bc = leader ? ["#0263da", "#063491"] : ["#fb1749", "#ae0038"];
    const mA = a.trim() ? stamp(ctx, a, "b", 56, 458, 0, -99999, "#fffef5", null, 0, 900, { style, params, state }) : { totalH: 0 };
    const mB = b.trim() ? stamp(ctx, b, "c", 69, 482, 0, -99999, "#fff395", null, 0, 900, { style, params, state }) : { totalH: 0 };
    const innerGap = a.trim() && b.trim() ? 14 * lhMul : 0;
    const contentH = mA.totalH + innerGap + mB.totalH;
    const h = Math.max(145, contentH + 38);
    const y = leader ? -(h * 0.5 + 16 * lhMul) - 22 * st : h * 0.5 + 18 * lhMul;
    group2(ctx, sign * (35 + drift) + knock * 7, y + knock * 4, () => {
      for (let k = 0; k < 3; k++) {
        const width = w - k * 9;
        const hh = h - 7 * k;
        const r = width / 2;
        poly(
          ctx,
          [[-r + sign * 21, -hh / 2], [r + sign * 21, -hh / 2], [r - sign * 21, hh / 2], [-r - sign * 21, hh / 2]],
          k === 0 ? edge : k === 1 ? bc[1] : grad2(ctx, -hh / 2, hh / 2, ...bc)
        );
      }
      const x = sign * 279;
      for (let k = 0; k < 3; k++) {
        seg2(ctx, x + sign * (11 + k * 9), -h * 0.41, x + sign * (-23 + k * 9), h * 0.41, k === 0 ? 4 : 2, edge);
      }
      if (b.trim() && a.trim()) {
        const ay = -contentH / 2 + mA.totalH / 2;
        const by = contentH / 2 - mB.totalH / 2;
        stamp(ctx, a, "b", 56, 458, 0, ay, "#fffef5", null, 0, 900, { style, params, state });
        stamp(ctx, b, "c", 69, 482, 0, by, leader ? "#fff395" : "#fffb71", null, 0, 900, { style, params, state });
      } else {
        stamp(ctx, a || b, "c", 74, 482, 0, 0, leader ? "#fff395" : "#fffb71", null, 0, 900, { style, params, state });
      }
    }, tilted * (1 - arrive) + 0.02 * recoil, z, z, ss2(entry / 0.1) * (1 - leave));
  }
  piece(true, topLines, u, exitStart - rem);
  piece(false, botLines, u - respStart, exitStart - rem);
  if (u > respStart - 0.08 && rem > 0.08) {
    const f = out2((u - (respStart - 0.08)) / 0.32);
    const sh = 1 + 0.27 * bounce(u - (respStart + 0.16));
    const fadeOut = rem < 0.22 ? 1 - ss2((0.22 - rem) / 0.22) : 1;
    group2(ctx, 0, -5, () => {
      for (const s of [-1, 1]) {
        const l = 255 * ss2((u - (respStart + 0.15)) / 0.25);
        poly(ctx, [[0, -3], [s * l, 0], [0, 3]], "#ffe273");
      }
      group2(ctx, 0, 0, () => {
        box2(ctx, -22, -22, 44, 44, 6, "#fff5c9");
        box2(ctx, -18, -18, 36, 36, 5, "#d48414");
      }, Math.PI / 4);
      box2(ctx, -2.7, -15, 5.4, 30, 1, "#fff9df");
      box2(ctx, -10, -7, 20, 5.2, 1, "#fff9df");
    }, (f - 1) * Math.PI, sh * f, sh * f, fadeOut);
  }
  ctx.restore();
}

// vtp-effects/viet-v18.mjs
var meta20 = Object.freeze({
  id: "viet-v18",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: VTP_STANDARD_PARAMS
});
function draw20(env) {
  const eff = beginEffect(env, { weight: 700, sw: 3, strokeOn: true }, { w: 660, h: 420 });
  if (!eff) return;
  const { ctx, state, params } = env;
  const { style, text, u, dur, rem, lhMul } = eff;
  const idx = state.cueIndex % 4;
  const [a, b, d] = splitBalancedLines2(text, 3, style);
  const key = `pane|${idx}|${a}|${b}|${d}|${style.fontCss}|${params?.fs ?? ""}|${params?.tc ?? ""}|${params?.hc ?? ""}|${params?.sc ?? ""}|${params?.sw ?? ""}|${params?.stroke ?? ""}|${params?.bold ?? ""}|${params?.font ?? ""}|${params?.wrap_w ?? ""}|${params?.ls ?? ""}|${lhMul.toFixed(2)}`;
  const built = saved(key, () => {
    const mA = a.trim() ? stamp(ctx, a, "s", 53, 460, 0, -99999, "#fffbe7", "#391841", 3, 55, { style, params, state }) : { totalH: 0 };
    const mB = b.trim() ? stamp(ctx, b, "s", 52, 460, 0, -99999, "#fffbe7", "#391841", 3, 56, { style, params, state }) : { totalH: 0 };
    const mD = d.trim() ? stamp(ctx, d, "s", 74, 480, 0, -99999, "#ffdf7e", "#471e35", 4, 73, { style, params, state }) : { totalH: 0 };
    const blocks = [
      a.trim() ? { txt: a, sz: 53, mw: 460, col: "#fffbe7", sc: "#391841", sw: 3, lim: 55, h: mA.totalH } : null,
      b.trim() ? { txt: b, sz: 52, mw: 460, col: "#fffbe7", sc: "#391841", sw: 3, lim: 56, h: mB.totalH } : null,
      d.trim() ? { txt: d, sz: 74, mw: 480, col: "#ffdf7e", sc: "#471e35", sw: 4, lim: 73, h: mD.totalH } : null
    ].filter(Boolean);
    const blkGap = 14 * lhMul;
    const totalBlkH = blocks.reduce((acc, blk) => acc + blk.h, 0) + Math.max(0, blocks.length - 1) * blkGap;
    const half2 = Math.ceil(Math.max(0, totalBlkH - 204) / 2);
    const designH2 = 370 + half2 * 2;
    const offH2 = designH2 * 2;
    const gemTop2 = -66 - half2;
    const gemBot = 142 + half2;
    const gemCount2 = Math.max(9, Math.round((gemBot - gemTop2) / 26) + 1);
    const gemStep2 = gemCount2 > 1 ? (gemBot - gemTop2) / (gemCount2 - 1) : 26;
    const panel2 = off(1200, offH2, (oc) => {
      oc.translate(600, offH2 / 2);
      oc.scale(2, 2);
      const palettes = [
        ["#0068ad", "#074684", "#132859"],
        ["#b52e62", "#791646", "#381450"],
        ["#008988", "#135169", "#122442"],
        ["#346ed7", "#432a90", "#301655"]
      ];
      const color = palettes[idx];
      const rim = grad2(oc, -178 - half2, 178 + half2, "#ffe399", "#ab631d", "#ffefad", "#e99c27", "#fff5b8");
      function top(e, clr) {
        const w = 295 - e;
        oc.beginPath();
        oc.moveTo(-w, 168 + half2 - e);
        oc.lineTo(-w, -59 - half2);
        oc.bezierCurveTo(-w, -134 - half2 + e, -153, -145 - half2 + e, 0, -179 - half2 + e);
        oc.bezierCurveTo(153, -145 - half2 + e, w, -134 - half2 + e, w, -59 - half2);
        oc.lineTo(w, 168 + half2 - e);
        oc.lineTo(0, 181 + half2 - e);
        oc.closePath();
        oc.fillStyle = clr;
        oc.fill();
      }
      top(0, rim);
      top(5, "#562921");
      top(7, rim);
      top(10, grad2(oc, -177 - half2, 172 + half2, ...color));
      oc.save();
      oc.clip();
      for (let n = 0; n < 44; n++) {
        const ang = n * TAU2 / 44;
        const r = 490 + half2;
        poly(
          oc,
          [[0, -114 - half2], [r * Math.cos(ang), -114 - half2 + r * Math.sin(ang)], [r * Math.cos(ang + 0.145), -114 - half2 + r * Math.sin(ang + 0.145)]],
          n % 2 ? "#ffa25314" : "#fffdf40d"
        );
      }
      for (const side of [-1, 1]) {
        for (let n = 0; n < gemCount2; n++) {
          const x = side * 270;
          const y = gemTop2 + n * gemStep2;
          poly(oc, [[x, y - 12], [x + 10, y], [x, y + 12], [x - 10, y]], "#f5c065");
          poly(oc, [[x, y - 9], [x + 7, y], [x, y + 9], [x - 7, y]], ["#db2951", "#05ab9d", "#3992ff", "#fff98c"][n % 4]);
        }
      }
      oc.restore();
      group2(oc, 0, -130 - half2, () => {
        for (let k = 0; k < 8; k++) {
          group2(oc, 0, 0, () => {
            oc.beginPath();
            oc.ellipse(0, 20, 7.5, 14, 0, 0, TAU2);
            oc.fillStyle = ["#e3204d", "#0e94b2"][k % 2];
            oc.fill();
            oc.lineWidth = 1.5;
            oc.strokeStyle = "#ffd779";
            oc.stroke();
          }, k * TAU2 / 8);
        }
        dot2(oc, 0, 0, 18, "#ffd779");
        dot2(oc, 0, 0, 16, "#122555");
        box2(oc, -2, -12, 4, 25, 1, "#ffe6a1");
        box2(oc, -8, -6, 16, 4, 1, "#ffe6a1");
      });
      const safeTop = -80 - half2;
      const safeBot = 128 + half2;
      let curY = (safeTop + safeBot) / 2 - totalBlkH / 2;
      for (const blk of blocks) {
        stamp(oc, blk.txt, "s", blk.sz, blk.mw, 0, curY + blk.h / 2, blk.col, blk.sc, blk.sw, blk.lim, { style, params, state });
        curY += blk.h + blkGap;
      }
      for (const e of [-1, 1]) seg2(oc, e * 14, 144 + half2, e * 179, 144 + half2, 1.6, "#f8ca67");
      metal(oc, 0, 144 + half2, 6);
    }, ctx);
    return { panel: panel2, half: half2, designH: designH2, offH: offH2, gemTop: gemTop2, gemCount: gemCount2, gemStep: gemStep2 };
  });
  const { panel, half, designH, offH, gemTop, gemCount, gemStep } = built;
  const exitDur = Math.min(0.46, dur * 0.25);
  const open = ss2(u / 0.65);
  const shut = rem < exitDur ? ss2((exitDur - rem) / exitDur) : 0;
  const tap = bounce(u - 0.52, 6, 25);
  const phase = cap2(open - shut);
  const radiance = Math.sin(phase * Math.PI);
  group2(ctx, 0, 0, () => {
    const light = ctx.createRadialGradient(0, 0, 5, 0, 0, 223 + half);
    light.addColorStop(0, "#fffbc2");
    light.addColorStop(0.38, "#ffb63484");
    light.addColorStop(1, "#ff851100");
    box2(ctx, -230 - half, -230 - half, 460 + half * 2, 460 + half * 2, 0, light);
  }, 0, 1, 0.92, radiance);
  group2(ctx, 0, 4 + 12 * tap, () => {
    const units = 4;
    const w = 75;
    for (const dir of [-1, 1]) {
      let X = 0;
      let z = 0;
      for (let k = 0; k < units; k++) {
        const tilt = 1.53 * (1 - ss2((phase - k * 0.065) / 0.805)) + 0.19 * tap;
        const rise = Math.sin(tilt) * (k % 2 ? -1 : 1) * w;
        const endX = X + w * Math.cos(tilt);
        const nextZ = z + rise;
        const depth = (v) => 1 / (1 + v / 425);
        const x0 = dir * X * depth(z);
        const x1 = dir * endX * depth(nextZ);
        const n = Math.abs(tilt) > 0.02 ? 28 : 1;
        for (let i = 0; i < n; i++) {
          const r = i / n;
          const s = (i + 1) / n;
          const D = depth(z + rise * (r + s) * 0.5);
          const l = x0 + (x1 - x0) * r;
          const m = x0 + (x1 - x0) * s;
          ctx.drawImage(
            panel,
            600 + dir * 2 * w * (k + (dir > 0 ? r : s)),
            0,
            2 * w / n,
            offH,
            Math.min(l, m),
            -(designH / 2) * D,
            Math.abs(l - m) + 0.58,
            designH * D
          );
        }
        const shadow = k % 2 === 0 === (dir === 1);
        group2(
          ctx,
          0,
          0,
          () => poly(ctx, [[x0, (-163 - half) * depth(z)], [x1, (-150 - half) * depth(nextZ)], [x1, (158 + half) * depth(nextZ)], [x0, (161 + half) * depth(z)]], shadow ? "#360729" : "#fff4b7"),
          0,
          1,
          1,
          Math.abs(Math.sin(tilt)) * (shadow ? 0.45 : 0.31)
        );
        X = endX;
        z = nextZ;
      }
    }
    if (phase > 0.92) {
      const pulse = ss2((phase - 0.92) / 0.08);
      for (let l = 0; l < gemCount; l++) {
        const amp = cap2(1 - Math.abs(l - (u - 0.56) * 5.21));
        for (const dir of [-1, 1]) {
          const x = dir * 270;
          const y = gemTop + l * gemStep;
          const g = ctx.createRadialGradient(x, y, 1, x, y, 29);
          g.addColorStop(0, "#fffbc0");
          g.addColorStop(0.21, "#ffce408a");
          g.addColorStop(1, "#ffaf0700");
          group2(ctx, x, y, () => {
            ctx.save();
            ctx.translate(-x, -y);
            dot2(ctx, x, y, 29, g);
            ctx.restore();
            poly(ctx, [[0, -11], [9, 0], [0, 11], [-9, 0]], "#fff6a6");
          }, 0, 1, 1, amp * pulse);
        }
      }
    }
  }, 0, 1, 1, ss2(phase / 0.17));
  ctx.restore();
}

// vtp-effects/lib/viet-ripple-lib.mjs
var { min: min2, max: max2, sin: sin2, cos: cos2, PI, abs: abs2, floor, exp: exp2 } = Math;
var TAU3 = 2 * PI;
var cap3 = (x) => max2(0, min2(1, x));
var ss3 = (x) => {
  const t = cap3(x);
  return t * t * (3 - 2 * t);
};
var out3 = (x) => 1 - (1 - cap3(x)) ** 4;
var mod3 = (n, k) => (n % k + k) % k;
var rand3 = (n) => mod3(sin2(n * 71.129 + 96.41) * 4653.735, 1);
var bounce2 = (time, decay = 10, freq = 30) => time < 0 ? 0 : sin2(freq * time) * exp2(-decay * time);
var META_PARAMS = Object.freeze([
  "font",
  "bold",
  "italic",
  "fs",
  "scale",
  "dx",
  "dy",
  "lh",
  "ls",
  "tc",
  "hc",
  "stroke",
  "box",
  "wrap_w",
  "text"
]);
function makeCanvas3(w, h, ctx = null) {
  const cw = Math.max(1, Math.ceil(w));
  const ch = Math.max(1, Math.ceil(h));
  if (typeof globalThis.__vnCreateCanvas === "function") {
    return globalThis.__vnCreateCanvas(cw, ch);
  }
  if (ctx?.canvas?.constructor) {
    try {
      const inst = new ctx.canvas.constructor(cw, ch);
      if (inst && typeof inst.getContext === "function") return inst;
    } catch {
    }
  }
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(cw, ch);
  }
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    return cv;
  }
  throw new Error("No canvas factory available");
}
var _stock = /* @__PURE__ */ new Map();
function saved2(key, fn) {
  if (!_stock.has(key)) {
    if (_stock.size > 96) _stock.clear();
    _stock.set(key, fn());
  }
  return _stock.get(key);
}
function off2(w, h, drawFn, ctx = null) {
  const canv = makeCanvas3(w, h, ctx);
  const octx = canv.getContext("2d");
  octx.lineJoin = "round";
  octx.lineCap = "round";
  drawFn(octx);
  return canv;
}
function normalizeHex(v) {
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/^#/, "");
  if (/^[0-9a-f]{6}$/i.test(s)) return "#" + s.toUpperCase();
  if (/^[0-9a-f]{3}$/i.test(s)) {
    return "#" + s.split("").map((c) => c + c).join("").toUpperCase();
  }
  return null;
}
function hexToRgba3(hex, alpha01) {
  const norm = normalizeHex(hex) || "#000000";
  const n = parseInt(norm.slice(1), 16);
  const r = n >> 16 & 255;
  const g = n >> 8 & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${cap3(alpha01).toFixed(3)})`;
}
function grad3(ctx, y, h, ...cols) {
  const g = ctx.createLinearGradient(0, y, 0, h);
  const denom = Math.max(1, cols.length - 1);
  cols.forEach((v, i) => g.addColorStop(i / denom, v));
  return g;
}
function radial(ctx, x, y, r, ...cc) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r));
  const denom = Math.max(1, cc.length - 1);
  cc.forEach((k, i) => g.addColorStop(i / denom, k));
  return g;
}
function group3(ctx, x, y, fn, ang = 0, sx = 1, sy = sx, a = 1) {
  if (a <= 0 || sx <= 1e-3 || sy <= 1e-3) return;
  ctx.save();
  ctx.translate(x, y);
  if (ang) ctx.rotate(ang);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  ctx.globalAlpha *= cap3(a);
  fn();
  ctx.restore();
}
function dot3(ctx, x, y, r, col) {
  if (r <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU3);
  ctx.fillStyle = col;
  ctx.fill();
}
function seg3(ctx, x, y, X, Y, lw, col) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(X, Y);
  ctx.lineWidth = lw;
  ctx.strokeStyle = col;
  ctx.stroke();
}
function roundRectPath3(ctx, x, y, w, h, r) {
  const rad = max2(0, min2(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function box3(ctx, x, y, w, h, r, col) {
  roundRectPath3(ctx, x, y, w, h, r);
  ctx.fillStyle = col;
  ctx.fill();
}
function poly2(ctx, pts, col) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
}
function rectclip2(ctx, x, y, w, h, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  fn();
  ctx.restore();
}
function mask(ctx, pts, fn) {
  if (!pts.length) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.clip();
  fn();
  ctx.restore();
}
function ribbon(ctx, color, width, pts) {
  if (!pts.length) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}
function oval(ctx, x, y, rx, ry, fill, stroke = null, th = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU3);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = th;
    ctx.stroke();
  }
}
function metal2(ctx, x, y, r, shade = 0) {
  const g = ctx.createRadialGradient(x - r * 0.41, y - r * 0.48, r * 0.04, x, y, r);
  const palettes = [
    ["#fffefd", "#fffdd8", "#fec340", "#90420b", "#ffca60"],
    ["#ffffff", "#fff9e7", "#bcd0ea", "#5c678a", "#fcfcff"],
    ["#fffaf4", "#ff8c9c", "#f81651", "#7c032a", "#ff5b85"]
  ];
  const colors = palettes[shade] || palettes[0];
  const stops = [0, 0.21, 0.58, 0.86, 1];
  colors.forEach((v, i) => g.addColorStop(stops[i], v));
  dot3(ctx, x, y, r, g);
}
function flower(ctx, x, y, r, tilt) {
  group3(ctx, x, y, () => {
    for (let i = 0; i < 5; i++) {
      group3(ctx, 0, 0, () => {
        oval(ctx, 0, -0.59, 0.39, 0.6, grad3(ctx, -1.2, 0, "#fff7a3", "#ffd322", "#ef6509"));
      }, i * TAU3 / 5);
    }
    dot3(ctx, 0, 0, 0.23, "#a3350c");
    for (let i = 0; i < 8; i++) {
      dot3(ctx, cos2(i * TAU3 / 8) * 0.23, sin2(i * TAU3 / 8) * 0.23, 0.055, "#fffdd3");
    }
  }, tilt, r);
}
var STYLE_PRESETS = Object.freeze({
  fire: ["#862023", "#fff9dd", "#9f2325", ["#ffffe0", "#ffeb38", "#ffa311"], 0.033],
  ember: ["#8d123d", "#fff9f5", "#961834", ["#ff6160", "#ef112e", "#bf0527"], 0.02],
  white: ["#511639", "#7b1734", "#691534", ["#ffffff", "#fff0ce"], 0.019],
  honey: ["#502048", "#792449", "#78243a", ["#fffd94", "#ffe331"], 0.035],
  sea: ["#1a225e", "#232059", "#201459", ["#ffffff", "#c5faff"], 0.01],
  pop: ["#352354", "#261248", "#271744", ["#fff56c", "#ffe829", "#ffc914"], 0.024],
  pink: ["#382450", "#211041", "#602059", ["#fff3fe", "#ff58c9", "#fd33ad"], 0.02],
  gold: ["#57200d", "#9f4609", "#ffdb6a", ["#ffffde", "#ffc757", "#ffffe7", "#ffcf46", "#de8312"], 0.05],
  brass: ["#55120c", "#8c260c", "#ffdc65", ["#ffeb83", "#ffe032", "#fff7bf", "#ffb30b"], 0.055],
  wine: ["#6f1034", "#fbffff", "#901233", ["#ff4349", "#d60024"], 0.028],
  mist: ["#192447", "#29326d", "#28285b", ["#ffffea", "#fff7ec"], 0.016],
  quiet: ["#153368", "#122e56", "#ffd974", ["#fffceb", "#fff9dd"], 5e-3],
  surf: ["#0a3651", "#00606c", "#003c64", ["#fff9ea", "#fff178", "#ffb11e"], 0.028]
});
function splitIntoLines(text, maxLines = 3, locale = "vi") {
  const nfc = String(text || "").normalize("NFC").trim();
  if (!nfc) return [];
  const explicit = nfc.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (explicit.length >= 2) {
    if (explicit.length <= maxLines) return explicit;
    const outLines = explicit.slice(0, maxLines - 1);
    outLines.push(explicit.slice(maxLines - 1).join(" "));
    return outLines;
  }
  const words = nfc.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    const segs = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter(locale === "km" ? "km" : "vi", { granularity: "grapheme" }).segment(nfc)].map((s) => s.segment) : Array.from(nfc);
    if (segs.length <= 10 || maxLines <= 1) return [nfc];
    const perLine = Math.ceil(segs.length / min2(maxLines, 2));
    const parts = [];
    for (let i = 0; i < segs.length; i += perLine) {
      parts.push(segs.slice(i, i + perLine).join(""));
    }
    return parts.slice(0, maxLines);
  }
  if (maxLines === 2) {
    if (words.length === 2) return [words[0], words[1]];
    const splitIdx = Math.ceil(words.length * 0.58);
    return [words.slice(0, splitIdx).join(" "), words.slice(splitIdx).join(" ")];
  }
  if (words.length === 2) return [words[0], words[1]];
  if (words.length === 3) return [words[0], words[1], words[2]];
  const i1 = Math.max(1, Math.round(words.length * 0.34));
  const i2 = Math.max(i1 + 1, Math.round(words.length * 0.68));
  return [
    words.slice(0, i1).join(" "),
    words.slice(i1, i2).join(" "),
    words.slice(i2).join(" ")
  ].filter(Boolean);
}
function resolveActiveWord(state) {
  if (state?.word?.text) return String(state.word.text).normalize("NFC").trim();
  const rev = String(state?.revealedText || "").normalize("NFC").trim();
  if (!rev) return "";
  const parts = rev.split(/\s+/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : rev;
}
function resolveRippleStyle(kit, params = {}, defaults = {}, { width = 1080, locale = "vi", text = "" } = {}) {
  const p = params && typeof params === "object" ? { ...params } : {};
  if (p.stroke !== void 0) {
    if (typeof p.stroke === "boolean") {
      if (p.stroke_on === void 0) p.stroke_on = p.stroke;
    } else if (typeof p.stroke === "string" && normalizeHex(p.stroke)) {
      if (p.sc === void 0) p.sc = p.stroke;
      if (p.stroke_on === void 0) p.stroke_on = true;
    } else if (Number.isFinite(Number(p.stroke))) {
      const swVal = Number(p.stroke);
      if (p.sw === void 0) p.sw = swVal;
      if (p.stroke_on === void 0) p.stroke_on = swVal > 0;
    }
  }
  const base = kit.resolveStyle(p, { br: 18, ...defaults }, { width, locale, text });
  const hasCustomFont = Boolean(String(p.font || "").trim());
  const hasCustomTc = Boolean(normalizeHex(p.tc));
  const hasCustomHc = Boolean(normalizeHex(p.hc));
  const hasCustomStroke = Boolean(normalizeHex(p.sc)) || p.sw !== void 0 || p.stroke_on !== void 0 || p.stroke !== void 0;
  const designScale = width / 720;
  const designMaxW = base.maxWidth / designScale;
  const fsFactor = Number.isFinite(Number(p.fs)) ? Number(p.fs) * (720 / 1080) / 66 : 1;
  const lhMul = base.lineHeight / Math.max(1, base.fontSize * (base.isKm ? 1.54 : 1.28));
  return {
    ...base,
    designScale,
    designMaxW,
    fsFactor,
    lhMul,
    hasCustomFont,
    hasCustomTc,
    hasCustomHc,
    hasCustomStroke
  };
}
function resolveRoleFont3(style, role) {
  if (style.isKm) return { fontFamily: "Kantumruy Pro", fontWeight: style.fontWeight };
  if (style.hasCustomFont) return { fontFamily: style.fontFamily, fontWeight: style.fontWeight };
  if (role === "r") return { fontFamily: "Rowdies", fontWeight: 700 };
  if (role === "b") return { fontFamily: "Montserrat", fontWeight: 700 };
  if (role === "s") return { fontFamily: "Yeseva One", fontWeight: 400 };
  return { fontFamily: style.fontFamily, fontWeight: style.fontWeight };
}
function calibrateSize(baseSize) {
  if (baseSize >= 120) return 70;
  if (baseSize >= 90) return 64;
  if (baseSize >= 60) return 52;
  if (baseSize >= 40) return 44;
  return max2(14, Math.round(baseSize * 1.05));
}
function buildDesignFont(style, pxSize, role = null) {
  const { fontFamily, fontWeight } = resolveRoleFont3(style, role);
  return `${style.fontStyle} ${fontWeight} ${Math.round(pxSize)}px "${fontFamily}"`;
}
function measureRun(ctx, text, ls) {
  const s = String(text || "");
  if (!s) return 0;
  if (!ls || abs2(ls) < 0.05) return ctx.measureText(s).width;
  const segs = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(s)].map((p) => p.segment) : Array.from(s);
  let w = 0;
  for (let i = 0; i < segs.length; i++) {
    w += ctx.measureText(segs[i]).width + (i < segs.length - 1 ? ls : 0);
  }
  return w;
}
function drawRun(ctx, method, text, x, y, ls) {
  const s = String(text || "");
  if (!s) return;
  if (!ls || abs2(ls) < 0.05) {
    ctx[method](s, x, y);
    return;
  }
  const segs = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(s)].map((p) => p.segment) : Array.from(s);
  let cx = x;
  for (let i = 0; i < segs.length; i++) {
    ctx[method](segs[i], cx, y);
    cx += ctx.measureText(segs[i]).width + ls;
  }
}
function renderTextLayer(ctx, text, x, y, ls, method, fillOrColors, style, highlightColor = null, activeWord = "") {
  const s = String(text || "").normalize("NFC");
  if (!s) return;
  if (method === "fill" && highlightColor) {
    if (!activeWord) {
      const totalW3 = measureRun(ctx, s, ls);
      const startX2 = x - totalW3 / 2;
      ctx.textAlign = "left";
      ctx.fillStyle = highlightColor;
      drawRun(ctx, "fillText", s, startX2, y, ls);
      return;
    }
    const tokens = s.split(/(\s+)/).filter(Boolean);
    const totalW2 = measureRun(ctx, s, ls);
    let cx = x - totalW2 / 2;
    ctx.textAlign = "left";
    let anyHit = false;
    for (const tok of tokens) {
      const hit = tok.trim() && tok.trim().toLowerCase() === activeWord.trim().toLowerCase();
      if (hit) anyHit = true;
      ctx.fillStyle = hit ? highlightColor : fillOrColors;
      drawRun(ctx, "fillText", tok, cx, y, ls);
      if (style.fauxBoldStroke > 0) {
        ctx.save();
        ctx.lineWidth = style.fauxBoldStroke;
        ctx.strokeStyle = ctx.fillStyle;
        drawRun(ctx, "strokeText", tok, cx, y, ls);
        ctx.restore();
      }
      cx += measureRun(ctx, tok, ls) + (ls && tok.length ? ls : 0);
    }
    if (!anyHit && tokens.length === 1) {
      ctx.fillStyle = highlightColor;
      drawRun(ctx, "fillText", s, x - totalW2 / 2, y, ls);
    }
    return;
  }
  const totalW = measureRun(ctx, s, ls);
  const startX = x - totalW / 2;
  ctx.textAlign = "left";
  if (method === "stroke") {
    drawRun(ctx, "strokeText", s, startX, y, ls);
  } else {
    ctx.fillStyle = fillOrColors;
    drawRun(ctx, "fillText", s, startX, y, ls);
    if (style.fauxBoldStroke > 0) {
      ctx.save();
      ctx.lineWidth = style.fauxBoldStroke;
      ctx.strokeStyle = fillOrColors;
      drawRun(ctx, "strokeText", s, startX, y, ls);
      ctx.restore();
    }
  }
}
function wrapDesignLines(ctx, text, style, fs, maxW, role = null) {
  const raw = String(text || "").normalize("NFC").trim();
  if (!raw) return [];
  ctx.font = buildDesignFont(style, fs, role);
  const ls = (style.letterSpacing || 0) / (style.designScale || 1);
  const effMaxW = style.designMaxW ? min2(maxW, style.designMaxW) : maxW;
  const paragraphs = raw.split(/\r?\n/);
  const lines = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    if (measureRun(ctx, trimmed, ls) <= effMaxW) {
      lines.push(trimmed);
      continue;
    }
    const tokens = style.isKm && typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("km", { granularity: "word" }).segment(trimmed)].map((s) => s.segment) : trimmed.split(/(\s+)/).filter(Boolean);
    let cur = "";
    for (const tok of tokens) {
      const candidate = cur ? cur + tok : tok.replace(/^\s+/, "");
      if (!cur || measureRun(ctx, candidate, ls) <= effMaxW) {
        cur = candidate;
      } else {
        if (cur.trim()) lines.push(cur.trim());
        cur = tok.replace(/^\s+/, "");
      }
    }
    if (cur.trim()) lines.push(cur.trim());
  }
  return lines;
}
function measureWrappedBlock(ctx, text, style, baseSize, maxW, opts = {}) {
  const s = String(text || "").normalize("NFC").trim();
  if (!s) return { lines: [], h: 0, lineStep: 0, fs: 0 };
  const fs = max2(14, calibrateSize(baseSize) * (style.fsFactor || 1) * (style.isKm ? 0.92 : 1));
  ctx.save();
  const lines = wrapDesignLines(ctx, s, style, fs, maxW, opts.role || null);
  ctx.restore();
  const lineStep = fs * 1.12 * (style.lhMul || 1);
  return { lines, h: lines.length * lineStep, lineStep, fs };
}
function drawStyledTitle(ctx, text, style, x, y, baseSize, maxW, presetName, opts = {}) {
  const s = String(text || "").normalize("NFC").trim();
  if (!s) return { w: 0, h: 0, lines: 0 };
  const preset = STYLE_PRESETS[presetName] || STYLE_PRESETS.mist;
  const [deep, outer, inner, colors, depth] = preset;
  const kmScale = style.isKm ? 0.92 : 1;
  const fs = max2(14, calibrateSize(baseSize) * (style.fsFactor || 1) * kmScale);
  const role = opts.role || null;
  ctx.save();
  ctx.font = buildDesignFont(style, fs, role);
  const ls = (style.letterSpacing || 0) / (style.designScale || 1);
  const wrapped = wrapDesignLines(ctx, s, style, fs, maxW, role);
  if (!wrapped.length) {
    ctx.restore();
    return { w: 0, h: 0, lines: 0 };
  }
  const lineStep = fs * 1.12 * (style.lhMul || 1);
  const totalH = wrapped.length * lineStep;
  const startY = y - (totalH - lineStep) / 2;
  let maxLineW = 0;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;
  const k = fs / 1e3;
  const strokeOff = style.hasCustomStroke && !style.strokeOn;
  for (let li = 0; li < wrapped.length; li++) {
    const ln = wrapped[li];
    const ly = startY + li * lineStep;
    maxLineW = max2(maxLineW, measureRun(ctx, ln, ls));
    if (!strokeOff) {
      const swMul = style.hasCustomStroke ? max2(0.3, style.strokeWidth / 6) : 1;
      const scOverride = style.hasCustomStroke ? style.strokeColor : null;
      ctx.save();
      ctx.translate(0, (depth * 1100 + 22) * k);
      ctx.lineWidth = (presetName === "fire" ? 132 : 111) * k * swMul;
      ctx.strokeStyle = scOverride || deep;
      renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
      ctx.restore();
      ctx.lineWidth = (presetName === "fire" ? 116 : 99) * k * swMul;
      ctx.strokeStyle = outer;
      renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
      if (presetName === "gold" || presetName === "brass") {
        ctx.save();
        ctx.translate(0, 13 * k);
        ctx.lineWidth = 62 * k * swMul;
        ctx.strokeStyle = "#783214";
        renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
        ctx.restore();
        ctx.lineWidth = 37 * k * swMul;
        ctx.strokeStyle = inner;
        renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
      } else {
        ctx.lineWidth = (presetName === "fire" ? 42 : 24) * k * swMul;
        ctx.strokeStyle = inner;
        renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
      }
    }
    const fillStyle = style.hasCustomTc ? style.textColor : grad3(ctx, ly - fs * 0.42, ly + fs * 0.44, ...colors);
    renderTextLayer(
      ctx,
      ln,
      x,
      ly,
      ls,
      "fill",
      fillStyle,
      style,
      opts.highlightColor ?? (style.hasCustomHc ? style.highlightColor : null),
      opts.activeWord || ""
    );
  }
  ctx.restore();
  return { w: maxLineW, h: totalH, lines: wrapped.length };
}
function drawBevelText(ctx, text, style, x, y, baseSize, maxW, fillColors, edgeCol, shadowCol, opts = {}) {
  const s = String(text || "").normalize("NFC").trim();
  if (!s) return { w: 0, h: 0, lines: 0 };
  const fs = max2(14, calibrateSize(baseSize) * (style.fsFactor || 1) * (style.isKm ? 0.92 : 1));
  const role = opts.role || null;
  ctx.save();
  ctx.font = buildDesignFont(style, fs, role);
  const ls = (style.letterSpacing || 0) / (style.designScale || 1);
  const wrapped = wrapDesignLines(ctx, s, style, fs, maxW, role);
  if (!wrapped.length) {
    ctx.restore();
    return { w: 0, h: 0, lines: 0 };
  }
  const lineStep = fs * 1.12 * (style.lhMul || 1);
  const totalH = wrapped.length * lineStep;
  const startY = y - (totalH - lineStep) / 2;
  let maxLineW = 0;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;
  const k = fs / 1e3;
  const strokeOff = style.hasCustomStroke && !style.strokeOn;
  for (let li = 0; li < wrapped.length; li++) {
    const ln = wrapped[li];
    const ly = startY + li * lineStep;
    maxLineW = max2(maxLineW, measureRun(ctx, ln, ls));
    if (!strokeOff) {
      const swMul = style.hasCustomStroke ? max2(0.3, style.strokeWidth / 6) : 1;
      const scOverride = style.hasCustomStroke ? style.strokeColor : null;
      ctx.save();
      ctx.translate(0, 42 * k);
      ctx.lineWidth = 130 * k * swMul;
      ctx.strokeStyle = scOverride || shadowCol;
      renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
      ctx.restore();
      ctx.lineWidth = 103 * k * swMul;
      ctx.strokeStyle = edgeCol;
      renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
      ctx.lineWidth = 19 * k * swMul;
      ctx.strokeStyle = scOverride || shadowCol;
      renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
    }
    const fillStyle = style.hasCustomTc ? style.textColor : grad3(ctx, ly - fs * 0.45, ly + fs * 0.45, ...fillColors);
    renderTextLayer(
      ctx,
      ln,
      x,
      ly,
      ls,
      "fill",
      fillStyle,
      style,
      opts.highlightColor ?? (style.hasCustomHc ? style.highlightColor : null),
      opts.activeWord || ""
    );
  }
  ctx.restore();
  return { w: maxLineW, h: totalH, lines: wrapped.length };
}
function drawStampText(ctx, text, style, x, y, baseSize, maxW, fillCol, strokeCol = null, strokeW = 0, opts = {}) {
  const s = String(text || "").normalize("NFC").trim();
  if (!s) return { w: 0, h: 0, lines: 0 };
  const fs = max2(14, calibrateSize(baseSize) * (style.fsFactor || 1) * (style.isKm ? 0.92 : 1));
  const role = opts.role || null;
  ctx.save();
  ctx.font = buildDesignFont(style, fs, role);
  const ls = (style.letterSpacing || 0) / (style.designScale || 1);
  const wrapped = wrapDesignLines(ctx, s, style, fs, maxW, role);
  if (!wrapped.length) {
    ctx.restore();
    return { w: 0, h: 0, lines: 0 };
  }
  const lineStep = fs * 1.12 * (style.lhMul || 1);
  const totalH = wrapped.length * lineStep;
  const startY = y - (totalH - lineStep) / 2;
  let maxLineW = 0;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;
  const strokeOff = style.hasCustomStroke && !style.strokeOn;
  const effStrokeCol = style.hasCustomStroke ? style.strokeColor : strokeCol;
  const effStrokeW = style.hasCustomStroke ? max2(strokeW, style.strokeWidth * 1.4) : strokeW;
  const effFill = opts.ignoreCustomTc ? fillCol : style.hasCustomTc ? style.textColor : fillCol;
  for (let li = 0; li < wrapped.length; li++) {
    const ln = wrapped[li];
    const ly = startY + li * lineStep;
    maxLineW = max2(maxLineW, measureRun(ctx, ln, ls));
    if (!strokeOff && effStrokeCol && effStrokeW > 0) {
      ctx.lineWidth = effStrokeW;
      ctx.strokeStyle = effStrokeCol;
      renderTextLayer(ctx, ln, x, ly, ls, "stroke", null, style);
    }
    renderTextLayer(
      ctx,
      ln,
      x,
      ly,
      ls,
      "fill",
      effFill,
      style,
      opts.highlightColor ?? (style.hasCustomHc ? style.highlightColor : null),
      opts.activeWord || ""
    );
  }
  ctx.restore();
  return { w: maxLineW, h: totalH, lines: wrapped.length };
}
function drawBackdropBox(ctx, x, y, w, h, style) {
  if (!style.boxOn || style.boxOpacity <= 0) return;
  ctx.save();
  ctx.fillStyle = hexToRgba3(style.boxColor, style.boxOpacity / 100);
  const br = Number.isFinite(Number(style.boxRadius)) ? Number(style.boxRadius) : 18;
  roundRectPath3(ctx, x, y, w, h, br / (style.designScale || 1));
  ctx.fill();
  ctx.restore();
}
function withDesignSpace(ctx, width, height, fn) {
  const S = width / 720;
  ctx.save();
  ctx.translate(width * 0.5, height * 0.54375);
  ctx.scale(S, S);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  try {
    fn();
  } finally {
    ctx.restore();
  }
}

// vtp-effects/viet-v19.mjs
var { abs: abs3, sin: sin3, cos: cos3, sqrt: sqrt2, max: max3, ceil } = Math;
var meta21 = Object.freeze({
  id: "viet-v19",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function getIceFaces(halfW = 310, halfH = 116) {
  const key = `v19_faces_${halfW}_${halfH}`;
  return saved2(key, () => {
    const centers = Array.from({ length: 65 }, (_, i) => {
      const x = rand3(i * 33 + 5) * 2 - 1;
      const y = rand3(i + 4) * 2 - 1;
      return [x * abs3(x) * (halfW + 14), y * abs3(y) * (halfH + 6)];
    });
    return centers.map(([x, y], i) => {
      let pts = [
        [-halfW, -(halfH - 24)],
        [-(halfW - 29), -halfH],
        [halfW - 42, -halfH],
        [halfW, -(halfH - 30)],
        [halfW, halfH - 27],
        [halfW - 26, halfH],
        [-(halfW - 42), halfH],
        [-halfW, halfH - 34]
      ];
      centers.forEach(([a, b], k) => {
        if (k === i) return;
        const wrong = ([r, s]) => (r - (x + a) / 2) * (a - x) + (s - (y + b) / 2) * (b - y);
        const cut = [];
        pts.forEach((p, m) => {
          const q = pts[(m + 1) % pts.length];
          const A = wrong(p);
          const B = wrong(q);
          if (A <= 0) cut.push(p);
          if (A > 0 !== B > 0) cut.push(p.map((u, l) => u + (q[l] - u) * (A / (A - B))));
        });
        pts = cut;
      });
      return { x, y, i, pts };
    }).filter((v) => v.pts.length > 2);
  });
}
function draw21({ ctx, width, height, time, state, params, locale, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 2, locale);
  const topLine = lines.length > 1 ? lines[0] : "";
  const botLine = lines.length > 1 ? lines[1] : lines[0];
  const heroText = style.isKm ? botLine : botLine.toUpperCase();
  const activeWord = resolveActiveWord(state);
  const cueDur = max3(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const u = progress * 3;
  const impact = 0.39;
  const dt = u - impact;
  const freeze = ss3((u - 2.51) / 0.49);
  const topM = topLine ? measureWrappedBlock(ctx, topLine, style, 68, 600, { role: "b" }) : { h: 0 };
  const botM = measureWrappedBlock(ctx, heroText, style, 117, 599, { role: "r" });
  const gap = 14 * style.lhMul;
  const totalH = topM.h + (topLine ? gap : 0) + botM.h;
  const topY = -totalH / 2 + topM.h / 2;
  const botY = topLine ? totalH / 2 - botM.h / 2 : 0;
  const plateH = max3(250, ceil(totalH + 64));
  const halfPlateH = plateH / 2;
  const iceHalfH = halfPlateH - 9;
  const plateKey = `v19_plate|${plateH}|${text}|${style.fontCss}|${style.fsFactor}|${style.textColor}|${style.letterSpacing}`;
  const plate = saved2(plateKey, () => off2(650, plateH, (octx) => {
    octx.translate(325, halfPlateH);
    box3(octx, -320, -(halfPlateH - 5), 640, plateH - 10, 16, grad3(octx, -(halfPlateH - 5), halfPlateH - 5, "#c8ffff", "#10a6ee", "#0855a8", "#0397e9", "#aceaff"));
    for (let n = 0; n < 390; n++) {
      const x = rand3(n) * 630 - 315;
      const y = rand3(n + 613) * (plateH - 22) - (halfPlateH - 11);
      dot3(octx, x, y, rand3(n + 52) ** 4 * 5 + 0.2, "#dbfffe75");
    }
    for (let n = 0; n < 34; n++) {
      const x = (rand3(n + 382) - 0.5) * 720;
      poly2(octx, [[x, -(halfPlateH - 5)], [x + rand3(n) * 38, -(halfPlateH - 5)], [x - 150, halfPlateH - 5]], "#d9ffff38");
    }
    if (topLine) drawStampText(octx, topLine, style, 0, topY, 65, 568, "#f4ffff", "#073b8c", 6, { ignoreCustomTc: true, role: "b" });
    drawStampText(octx, heroText, style, 0, botY, 93, 567, "#b5faff", "#05407d", 8, { ignoreCustomTc: true, role: "r" });
  }, ctx));
  withDesignSpace(ctx, width, height, () => {
    const boxH = max3(270, ceil(totalH + 56));
    drawBackdropBox(ctx, -335, -boxH / 2, 670, boxH, style);
    const kick = bounce2(dt, 10, 50);
    group3(ctx, kick * 12, kick * 14, () => {
      if (dt >= 0) {
        if (topLine) {
          drawStyledTitle(ctx, topLine, style, 0, topY, 68, 600, "mist", { activeWord, role: "b" });
        }
        drawBevelText(
          ctx,
          heroText,
          style,
          0,
          botY,
          117,
          599,
          ["#ff9751", "#f42b18", "#e1002d"],
          "#fff6dc",
          "#8d1420",
          { activeWord, role: "r" }
        );
      }
    }, 0, 1 + 0.1 * kick);
    if (freeze > 0) {
      group3(ctx, 0, 0, () => {
        mask(ctx, [[-310, -(iceHalfH - 24)], [-281, -iceHalfH], [268, -iceHalfH], [310, -(iceHalfH - 30)], [310, iceHalfH - 27], [284, iceHalfH], [-268, iceHalfH], [-310, iceHalfH - 34]], () => {
          ctx.drawImage(plate, -325, -halfPlateH);
        });
      }, 0, 1, freeze, freeze);
      return;
    }
    if (dt <= 0.93) {
      const faces = getIceFaces(310, iceHalfH);
      for (let idx = 0; idx < faces.length; idx++) {
        const { x, y, i, pts } = faces[idx];
        const dist = sqrt2(x * x + y * y);
        const f = cap3((dt - 0.12 * dist / 330) / (0.47 + rand3(i) * 0.32));
        if (f >= 1) continue;
        const dx = x / (dist + 0.02);
        const dy = y / (dist + 0.02);
        const a = ss3((u - dist * 84e-5) / 0.118);
        const tx = x + dx * (316 - abs3(x)) * 0.92 * out3(f) + sin3(i) * 16 * f;
        const ty = y + dy * iceHalfH * out3(f) + 138 * f * f;
        group3(ctx, tx, ty, () => {
          ctx.translate(-x, -y);
          mask(ctx, pts, () => {
            ctx.drawImage(plate, -325 - 4 * dx * a, -halfPlateH - 4 * dy * a);
            if (a > 0) poly2(ctx, pts, i % 3 ? "#e6ffff1e" : "#61d4ff38");
          });
          if (a > 0) {
            ctx.save();
            ctx.globalAlpha *= a;
            ribbon(ctx, "#1261a7", 3, [...pts, pts[0]]);
            ribbon(ctx, "#eaffff", 1.65, [...pts, pts[0]]);
            ctx.restore();
          }
        }, f * (rand3(i + 81) - 0.5) * 5, max3(0.025, abs3(cos3(f * (3 + rand3(i) * 5)))) * (1 - 0.62 * f), 1 - 0.68 * f, (1 - f) ** 1.25);
      }
    }
    if (dt >= 0 && dt < 0.24) {
      const alphaHex = Math.round(225 * (1 - dt / 0.24)).toString(16).padStart(2, "0");
      dot3(ctx, 0, 0, 244, radial(ctx, 0, 0, 244, "#ffffff" + alphaHex, "#b5ffff00"));
    }
  });
}

// vtp-effects/viet-v20.mjs
var { sin: sin4, cos: cos4, sqrt: sqrt3, PI: PI2, max: max4 } = Math;
var meta22 = Object.freeze({
  id: "viet-v20",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function draw22({ ctx, width, height, time, state, params, locale, cues, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const activeWord = resolveActiveWord(state);
  const cueDur = max4(0.4, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const phase = ss3(progress / 0.65);
  const crest = 454 - 931 * phase;
  const cueIdx = Array.isArray(cues) ? cues.findIndex((c) => c === state.cue || c.start === state.cue.start && c.text === state.cue.text) : -1;
  const prevCueText = cueIdx > 0 ? String(cues[cueIdx - 1]?.text || "").normalize("NFC").trim() : "";
  const drawPhrase = (phraseText) => {
    const lines = splitIntoLines(phraseText, 2, locale);
    if (lines.length > 1) {
      const topM = measureWrappedBlock(ctx, lines[0], style, 76, 554, { role: "s" });
      const botM = measureWrappedBlock(ctx, lines[1], style, 110, 590, { role: "s" });
      const gap = 14 * style.lhMul;
      const totalH = topM.h + gap + botM.h;
      const topY = -totalH / 2 + topM.h / 2;
      const botY = totalH / 2 - botM.h / 2;
      drawStyledTitle(ctx, lines[0], style, 0, topY, 76, 554, "mist", { activeWord, role: "s" });
      drawStyledTitle(ctx, lines[1], style, 0, botY, 110, 590, "surf", { activeWord, role: "s" });
    } else if (lines.length === 1) {
      drawStyledTitle(ctx, lines[0], style, 0, 0, 118, 590, "surf", { activeWord, role: "s" });
    }
  };
  const curLines = splitIntoLines(text, 2, locale);
  const phraseH = curLines.length > 1 ? measureWrappedBlock(ctx, curLines[0], style, 76, 554, { role: "s" }).h + 14 * style.lhMul + measureWrappedBlock(ctx, curLines[1], style, 110, 590, { role: "s" }).h : measureWrappedBlock(ctx, curLines[0] || text, style, 118, 590, { role: "s" }).h;
  const clipH = max4(492, Math.ceil(phraseH + 140));
  withDesignSpace(ctx, width, height, () => {
    const boxH = max4(270, Math.ceil(phraseH + 56));
    drawBackdropBox(ctx, -340, -boxH / 2, 680, boxH, style);
    if (prevCueText && phase < 1) {
      rectclip2(ctx, -360, -clipH / 2, cap3((crest + 353) / 720) * 720, clipH, () => {
        group3(ctx, -83 * phase, -55 * sin4(phase * PI2), () => drawPhrase(prevCueText), -0.23 * phase);
      });
    }
    rectclip2(ctx, crest - 4, -clipH / 2, 900, clipH, () => {
      group3(ctx, 49 * (1 - phase), 22 * (1 - phase), () => drawPhrase(text), 0.16 * (1 - phase));
    });
    if (phase <= 0 || phase >= 1) return;
    const intensity = sin4(PI2 * phase) ** 0.48;
    group3(ctx, crest, 0, () => {
      const cols = ["#e8fffb", "#2bcbd6", "#0583ba", "#084da1"];
      for (let m = 0; m < 4; m++) {
        group3(ctx, 0, 0, () => {
          ctx.beginPath();
          ctx.moveTo(-231, 145);
          ctx.bezierCurveTo(-69, 104, -154, -78, -22, -138);
          ctx.bezierCurveTo(96, -195, 163, -78, 106, -22);
          ctx.bezierCurveTo(127, -109, -20, -123, 17, 0);
          ctx.bezierCurveTo(42, 94, 94, 124, 315, 126);
          ctx.bezierCurveTo(157, 163, -125, 181, -231, 145);
          ctx.fillStyle = cols[m];
          ctx.fill();
        }, 0, 1 - m * 0.11, 1 - m * 0.085);
      }
      for (let n = 0; n < 15; n++) {
        const p = n / 15;
        ctx.beginPath();
        ctx.moveTo(-212 + 337 * p, 151 - 14 * n / 15);
        ctx.bezierCurveTo(-75 + p * 62, 81, -126 + p * 114, -139 + p * 19, 31, -143 + p * 54);
        ctx.strokeStyle = n % 3 ? "#95f7ff99" : "#fbfcdd";
        ctx.lineWidth = 1.75;
        ctx.stroke();
      }
      for (let n = 0; n < 85; n++) {
        const a = 1.65 * PI2 + n * 0.022 - 1.19;
        const xx = 18 + cos4(a) * (117 + 18 * rand3(n));
        const yy = -48 + sin4(a) * (96 + 21 * rand3(n + 14));
        dot3(ctx, xx, yy, 5 + rand3(n + 45) * 8, n % 3 ? "#e9fff7" : "#a6f6fe");
        const r = rand3(n + 42);
        dot3(ctx, xx - 90 * phase * r, yy - 65 * sqrt3(r) * sin4(phase * PI2), r * 5.3, "#e8ffff");
      }
      for (let i = 0; i < 72; i++) {
        dot3(ctx, (rand3(i) - 0.5) * 445, 132 + rand3(i + 776) * 22, rand3(i * 36) * 11, "#befff7");
      }
    }, 0, 1, 1, intensity);
  });
}

// vtp-effects/viet-v27.mjs
var { sin: sin5, PI: PI3, max: max5, ceil: ceil2, min: min3 } = Math;
var meta23 = Object.freeze({
  id: "viet-v27",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function getPacketBody(style, ctx) {
  const key = `v27_env|${style.fontFamily}`;
  return saved2(key, () => off2(600, 240, (octx) => {
    octx.translate(300, 116);
    box3(octx, -281, -102, 562, 208, 17, grad3(octx, -103, 102, "#ffbf56", "#fff397", "#fc8332"));
    box3(octx, -276, -97, 552, 198, 14, grad3(octx, -95, 95, "#89051c", "#f80527", "#d20b18", "#96061d"));
    for (let n = 0; n < 20; n++) {
      for (let i = 0; i < 4; i++) {
        octx.beginPath();
        octx.arc(n * 30 - 286, i * 30 - 45, 26, PI3, 2 * PI3);
        octx.lineWidth = 1;
        octx.strokeStyle = "#fda83b49";
        octx.stroke();
      }
    }
    poly2(octx, [[-275, -92], [0, 14], [275, -92], [275, 80], [-275, 80]], "#ad0816");
    poly2(octx, [[-275, 91], [0, -32], [275, 91]], "#e1141d");
    ribbon(octx, "#ffca55", 2, [[-272, 93], [0, -33], [272, 93]]);
    for (const dir of [-1, 1]) {
      ribbon(octx, "#ffb645", 3, [[dir * 265, 80], [dir * 183, 23], [dir * 159, -23], [dir * 100, -48]]);
      [[240, 62, 18], [180, 20, 17], [155, -13, 22], [115, -45, 13], [144, 45, 10], [222, -10, 11], [244, -32, 16]].forEach(([x, y, r]) => {
        flower(octx, dir * x, y, r, x);
      });
    }
    metal2(octx, 0, 6, 70);
    dot3(octx, 0, 6, 61, "#b00225");
    dot3(octx, 0, 6, 57, "#eb1c24");
    const sealStyle = { ...style, hasCustomTc: false, hasCustomStroke: false, fauxBoldStroke: 0, letterSpacing: 0, designMaxW: 92 };
    drawStampText(octx, "T\xC2N", sealStyle, 0, -13, 25, 92, "#fff3ad", null, 0, { ignoreCustomTc: true, role: "s" });
    drawStampText(octx, "NI\xCAN", sealStyle, 0, 21, 27, 92, "#ffe56f", null, 0, { ignoreCustomTc: true, role: "s" });
  }, ctx));
}
function draw23({ ctx, width, height, time, state, params, locale, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 3, locale);
  const a = lines[0] || "";
  const b = lines[1] || "";
  const d = lines[2] || "";
  const activeWord = resolveActiveWord(state);
  const cueDur = max5(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const u = progress * 3;
  const tear = ss3(u / 0.32);
  const rise = out3((u - 0.28) / 0.57);
  const back = ss3((u - 2.62) / 0.36);
  const z = rise - back;
  const top = -80 + 131 * z;
  const y = top - 14;
  const body = getPacketBody(style, ctx);
  const cardRows = [];
  if (lines.length === 1) {
    cardRows.push({ text: style.isKm ? a : a.toUpperCase(), size: 73, maxW: 456, col: "#bd0a21", role: "r" });
  } else if (lines.length === 2) {
    cardRows.push({ text: a, size: 58, maxW: 440, col: "#ab1225", role: "s" });
    cardRows.push({ text: style.isKm ? b : b.toUpperCase(), size: 73, maxW: 456, col: "#bd0a21", role: "r" });
  } else {
    cardRows.push({ text: a, size: 53, maxW: 404, col: "#ab1225", role: "s" });
    cardRows.push({ text: b, size: 62, maxW: 455, col: "#8c1230", role: "s" });
    cardRows.push({ text: style.isKm ? d : d.toUpperCase(), size: 73, maxW: 456, col: "#bd0a21", role: "r" });
  }
  const rowGap = 12 * style.lhMul;
  let contentH = 0;
  for (let i = 0; i < cardRows.length; i++) {
    const m = measureWrappedBlock(ctx, cardRows[i].text, style, cardRows[i].size, cardRows[i].maxW, { role: cardRows[i].role });
    cardRows[i].h = m.h;
    contentH += m.h + (i > 0 ? rowGap : 0);
  }
  const cardH = max5(278, ceil2(contentH + 64));
  withDesignSpace(ctx, width, height, () => {
    const boxTop = min3(-280, -cardH - 25);
    drawBackdropBox(ctx, -310, boxTop, 620, 165 - boxTop, style);
    group3(ctx, 0, y, () => {
      box3(ctx, -277, -9, 554, 130, 16, "#890617");
      const cy = 29 - (cardH + 15) * z - 10 * bounce2(u - 0.64, 9, 20);
      rectclip2(ctx, -320, -(cardH + 125), 640, cardH + 190, () => {
        group3(ctx, 0, cy, () => {
          box3(ctx, -261, 0, 522, cardH, 12, grad3(ctx, 0, cardH - 12, "#fff696", "#de871e", "#fffa96"));
          box3(ctx, -254, 7, 508, cardH - 14, 8, grad3(ctx, 7, cardH - 22, "#fffbe9", "#fff4bd", "#fcce70"));
          for (const s of [-1, 1]) flower(ctx, s * 223, 33, 13, s);
          let curY = (cardH - contentH) / 2;
          for (const row of cardRows) {
            drawStampText(ctx, row.text, style, 0, curY + row.h / 2, row.size, row.maxW, row.col, null, 0, { activeWord, role: row.role });
            curY += row.h + rowGap;
          }
        }, -0.03 * sin5(PI3 * z));
      });
      ctx.drawImage(body, -300, -72 + 24 * z, 600, 240);
      if (z > 0.04) {
        for (let k = 0; k < 18; k++) {
          const f = cap3((u - 0.26 - rand3(k) * 0.31) / 1.08);
          if (f <= 0 || f >= 1) continue;
          flower(
            ctx,
            (k % 2 ? 1 : -1) * (210 + 106 * sin5(f * PI3)),
            10 - 233 * sin5(PI3 * f) + 98 * f,
            rand3(k + 32) * 11 + 4,
            f * 8
          );
        }
      }
      const lifted = out3((u - 0.19) / 0.38) * (1 - back);
      if (lifted < 1) {
        group3(ctx, 171 * lifted, -87 * lifted, () => {
          poly2(ctx, [[-278, 31], [-277, -15], [277, -15], [278, 31], [0, 112]], "#ffd875");
          poly2(ctx, [[-275, 28], [-275, -11], [275, -11], [275, 28], [0, 107]], grad3(ctx, -12, 102, "#ff4935", "#cb051d", "#b10016"));
          seg3(ctx, -270, 15, 270, 15, 3, "#ffde68");
          const e = -266 + 532 * tear;
          ribbon(ctx, "#fff7c6", 5, Array.from({ length: 41 }, (_, i) => [-266 + (e + 266) * i / 40, 15 + rand3(i) * 6]));
          if (!back) metal2(ctx, e, 15, 11);
        }, 0.32 * lifted, 1, 1, 1 - lifted);
      }
    }, -0.024 * (1 - z) + bounce2(u - 0.27) * 0.046);
  });
}

// vtp-effects/viet-v29.mjs
var { abs: abs4, sin: sin6, cos: cos5, PI: PI4, max: max6, ceil: ceil3 } = Math;
var meta24 = Object.freeze({
  id: "viet-v29",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function draw24({ ctx, width, height, time, state, params, locale, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 3, locale);
  const a = lines[0] || "";
  const b = lines[1] || "";
  const d = lines[2] || "";
  const activeWord = resolveActiveWord(state);
  const cueDur = max6(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const u = progress * 3;
  const part = ss3((u - 0.35) / 0.64);
  const close = ss3((u - 2.56) / 0.44);
  const v = part * (1 - close);
  const amt = bounce2(u - 0.65, 8, 38);
  const paperKey = `v29_paper|${a}|${b}|${style.fontFamily}`;
  const base = saved2(paperKey, () => off2(640, 346, (octx) => {
    box3(octx, 1, 2, 637, 342, 0, "#fff4da");
    for (let n = 0; n < 4500; n++) {
      dot3(octx, rand3(n) * 640, rand3(n + 39) * 345, 0.25 + rand3(n + 7), "#855c2417");
    }
    const ink = "#17273d";
    const newsStyle = { ...style, hasCustomTc: false, hasCustomStroke: false, fauxBoldStroke: 0, letterSpacing: 0, designMaxW: 572 };
    drawStampText(octx, "TIN VUI", newsStyle, 320, 46, 64, 453, ink, null, 0, { ignoreCustomTc: true });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) seg3(octx, 320 + s * 165, 29 + i * 8, 320 + s * 294, 29 + i * 8, 3, ink);
    }
    for (const y of [83, 90, 203, 210, 325]) seg3(octx, 17, y, 622, y, 3, ink);
    drawStampText(octx, style.isKm ? a : a.toUpperCase(), newsStyle, 320, 146, 84, 572, "#bd1d20", null, 0, { ignoreCustomTc: true });
    for (let k = 0; k < 3; k++) {
      for (let l = 0; l < 11; l++) {
        const x = k * 202 + 19;
        const y = l * 9 + 222;
        if (l === 0) {
          drawStampText(octx, style.isKm ? b || a : (b || a).toUpperCase(), newsStyle, x + 94, 222, 14, 172, ink, null, 0, { ignoreCustomTc: true });
          continue;
        }
        for (let r = 0; r < 6; r++) {
          seg3(octx, x + 32 * r, y, x + 32 * r + 13 + rand3(l * r + k * 22) * 15, y, 3, "#655e54");
        }
      }
    }
  }, ctx));
  const mA = measureWrappedBlock(ctx, a, style, lines.length === 1 ? 96 : lines.length === 2 ? 62 : 59, 542, { role: lines.length === 1 ? "r" : "b" });
  const mB = b ? measureWrappedBlock(ctx, style.isKm ? b : b.toUpperCase(), style, 92, lines.length === 2 ? 557 : 529, { role: lines.length === 2 ? "r" : "b" }) : { h: 0 };
  const mD = d ? measureWrappedBlock(ctx, style.isKm ? d : d.toUpperCase(), style, 90, 557, { role: "r" }) : { h: 0 };
  const gap = 14 * style.lhMul;
  const totalH = mA.h + (b ? gap + mB.h : 0) + (d ? gap + mD.h : 0);
  withDesignSpace(ctx, width, height, () => {
    const boxH = max6(370, ceil3(totalH + 56));
    drawBackdropBox(ctx, -330, -boxH / 2, 660, boxH, style);
    if (v > 0) {
      group3(ctx, 0, 0, () => {
        if (lines.length === 1) {
          const hero = style.isKm ? a : a.toUpperCase();
          drawBevelText(ctx, hero, style, 0, 0, 96, 557, ["#ff6449", "#e60034", "#b80023"], "#fff7d4", "#7c0929", { activeWord, role: "r" });
        } else if (lines.length === 2) {
          const yA = -totalH / 2 + mA.h / 2;
          const yB = totalH / 2 - mB.h / 2;
          drawStyledTitle(ctx, a, style, 0, yA, 62, 542, "mist", { activeWord, role: "b" });
          const hero = style.isKm ? b : b.toUpperCase();
          drawBevelText(ctx, hero, style, 0, yB, 92, 557, ["#ff6449", "#e60034", "#b80023"], "#fff7d4", "#7c0929", { activeWord, role: "r" });
        } else {
          const yA = -totalH / 2 + mA.h / 2;
          const yB = yA + mA.h / 2 + gap + mB.h / 2;
          const yD = totalH / 2 - mD.h / 2;
          drawStyledTitle(ctx, a, style, 0, yA, 59, 542, "mist", { activeWord, role: "b" });
          drawStampText(ctx, style.isKm ? b : b.toUpperCase(), style, 0, yB, 92, 529, "#ffdf12", "#97102b", 11, { activeWord, role: "b" });
          drawBevelText(ctx, style.isKm ? d : d.toUpperCase(), style, 0, yD, 90, 557, ["#ff6449", "#e60034", "#b80023"], "#fff7d4", "#7c0929", { activeWord, role: "r" });
        }
      }, -0.066 * v, 1 + 0.055 * amt, 1 + 0.055 * amt, ss3(v / 0.35));
    }
    for (const dir of [-1, 1]) {
      const edge = Array.from({ length: 93 }, (_, i) => [7 * sin6(0.31 * i) + rand3(i + 71) * 19 - 10, (i - 46) * 3.78]);
      const pts = [[dir * 320, -173], ...edge, [dir * 320, 173]];
      group3(ctx, dir * (333 * v), v * (v * 151 - 95), () => {
        mask(ctx, pts, () => ctx.drawImage(base, -320, -173));
        ribbon(ctx, "#fffeef", 7, edge);
        ribbon(ctx, "#dbbc90", 1.3, edge.map(([x, y]) => [x + dir * 3, y]));
      }, dir * (0.18 * v + 0.09 * v * v) - 0.038, 1, 1, 1 - ss3((v - 0.57) / 0.43));
    }
    if (u > 0.3 && u < 1.39) {
      for (let n = 0; n < 47; n++) {
        const f = cap3((u - 0.34 - 0.24 * rand3(n + 51)) / 0.73);
        group3(
          ctx,
          (n % 2 ? 1 : -1) * (24 + 290 * rand3(n)) * out3(f),
          -139 + 241 * rand3(n + 7) - 112 * f + 164 * f * f,
          () => poly2(ctx, [[-10, 0], [0, -5], [17, 1], [-2, 6]], "#fff5da"),
          f * n,
          1,
          abs4(cos5(f * 13 + n)),
          sin6(f * PI4)
        );
      }
    }
  });
}

// vtp-effects/viet-v30.mjs
var { abs: abs5, sin: sin7, cos: cos6, PI: PI5, floor: floor2, max: max7, ceil: ceil4, min: min4 } = Math;
var meta25 = Object.freeze({
  id: "viet-v30",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function getFoilCanvas(ctx, foilH = 145) {
  return saved2(`v30_foil_${foilH}`, () => off2(588, foilH, (octx) => {
    const g = octx.createLinearGradient(0, 0, 525, foilH * 0.75);
    ["#647697", "#d4f5ff", "#abb9d0", "#fff8ed", "#6579a1", "#a6efed", "#fff6fc", "#7193ba"].forEach((v, i) => g.addColorStop(i / 7, v));
    box3(octx, 0, 0, 588, foilH, 12, g);
    octx.clip();
    for (let i = 0; i < 4800; i++) {
      dot3(octx, rand3(i) * 588, rand3(i + 71) * foilH, rand3(i + 98) * 1.7, i % 2 ? "#26325635" : "#ffffffa0");
    }
    for (let k = 0; k < 31; k++) {
      seg3(octx, k * 25 - 96, 0, k * 25 - 202, foilH, 1.5, "#fefeff64");
    }
  }, ctx));
}
function draw25({ ctx, width, height, time, state, params, locale, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 2, locale);
  const topLine = lines.length > 1 ? lines[0] : "";
  const botLine = lines.length > 1 ? lines[1] : lines[0];
  const heroText = style.isKm ? botLine : botLine.toUpperCase();
  const activeWord = resolveActiveWord(state);
  const cueDur = max7(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const u = progress * 3;
  const p = cap3((u - 0.13) / 1.32);
  const botM = measureWrappedBlock(ctx, heroText, style, 101, 561, { role: "r" });
  const topM = topLine ? measureWrappedBlock(ctx, topLine, style, 66, 601, { role: "b" }) : { h: 0 };
  const innerH = max7(186, ceil4(botM.h + 44));
  const ticketH = innerH + 30;
  const halfT = ticketH / 2;
  const foilH = max7(145, innerH - 36);
  const halfF = foilH / 2;
  const ticketKey = `v30_ticket|${ticketH}|${heroText}|${style.fontCss}|${style.fsFactor}|${style.textColor}|${style.highlightColor}|${style.strokeColor}|${style.strokeOn}|${style.letterSpacing}|${activeWord}`;
  const ticket = saved2(ticketKey, () => off2(640, ticketH, (octx) => {
    octx.translate(320, halfT);
    box3(octx, -313, -(halfT - 7), 626, ticketH - 14, 21, grad3(octx, -(halfT - 8), halfT - 8, "#fff1b1", "#d87108", "#fffaca", "#dea01a"));
    box3(octx, -304, -innerH / 2, 608, innerH, 16, grad3(octx, -innerH / 2, innerH / 2, "#4b167b", "#af0d72", "#630a62"));
    const studY = innerH / 2 - 10;
    for (let i = 0; i < 25; i++) {
      for (const sign of [-1, 1]) metal2(octx, 23 * i - 276, sign * studY, 4);
    }
    drawStampText(octx, heroText, style, 0, -2, 101, 561, "#fff074", "#8d034e", 4, { activeWord, role: "r" });
  }, ctx));
  const foil = getFoilCanvas(ctx, foilH);
  const scratchPath = (q) => [q * 718 - 359, foilH * 0.4 * sin7(q * TAU3 * 8)];
  const topY = -halfT - 18 * style.lhMul - topM.h / 2;
  withDesignSpace(ctx, width, height, () => {
    const boxTop = min4(-195, topY - topM.h / 2 + 15);
    const boxBot = max7(165, 35 + halfT + 20);
    drawBackdropBox(ctx, -335, boxTop, 670, boxBot - boxTop, style);
    group3(ctx, 0, 35, () => {
      if (topLine) {
        drawStyledTitle(ctx, topLine, style, 0, topY, 66, 601, "mist", { activeWord, role: "b" });
      }
      ctx.drawImage(ticket, -320, -halfT);
      const scr = saved2(`v30_scr_${foilH}`, () => makeCanvas3(588, foilH, ctx));
      const sctx = scr.getContext("2d");
      sctx.clearRect(0, 0, 588, foilH);
      sctx.drawImage(foil, 0, 0);
      sctx.save();
      sctx.translate(294, halfF);
      sctx.globalCompositeOperation = "destination-out";
      if (p >= 1) {
        sctx.clearRect(-294, -halfF, 588, foilH);
      } else if (p > 0) {
        ribbon(sctx, "#ffffff", max7(107, foilH * 0.72), Array.from({ length: 1 + floor2(p * 270) }, (_, i) => scratchPath(i / 270)));
      }
      sctx.restore();
      ctx.drawImage(scr, -294, -halfF);
      if (u > 2.72) {
        ctx.save();
        ctx.globalAlpha *= ss3((u - 2.72) / 0.28);
        ctx.drawImage(foil, -294, -halfF);
        ctx.restore();
      }
      if (p > 0 && p < 1) {
        const [cx, cy] = scratchPath(p);
        group3(ctx, cx, cy, () => {
          metal2(ctx, 0, 0, 53);
          dot3(ctx, 0, 0, 46, "#a55004");
          metal2(ctx, 0, 0, 42);
          poly2(ctx, Array.from({ length: 10 }, (_, n) => [sin7(n * PI5 / 5) * (n % 2 ? 12 : 28), -cos6(n * PI5 / 5) * (n % 2 ? 12 : 28)]), "#a64b00");
        }, p * TAU3 * 2, 0.81, 1, ss3(p / 0.12) * ss3((1 - p) / 0.11));
        for (let i = 0; i < 32; i++) {
          const k = mod3(p * 7 + rand3(i), 1);
          const dx = cx - k * (63 + 99 * rand3(i + 83));
          const dy = cy + (-84 + 139 * rand3(i + 43)) * k + 55 * k * k;
          if (abs5(dx) < 316) {
            group3(ctx, dx, dy, () => box3(ctx, -4, -2, 9, 5, 1, i % 2 ? "#dffaff" : "#bbcef5"), k * 12 + i, 1, 1, 1 - k);
          }
        }
      }
    }, -0.039);
  });
}

// vtp-effects/viet-v36.mjs
var { max: max8, ceil: ceil5, min: min5 } = Math;
var meta26 = Object.freeze({
  id: "viet-v36",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function getPrinterUnit(ctx) {
  return saved2("v36_roller", () => off2(700, 160, (octx) => {
    octx.translate(350, 71);
    box3(octx, -323, -44, 646, 104, 26, "#08205b");
    box3(octx, -323, -47, 646, 98, 24, grad3(octx, -49, 52, "#9bfffa", "#14cbd2", "#0674a7", "#154d85"));
    box3(octx, -305, -26, 610, 30, 10, "#142654");
    box3(octx, -301, 8, 602, 33, 11, "#072f63");
    box3(octx, -292, 13, 175, 20, 6, "#f7be31");
    for (let n = 0; n < 12; n++) seg3(octx, -276 + n * 13, 17, -281 + n * 13, 29, 4, "#ce5412");
    for (let n = 0; n < 18; n++) seg3(octx, -67 + n * 13, 16, -67 + n * 13, 29, 5, "#1e6d8f");
    metal2(octx, 264, 23, 10, 2);
    dot3(octx, 228, 23, 9, "#b5ff72");
  }, ctx));
}
function draw26({ ctx, width, height, time, state, params, locale, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 3, locale);
  const activeWord = resolveActiveWord(state);
  const cueDur = max8(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const u = progress * 3;
  const rowHeights = [0, 1, 2].map((k) => {
    const ln = lines[k] || "";
    const m = ln ? measureWrappedBlock(ctx, ln, style, 66, 446, { role: "b" }) : { h: 0 };
    return max8(99, ceil5(m.h + 32));
  });
  const rowTops = [10, 10 + rowHeights[0], 10 + rowHeights[0] + rowHeights[1]];
  const feedSteps = [ss3(u / 0.21), ss3((u - 0.78) / 0.23), ss3((u - 1.55) / 0.22)];
  const feedPx = feedSteps[0] * rowHeights[0] + feedSteps[1] * rowHeights[1] + feedSteps[2] * rowHeights[2];
  const cut = ss3((u - 2.56) / 0.14);
  const leave = ss3((u - 2.68) / 0.32);
  const paperTop = 78 - feedPx;
  const jerk = bounce2(mod3(u, 0.777) - 0.19, 12, 38) * (u < 2 ? 1 : 0);
  const unit = getPrinterUnit(ctx);
  const totalPaperH = rowHeights[0] + rowHeights[1] + rowHeights[2] + 35;
  withDesignSpace(ctx, width, height, () => {
    const boxTop = min5(-245, 78 - totalPaperH - 20);
    drawBackdropBox(ctx, -355, boxTop, 710, 170 - boxTop, style);
    group3(ctx, -77 * leave, paperTop + jerk * 4 - 242 * leave, () => {
      const n = 38;
      const points = Array.from({ length: n * 2 + 1 }, (_, i) => [-280 + 560 * i / (2 * n), i % 2 ? 8 : 0]);
      const pHeight = feedPx + 47;
      poly2(ctx, [...points, [280, pHeight], [-280, pHeight]], grad3(ctx, 0, totalPaperH, "#fff1bb", "#fffde8", "#fffbd5", "#d5b47e"));
      rectclip2(ctx, -281, 0, 562, pHeight, () => {
        for (const side of [-1, 1]) {
          seg3(ctx, side * 240, 9, side * 240, totalPaperH + 20, 1.6, "#ff9e79");
          const holes = ceil5((totalPaperH + 20) / 25);
          for (let k = 0; k < holes; k++) dot3(ctx, side * 260, 25 * k + 21, 6.7, "#c9b591");
        }
        for (let k = 0; k < 3; k++) {
          const lineText = lines[k] || "";
          const step = u - k * 0.775;
          const p = ss3((step - 0.025) / 0.34);
          const w = 470 * p;
          const rt = rowTops[k];
          const rh = rowHeights[k];
          if (lineText) {
            rectclip2(ctx, -235, rt, w, rh, () => {
              const col = k === lines.length - 1 ? "#b80b3c" : "#003f73";
              drawStampText(ctx, lineText, style, 0, rt + rh / 2, 66, 446, col, null, 0, { activeWord, role: "b" });
            });
          }
          if (p > 0 && p < 1) box3(ctx, w - 237, rt + 18, 5, max8(54, rh - 36), 2, "#e41c40");
          if (k < 2) {
            const sepY = rt + rh + 2;
            for (let h = -15; h <= 15; h++) seg3(ctx, h * 15, sepY, h * 15 + 6, sepY, 1.5, "#daa865");
          }
        }
        if (!leave) {
          box3(ctx, -283, feedPx + 11, 566, 32, 0, grad3(ctx, feedPx - 7, feedPx + 41, "#10385400", "#13303580"));
        }
      });
    }, -leave * 0.15, 1, 1, 1 - leave);
    ctx.drawImage(unit, -350, 70 + jerk * 3);
    const edge = (cut - 0.5) * 564;
    if (cut > 0 && cut < 1) {
      box3(ctx, edge - 32, 95, 64, 31, 9, grad3(ctx, 90, 125, "#ffffff", "#ff572c", "#ae0124"));
    }
  });
}

// vtp-effects/viet-v38.mjs
var { sin: sin8, PI: PI6, max: max9, ceil: ceil6 } = Math;
var meta27 = Object.freeze({
  id: "viet-v38",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
var STRIP_BG = ["#a80054", "#222990", "#ffcd10"];
var STRIP_FG = ["#fffce7", "#ffec53", "#9e0737"];
function getStripCanvas(text, colorIdx, style, activeWord, ctx, stripH = 151) {
  const halfH = stripH / 2;
  const innerHalf = halfH - 13.5;
  const key = `v38_strip|${stripH}|${colorIdx}|${text}|${style.fontCss}|${style.fsFactor}|${style.textColor}|${style.highlightColor}|${style.strokeColor}|${style.strokeOn}|${style.letterSpacing}|${activeWord}`;
  return saved2(key, () => off2(670, stripH, (octx) => {
    octx.translate(335, halfH - 4.5);
    const pts = Array.from({ length: 116 }, (_, n) => [-309 + n * 5.36, -innerHalf + rand3(n + colorIdx) * 10]);
    for (let l = 115; l >= 0; l--) pts.push([-309 + l * 5.36, innerHalf - rand3(l + 17) * 8]);
    group3(octx, 0, 6, () => poly2(octx, pts, "#4a1739b0"));
    poly2(octx, pts, "#fff7e7");
    mask(octx, pts, () => {
      octx.translate(0, -4);
      poly2(octx, pts, STRIP_BG[colorIdx % 3]);
      for (let n = 0; n < 1720; n++) {
        dot3(octx, rand3(n) * 641 - 320, rand3(n + 47) * stripH - halfH, rand3(n + 12) * 1.24, "#fffded25");
      }
      drawStampText(octx, text, style, 0, 0, 80, 542, STRIP_FG[colorIdx % 3], null, 0, { activeWord, role: "b" });
      for (const dir of [-1, 1]) {
        for (let m = 0; m < 3; m++) dot3(octx, dir * 292, -28 + m * 28, 6.1, "#fff6d1");
      }
    });
  }, ctx));
}
function draw27({ ctx, width, height, time, state, params, locale, cues, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 3, locale);
  let slotTexts;
  if (Array.isArray(cues) && cues.length >= 2 && text.split(/\s+/).length <= 4) {
    const curIdx = Math.max(0, cues.findIndex((c) => c === state.cue || c.start === state.cue.start && c.text === state.cue.text));
    const getCueTxt = (i) => String(cues[mod3(i, cues.length)]?.text || text).normalize("NFC").trim();
    slotTexts = [getCueTxt(curIdx), getCueTxt(curIdx + 1), getCueTxt(curIdx + 2)];
  } else {
    slotTexts = [
      lines[0] || text,
      lines[1] || lines[0] || text,
      lines[2] || lines[1] || lines[0] || text
    ];
  }
  const activeWord = resolveActiveWord(state);
  const cueDur = max9(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const u = mod3(progress * 0.8 + 0.55, 1);
  const p = ss3((u - 0.17) / 0.3);
  const stripInfos = [0, 1, 2, 3].map((idx) => {
    const labelText = slotTexts[mod3(idx, 3)];
    const m = measureWrappedBlock(ctx, labelText, style, 80, 542, { role: "b" });
    const innerH = max9(124, ceil6(m.h + 44));
    const stripH = innerH + 27;
    return { labelText, stripH };
  });
  const gapY = 12 * style.lhMul;
  const h1 = stripInfos[1].stripH;
  const h2 = stripInfos[2].stripH;
  const h3 = stripInfos[3].stripH;
  const stepDist12 = (h1 + h2) / 2 + gapY - 12;
  const stepDist23 = (h2 + h3) / 2 + gapY - 12;
  const stepYs = [
    -(h1 / 2 + stripInfos[0].stripH / 2 + gapY - 12),
    -stepDist12 * p,
    stepDist12 * (1 - p),
    stepDist12 * (1 - p) + stepDist23
  ];
  const totalStackH = h1 + h2 + h3 + gapY * 2;
  withDesignSpace(ctx, width, height, () => {
    const boxH = max9(450, ceil6(totalStackH + 40));
    drawBackdropBox(ctx, -345, -boxH / 2, 690, boxH, style);
    for (let step = 3; step >= 0; step--) {
      const idx = step;
      const { labelText, stripH } = stripInfos[idx];
      const halfH = stripH / 2;
      const st = getStripCanvas(labelText, idx, style, activeWord, ctx, stripH);
      const dir = idx % 2 ? 1 : -1;
      if (step === 0) {
        const edge = cap3(u / 0.37);
        const L = 670 * edge;
        const w = 670 - L;
        if (w < 1) continue;
        const band = 67 * sin8(edge * PI6);
        group3(ctx, 0, stepYs[0], () => {
          if (dir === 1) ctx.drawImage(st, L, 0, w, stripH, L - 335, -halfH, w, stripH);
          else ctx.drawImage(st, 0, 0, w, stripH, -335, -halfH, w, stripH);
          if (edge > 0 && edge < 1) {
            const x = (L - 335) * dir;
            for (let a = 0; a < 17; a++) {
              const yr = sin8(PI6 * a / 17) * band;
              const r = a / 17 * band;
              const R = x + dir * r;
              const sw = band / 17 + 1;
              box3(ctx, R - (dir < 0 ? sw : 0), -(halfH - 14) - yr * 0.67, sw, stripH - 33 + yr * 0.27, 1, grad3(ctx, -halfH, halfH - 18, "#f8dfbf", "#fffdec", "#e9b98e"));
            }
            for (let n = 0; n < 19; n++) {
              group3(ctx, x + dir * rand3(n) * 41, -rand3(n * 7) * (stripH - 34), () => box3(ctx, -3, 0, 9, 4, 0, "#ffefe3"), n + u * 10, 1, 1, sin8(edge * PI6));
            }
          }
        }, 0.017 * dir, 1, 1, 1 - ss3((edge - 0.84) / 0.16));
      } else {
        const y = stepYs[step];
        const v = step === 3 ? ss3((u - 0.18) / 0.36) : 1;
        group3(
          ctx,
          0,
          y + 8 * bounce2(u - 0.45, 11, 27),
          () => ctx.drawImage(st, -335, -halfH),
          0.017 * dir + 0.06 * dir * (1 - v),
          0.99,
          1,
          v
        );
      }
    }
  });
}

// vtp-effects/viet-v44.mjs
var { abs: abs6, min: min6, sin: sin9, exp: exp3, floor: floor3, PI: PI7, max: max10 } = Math;
var meta28 = Object.freeze({
  id: "viet-v44",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: META_PARAMS
});
function draw28({ ctx, width, height, time, state, params, locale, kit }) {
  if (!state?.cue) return;
  const text = String(state.activeText || "").normalize("NFC").trim();
  if (!text) return;
  const style = resolveRippleStyle(
    kit,
    params,
    { font: "Be Vietnam Pro", weight: 800, wrapW: 86 },
    { width, locale, text }
  );
  const lines = splitIntoLines(text, 3, locale);
  const activeWord = resolveActiveWord(state);
  const cueDur = max10(0.5, state.cue.end - state.cue.start);
  const progress = cap3((time - state.cue.start) / cueDur);
  const slots = max10(1, lines.length);
  const u = progress * slots;
  const slot = min6(slots - 1, floor3(u));
  const f = u - slot;
  const topCtx = slot > 0 ? lines.slice(0, slot).join(" ") : "";
  const heroLine = lines[slot] || text;
  const r = out3(f / 0.43);
  const shake = bounce2(f - 0.26, 9, 23);
  const xoff = (1 - r) * 90;
  const z = topCtx ? 0.94 : 1;
  const isAmen = /\bamen\b/i.test(heroLine);
  withDesignSpace(ctx, width, height, () => {
    const heroSize = isAmen ? 136 : 101;
    const heroRole = isAmen ? "r" : "s";
    const heroM = measureWrappedBlock(ctx, heroLine, style, heroSize, 571, { role: heroRole });
    const topM = topCtx ? measureWrappedBlock(ctx, topCtx, style, 57, 572, { role: "s" }) : { h: 0 };
    const heroY = min6(topCtx ? -14 : -51, 48 - heroM.h / 2);
    const topY = heroY - heroM.h / 2 - 14 * style.lhMul - topM.h / 2;
    const boxTop = min6(-195, (topCtx ? topY - topM.h / 2 : heroY - heroM.h / 2) - 24);
    drawBackdropBox(ctx, -340, boxTop, 680, 200 - boxTop, style);
    if (topCtx) {
      group3(ctx, 0, topY, () => {
        drawStyledTitle(ctx, topCtx, style, 0, 0, 57, 572, "mist", { activeWord, role: "s" });
      }, 0, 1, 1, ss3(f / 0.19));
    }
    group3(ctx, 0, heroY + (1 - r) * 52, () => {
      drawStyledTitle(
        ctx,
        heroLine,
        style,
        0,
        0,
        heroSize,
        571,
        isAmen ? "gold" : "honey",
        { activeWord, role: heroRole }
      );
    }, -0.075 * (1 - r), z, z, ss3((f + 0.065) / 0.19) * (1 - ss3((f - 0.92) / 0.08)));
    const coords = [];
    for (let n = -5; n <= 5; n++) {
      const x = n * 90 + xoff + shake * 7;
      const k = exp3(-(x * x) / 2650);
      const y = 126 - x * x * 71e-5 - k * (13 + 11 * shake) + sin9(x / 66 + time * PI7 * 2) * 3;
      coords.push([x, y, k, n]);
    }
    rectclip2(ctx, -347, 28, 694, 215, () => {
      for (let m = 0; m < coords.length - 1; m++) {
        const [x, y] = coords[m];
        const [xx, yy] = coords[m + 1];
        seg3(ctx, x, y, xx, yy, 5, "#853d11");
        seg3(ctx, x, y - 2, xx, yy - 2, 2.5, "#ffe798");
        metal2(ctx, (x + xx) / 2, (y + yy) / 2, 5);
      }
      for (const [x, y, k, n] of coords) {
        if (abs6(x) > 390) continue;
        const radius = 25 + k * 12;
        const stone = mod3(n + floor3(u), 3);
        group3(ctx, x, y, () => {
          for (const dir of [-1, 1]) metal2(ctx, dir * (radius + 2), 0, 6);
          if (k > 0.18) {
            dot3(ctx, 0, 0, 70, radial(ctx, 0, 0, 70, "#ffdf60ac", "#ed670100"));
            metal2(ctx, 0, 0, radius + 5);
          }
          metal2(ctx, 0, 0, radius, stone === 0 ? 2 : 1);
          if (k > 0.3) {
            group3(ctx, 0, 0, () => {
              box3(ctx, -3.4, -21, 6.8, 45, 3, "#743405");
              box3(ctx, -14, -10, 28, 7, 3, "#743405");
              box3(ctx, -3, -22, 6, 44, 2, "#ffcf4b");
              box3(ctx, -14, -11, 28, 6, 2, "#ffcf4b");
            }, (1 - k) * 0.79, 1, 1, ss3(k));
          }
        }, 0, 1, 1, ss3((361 - abs6(x)) / 77));
      }
    });
  });
}

// vtp-effects/word-rise.mjs
var meta29 = Object.freeze({
  id: "word-rise",
  srtMode: "exact",
  designSize: Object.freeze({ width: 1080, height: 1920 }),
  params: Object.freeze([
    "font",
    "bold",
    "italic",
    "scale",
    "dx",
    "dy",
    "lh",
    "ls",
    "tc",
    "hc",
    "stroke",
    "box",
    "wrap_w",
    "text"
  ])
});
function draw29({ ctx, width, height, time, state, params, locale, kit, easeOut }) {
  if (!state?.cue) return;
  const k = easeOut((time - state.cue.start) / 0.28);
  const style = kit.resolveStyle(
    params,
    {
      font: "Be Vietnam Pro",
      weight: 800,
      fontSize: Math.round(width * 0.079),
      tc: "#FFF1A6",
      sc: "#111827",
      sw: 4,
      strokeOn: false,
      boxOn: false,
      wrapW: 90
    },
    { width, locale, text: state.activeText }
  );
  ctx.save();
  ctx.globalAlpha = k;
  kit.drawCaption(ctx, state, style, {
    x: width / 2,
    y: height * (0.63 + 0.03 * (1 - k))
  });
  ctx.restore();
}

// <stdin>
var f0 = draw;
if (f0 && meta) f0.meta = meta;
var f1 = draw2;
if (f1 && meta2) f1.meta = meta2;
var f2 = draw3;
if (f2 && meta3) f2.meta = meta3;
var f3 = draw4;
if (f3 && meta4) f3.meta = meta4;
var f4 = draw5;
if (f4 && meta5) f4.meta = meta5;
var f5 = draw6;
if (f5 && meta6) f5.meta = meta6;
var f6 = draw7;
if (f6 && meta7) f6.meta = meta7;
var f7 = draw8;
if (f7 && meta8) f7.meta = meta8;
var f8 = draw9;
if (f8 && meta9) f8.meta = meta9;
var f9 = draw10;
if (f9 && meta10) f9.meta = meta10;
var f10 = draw11;
if (f10 && meta11) f10.meta = meta11;
var f11 = draw12;
if (f11 && meta12) f11.meta = meta12;
var f12 = draw13;
if (f12 && meta13) f12.meta = meta13;
var f13 = draw14;
if (f13 && meta14) f13.meta = meta14;
var f14 = draw15;
if (f14 && meta15) f14.meta = meta15;
var f15 = draw16;
if (f15 && meta16) f15.meta = meta16;
var f16 = draw17;
if (f16 && meta17) f16.meta = meta17;
var f17 = draw18;
if (f17 && meta18) f17.meta = meta18;
var f18 = draw19;
if (f18 && meta19) f18.meta = meta19;
var f19 = draw20;
if (f19 && meta20) f19.meta = meta20;
var f20 = draw21;
if (f20 && meta21) f20.meta = meta21;
var f21 = draw22;
if (f21 && meta22) f21.meta = meta22;
var f22 = draw23;
if (f22 && meta23) f22.meta = meta23;
var f23 = draw24;
if (f23 && meta24) f23.meta = meta24;
var f24 = draw25;
if (f24 && meta25) f24.meta = meta25;
var f25 = draw26;
if (f25 && meta26) f25.meta = meta26;
var f26 = draw27;
if (f26 && meta27) f26.meta = meta27;
var f27 = draw28;
if (f27 && meta28) f27.meta = meta28;
var f28 = draw29;
if (f28 && meta29) f28.meta = meta29;
var effectMetas = Object.freeze({ "jan-intentions": meta || null, "jan-j07a": meta2 || null, "jan-j07b": meta3 || null, "jan-j07c": meta4 || null, "jan-j13a": meta5 || null, "jan-j13b": meta6 || null, "jan-j13c": meta7 || null, "jan-unity": meta8 || null, "viet-v01": meta9 || null, "viet-v03": meta10 || null, "viet-v05": meta11 || null, "viet-v08": meta12 || null, "viet-v10": meta13 || null, "viet-v12": meta14 || null, "viet-v13": meta15 || null, "viet-v14": meta16 || null, "viet-v15": meta17 || null, "viet-v16": meta18 || null, "viet-v17": meta19 || null, "viet-v18": meta20 || null, "viet-v19": meta21 || null, "viet-v20": meta22 || null, "viet-v27": meta23 || null, "viet-v29": meta24 || null, "viet-v30": meta25 || null, "viet-v36": meta26 || null, "viet-v38": meta27 || null, "viet-v44": meta28 || null, "word-rise": meta29 || null });
var stdin_default = Object.freeze({ "jan-intentions": f0, "jan-j07a": f1, "jan-j07b": f2, "jan-j07c": f3, "jan-j13a": f4, "jan-j13b": f5, "jan-j13c": f6, "jan-unity": f7, "viet-v01": f8, "viet-v03": f9, "viet-v05": f10, "viet-v08": f11, "viet-v10": f12, "viet-v12": f13, "viet-v13": f14, "viet-v14": f15, "viet-v15": f16, "viet-v16": f17, "viet-v17": f18, "viet-v18": f19, "viet-v19": f20, "viet-v20": f21, "viet-v27": f22, "viet-v29": f23, "viet-v30": f24, "viet-v36": f25, "viet-v38": f26, "viet-v44": f27, "word-rise": f28 });
export {
  stdin_default as default,
  effectMetas
};

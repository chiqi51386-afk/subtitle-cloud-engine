// vtp-effects/word-rise.mjs
var meta = Object.freeze({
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
function draw({ ctx, width, height, time, state, params, locale, kit, easeOut }) {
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
var effectMetas = Object.freeze({ "word-rise": meta || null });
var stdin_default = Object.freeze({ "word-rise": f0 });
export {
  stdin_default as default,
  effectMetas
};

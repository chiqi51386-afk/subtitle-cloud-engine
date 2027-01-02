import effects, { effectMetas } from './vtp-extensions.mjs?v=8.2.23';
import { resolveTimelineAt } from './vtp-runtime.mjs?v=8.2.23';
import { projectCues } from './vtp-project.mjs?v=8.2.23';
import { collectOverlayFonts } from './vn-overlay-renderer.js?v=8.2.23';
/**
 * BrowserRenderHost (IRenderHost implementation for Web Gallery, Inspector & Culling Workbench)
 * Unifies font preloading, clearRect pre-draw guard, viewport-gated ~16fps animation,
 * and shared VTP runtime execution across public/app.js and tools/zero-call-cull/ui/cull.js.
 */

import {
  ensureFontLoaded,
  onAnyFontLoaded,
  ensureOverlayFontsLoaded,
  drawVkSubtitlePreviewFrame,
  drawVkOverlayPreviewFrame,
  invalidatePreviewCaches,
  releaseCanvasRendererSlot,
  resolveMaria19Config,
} from './vk-kernel-bridge.js?v=8.2.23';

import {
  prepareProjectPlan,
  prepareUnifiedPlan,
  renderUnifiedFrame,
  drawVtpEffect,
  createDemoFixture,
  FAMILY_IDS,
} from './vtp-runtime.mjs?v=8.2.23';

export class BrowserRenderHost {
  constructor({ locale = 'vi', fontsMap = {}, maria19Imgs = new Map() } = {}) {
    this.locale = locale === 'km' ? 'km' : 'vi';
    this.fontsMap = fontsMap || {};
    this.maria19Imgs = maria19Imgs;
    this.requestedFonts = new Set();
    this.plans = new WeakMap();
    this.surfaces = new WeakMap();
  }

  setLocale(locale) {
    this.locale = locale === 'km' ? 'km' : 'vi';
  }

  setFontsMap(fontsMap) {
    this.fontsMap = fontsMap || {};
    this.requestedFonts.clear();
    this.readyKeys = new WeakMap();
  }

  ensureItemFonts(item, overrides = null) {
    if (!item) return;
    if (item.kind === 'overlay' && item.style?.engine !== 'advent-1') {
      const fKey = `ov:${item.id}`;
      if (!this.requestedFonts.has(fKey)) {
        this.requestedFonts.add(fKey);
        ensureOverlayFontsLoaded(item.style || {}, this.fontsMap);
      }
      return;
    }
    const vtpMetaFont = item.style?.vtpEffect ? effectMetas?.[item.style.vtpEffect]?.defaults?.font : '';
    const ff = overrides?.font || vtpMetaFont || item.style?.raw_style_params?.font_family || item.font_family || 'Montserrat';
    if (ff && !this.requestedFonts.has(ff)) {
      this.requestedFonts.add(ff);
      ensureFontLoaded(ff, this.fontsMap);
    }
  }

  ensureMaria19Media(item) {
    const parts = item?.style?.parts || [];
    const mediaMap = {};
    for (const k of parts) {
      let img = this.maria19Imgs.get(k);
      if (!img) {
        img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = `/vendor/maria19/art/${k}.png`;
        this.maria19Imgs.set(k, img);
      }
      if (img && img.naturalWidth > 0) {
        mediaMap[k] = [img];
      }
    }
    return mediaMap;
  }

  loadMariaFonts() {
    if (!this.mariaFonts && window.Noel?.fonts) {
      this.mariaFonts = Promise.all(Object.entries(window.Noel.fonts).map(async ([name,file])=>{
        const src=this.fontAliases?.[name] || 'https://media.vnsubvault.com/maria19/fonts/'+encodeURIComponent(file);
        const face = await new FontFace(name, 'url("'+src+'")').load();
        document.fonts.add(face);
      }));
    }
    return this.mariaFonts;
  }

  async ready(item, overrides = {}, locale=this.locale) {
    if (item.style?.engine==='maria19') await this.loadMariaFonts();
    if (item.style?.engine === 'advent-1') {
      await window.Advent.prepare(item.style, locale, overrides || {});
    } else {
      const families = new Set([overrides?.font, item.style?.raw_style_params?.font_family, item.font_family,item.style?.params?.font, ...collectOverlayFonts(item.style || {})]);
      await Promise.all([...families].filter(Boolean).map(f=>ensureFontLoaded(f,this.fontsMap)));
    }
    await document.fonts.ready;
    this.readyKeys ||= new WeakMap();
    this.readyKeys.set(item,JSON.stringify([locale,overrides||{}]));
  }

  preparePlan({ item, duration, overrides = null, cues = null, useDemoFixture = false, locale = this.locale } = {}) {
    const resolvedCues = Array.isArray(cues)
      ? cues
      : (useDemoFixture ? createDemoFixture(locale, item) : null);
    const key = JSON.stringify([locale, duration, overrides, item.adjustments]);
    const cached = this.plans.get(item);
    if (cached?.key === key && cached.input === resolvedCues) return cached.plan;
    const plan = prepareProjectPlan(item, resolvedCues, overrides || {}, { locale, duration });
    this.plans.set(item, {key,input:resolvedCues,plan});
    return plan;
  }

  renderFrame({ canvas, duration, media = null, plan = null, item, overrides = null, cues = null, timeSec = 0, isStatic = false, locale = this.locale } = {}) {
    if (!canvas || !item || canvas.width <= 0 || canvas.height <= 0) return false;
    const ctx = canvas.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (window.ReelsAeTypography?.install && window.ReelsCanvasRenderer && !window.ReelsCanvasRenderer.prototype?._vkAeTypographyPatched) {
      try { window.ReelsAeTypography.install(window.ReelsCanvasRenderer); } catch {}
    }

    this.ensureItemFonts(item, overrides);
    const activePlan = plan || this.preparePlan({ item, duration, overrides, cues, locale });

    if (activePlan.explicit) {
      this.readyKeys ||= new WeakMap();
      const key=JSON.stringify([activePlan.locale,activePlan.adj]);
      if(this.readyKeys.get(item)!==key) {
        this.readyKeys.set(item,key);
        this.ready(item,activePlan.adj,activePlan.locale).catch(err=>console.error('VTP asset error',err));
      }
    }
    let maria19Cfg = null;
    let mediaMap = null;
    if (activePlan.familyId === FAMILY_IDS.MARIA19) {
      if (!this.mariaFonts) this.loadMariaFonts()?.catch(e=>console.error('VTP fonts',e));
      const noel = window.Noel;
      if (!noel?.draw) return false;
      maria19Cfg = resolveMaria19Config(item.style || {}, activePlan.adj, activePlan.locale, noel, { srtCues: activePlan.explicit ? activePlan.cues : null, outputDuration: activePlan.duration });
      mediaMap = media || this.ensureMaria19Media(item);
    }

    // Render into a private surface so page CSS and implicit GPU/CPU transitions
    // cannot change glyph metrics or alpha rounding between UI and export.
    let surface = this.surfaces.get(canvas);
    if (!surface || surface._vtpItem !== item || surface.width !== canvas.width || surface.height !== canvas.height) {
      if (surface) releaseCanvasRendererSlot(surface);
      surface = Object.assign(document.createElement('canvas'), { width:canvas.width, height:canvas.height });
      surface.getContext('2d', {willReadFrequently:true,colorSpace:'srgb'});
      surface._vtpItem=item;
      this.surfaces.set(canvas, surface);
    }
    if (item.style?.vtpEffect) {
      drawVtpEffect({ canvas: surface, item, plan: activePlan, timeSec, effects });
      present(ctx, surface, activePlan.explicit);
      return true;
    }
    const rendered = renderUnifiedFrame(surface, activePlan, timeSec, {
      isStatic,
      fontsMap: this.fontsMap,
      drawVkSubtitlePreviewFrame,
      drawVkOverlayPreviewFrame,
      noel: window.Noel,
      maria19Cfg,
      mediaMap,
      advent: window.Advent,
    });
    canvas._adventJob = surface._adventJob;
    present(ctx,surface,activePlan.explicit);
    return rendered;
  }

  release(canvas) {
    const surface=this.surfaces.get(canvas);
    if (surface) releaseCanvasRendererSlot(surface);
    this.surfaces.delete(canvas);
    releaseCanvasRendererSlot(canvas);
  }

  createViewportAnimator({ rootMargin = '120px 0px', intervalMs = 60, onAfterPaint = null } = {}) {
    const host = this;
    const visibleMap = new Map();
    let rafId = 0;
    let lastPaintMs = 0;
    let paused = false;

    const tick = (now) => {
      rafId = 0;
      if (paused || !visibleMap.size || document.hidden) return;
      if (now - lastPaintMs >= intervalMs) {
        lastPaintMs = now;
        const sec = now / 1000;
        for (const [cvs, entry] of visibleMap.entries()) {
          if (!cvs.isConnected) {
            visibleMap.delete(cvs);
            continue;
          }
          const ok = this.renderFrame({
            canvas: cvs,
            plan: entry.plan,
            item: entry.item,
            timeSec: sec + (entry.phaseOffset || 0),
          });
          if (ok && onAfterPaint) onAfterPaint(cvs, entry);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId && !paused && visibleMap.size && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          for (const ent of entries) {
            const cvs = ent.target.querySelector('canvas') || ent.target;
            const entry = ent.target._vtpEntry;
            if (!cvs || !entry) continue;
            if (ent.isIntersecting) {
              visibleMap.set(cvs, entry);
              const ok = this.renderFrame({
                canvas: cvs,
                plan: entry.plan,
                item: entry.item,
                timeSec: (performance.now() / 1000) + (entry.phaseOffset || 0),
              });
              if (ok && onAfterPaint) onAfterPaint(cvs, entry);
            } else {
              visibleMap.delete(cvs);
            }
          }
          start();
        }, { rootMargin })
      : null;

    onAnyFontLoaded(() => {
      invalidatePreviewCaches();
      const sec = performance.now() / 1000;
      for (const [cvs, entry] of visibleMap.entries()) {
        this.renderFrame({
          canvas: cvs,
          plan: entry.plan,
          item: entry.item,
          timeSec: sec + (entry.phaseOffset || 0),
        });
      }
    });

    return {
      observe(el, item, { phaseOffset = 0, plan = null, extra = null } = {}) {
        const resolvedPlan = plan || host.preparePlan({ item });
        el._vtpEntry = { item, phaseOffset, plan: resolvedPlan, extra };
        observer?.observe(el);
      },
      setPaused(next) {
        paused = Boolean(next);
        if (paused && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (!paused) {
          start();
        }
      },
      clear(container) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        observer?.disconnect();
        if (container) {
          for (const cvs of container.querySelectorAll('canvas')) {
            try { host.release(cvs); } catch {}
          }
        }
        visibleMap.clear();
      },
      start,
    };
  }
}

function present(ctx,surface,exact) {
  if (exact) {
    ctx.putImageData(surface.getContext('2d').getImageData(0,0,surface.width,surface.height),0,0);
  } else ctx.drawImage(surface,0,0);
}

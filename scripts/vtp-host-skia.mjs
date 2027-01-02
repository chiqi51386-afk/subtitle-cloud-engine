/**
 * VTP Headless Skia Render Host (`SkiaRenderHost`)
 * Bridges Node/Skia (`vn_sub_render.mjs`) with the shared `vtp-runtime.mjs` contract.
 */
import {
  FAMILY_IDS,
  ENGINE_MANIFESTS,
  getEngineManifest,
  detectFamilyId,
  resolveCanonicalKhmerFont,
  VtpKit,
  prepareProjectPlan,
  prepareUnifiedPlan,
  renderUnifiedFrame,
  drawVtpEffect,
  buildCharTimeline,
  buildTimelinePlan,
  resolveTimelineAt,
  frameTimeUs,
  frameTimeSec,
} from './vtp-runtime.mjs';

export class SkiaRenderHost {
  constructor(opts = {}) {
    this.locale = opts?.locale === 'km' ? 'km' : 'vi';
    this.fpsNum = Number(opts?.fpsNum) > 0 ? Number(opts.fpsNum) : 30;
    this.fpsDen = Number(opts?.fpsDen) > 0 ? Number(opts.fpsDen) : 1;
  }

  getManifest(itemOrFamily) {
    const fam = typeof itemOrFamily === 'string' && ENGINE_MANIFESTS[itemOrFamily]
      ? itemOrFamily
      : detectFamilyId(itemOrFamily);
    return getEngineManifest(fam);
  }

  getTemporalPaddingSec(itemOrFamily) {
    const m = this.getManifest(itemOrFamily);
    return {
      leadInSec: (Number(m?.temporalPaddingMs?.leadIn) || 400) / 1000,
      tailOutSec: (Number(m?.temporalPaddingMs?.tailOut) || 500) / 1000,
    };
  }

  attachCharTimeline(cues, locale = this.locale) {
    if (!Array.isArray(cues) || !cues.length) return [];
    return buildTimelinePlan(cues, locale).cues;
  }

  preparePlan(item, cues = null, adj = {}, opts = {}) {
    return prepareUnifiedPlan(item, cues, adj, {
      locale: this.locale,
      ...opts,
    });
  }

  clearCanvas(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (ctx && typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (ctx && typeof ctx.clearRect === 'function') {
      ctx.clearRect(0, 0, canvas.width || 720, canvas.height || 1280);
    }
  }

  renderFrame(canvas, plan, timeSec, opts = {}) {
    this.clearCanvas(canvas);
    return renderUnifiedFrame(canvas, plan, timeSec, { clear: false, ...opts });
  }

  frameTimeUs(frameIndex) {
    return frameTimeUs(frameIndex, this.fpsNum, this.fpsDen);
  }

  frameTimeSec(frameIndex) {
    return frameTimeSec(frameIndex, this.fpsNum, this.fpsDen);
  }
}

export function createSkiaRenderHost(opts = {}) {
  return new SkiaRenderHost(opts);
}

export {
  FAMILY_IDS,
  ENGINE_MANIFESTS,
  getEngineManifest,
  detectFamilyId,
  resolveCanonicalKhmerFont,
  VtpKit,
  prepareProjectPlan,
  prepareUnifiedPlan,
  renderUnifiedFrame,
  drawVtpEffect,
  buildCharTimeline,
  buildTimelinePlan,
  resolveTimelineAt,
  frameTimeUs,
  frameTimeSec,
};

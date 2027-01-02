#!/usr/bin/env node
/**
 * 字幕云引擎 (subtitle-cloud-engine) — Headless Lossless VideoKit-Kernel & Advent Renderer (vn_sub_render.mjs v8.2.3)
 * - 100% Authoritative Server Data Model: configured --base-url is the sole source of truth (optional X-Team-Token),
 *   atomic CAS font/asset caching with SFNT header validation.
 * - 5 Headless Linux Accuracy Guards: displaymatrix ±90°/270° autorotate sync, 10-bit HDR (HLG/PQ) BT.709 tonemap,
 *   odd-dimension even padding + A/V start_time sync, NotoEmoji-Bold fallback stack, and Canary non-empty pixel gate.
 * - Extreme Speed: Warm Render Daemon (--daemon-serve), FFmpeg :eval=init, libx264 -threads 0, <30ms --self-test.
 */
import fs from 'node:fs';
import { renderChromium } from './vtp-chromium.mjs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import http from 'node:http';
import crypto from 'node:crypto';
import { once } from 'node:events';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire, enableCompileCache } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createSkiaRenderHost, buildTimelinePlan, getEngineManifest, detectFamilyId, resolveCanonicalKhmerFont, prepareProjectPlan, prepareUnifiedPlan, drawVtpEffect } from './vtp-host-skia.mjs';
import vtpEffects from './vtp-extensions.mjs';

try { if (typeof enableCompileCache === 'function') enableCompileCache(); } catch {}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ENGINE_VERSION = '8.2.21';
const ENGINE_SEQ = 80221;
const USER_AGENT = 'subtitle-cloud-engine/8.1';
const DEFAULT_BASE_URL = 'https://vn-subtitle-cloud.fb-muse-dad32d.workers.dev';

const LEGACY_CACHE_ROOT = path.join(os.homedir(), '.cache', 'vn-subtitle-cloud');
const CACHE_ROOT = (() => {
  const envDir = String(process.env.SUB_CLOUD_CACHE_DIR || process.env.VN_SUB_CACHE_DIR || '').trim();
  return envDir ? path.resolve(envDir) : path.join(os.homedir(), '.cache', 'subtitle-cloud-engine');
})();
const RUNTIME_DIR = path.join(CACHE_ROOT, 'node_runtime');
const FONTS_CACHE_DIR = path.join(CACHE_ROOT, 'fonts');
const KERNEL_CACHE_DIR = path.join(CACHE_ROOT, 'vk-kernel');
const ITEMS_CACHE_DIR = path.join(CACHE_ROOT, 'items_cache');
const ELEMENTS_CACHE_DIR = path.join(CACHE_ROOT, 'elements');
const V8_CACHE_DIR = path.join(CACHE_ROOT, 'v8cache');
const FFMPEG_CAPS_FILE = path.join(CACHE_ROOT, 'ffmpeg_caps.json');

const KERNEL_FILES = [
  'reels-locale-text.js',
  'reels-text-direction.js',
  'reels-rich-text.js',
  'reels-anim-engine.js',
  'reels-style-engine.js',
  'reels-canvas-renderer.js',
  'reels-subtitle-processor.js',
  'reels-scroll-timing.js',
  'reels-audio-spectrum.js',
  'reels-overlay.js',
  'reels-ae-typography.js',
];
const SHARED_MODULE_FILES = ['vn-style-merge.js', 'vn-vfr-timeline.js'];

// Built-in offline fallback font mappings (56 VN + 27 KM) when custom --font is requested without Worker access
const BUILTIN_VN_FONTS = {
  'Alfa Slab One': 'fonts/AlfaSlabOne-Regular.ttf',
  'Allura': 'fonts/Allura-Regular.ttf',
  'Anton': 'fonts/Anton-Regular.ttf',
  'Archivo': 'fonts/Archivo-VariableFont-wght-Regular.ttf',
  'Arimo': 'fonts/Arimo-Bold.ttf',
  'Asap Condensed': 'fonts/AsapCondensed-Bold.ttf',
  'Bad Script': 'fonts/BadScript-Regular.ttf',
  'Baloo 2': 'fonts/Baloo2-VariableFont_wght.ttf',
  'Barlow Condensed': 'fonts/BarlowCondensed-Bold.ttf',
  'Be Vietnam Pro': 'fonts/BeVietnamPro-Bold.ttf',
  'Bricolage Grotesque': 'fonts/BricolageGrotesque-VariableFont_opsz,wdth,wght.ttf',
  'Calistoga': 'fonts/Calistoga-Regular.ttf',
  'Carattere': 'fonts/Carattere-Regular.ttf',
  'Cormorant Garamond': 'fonts/CormorantGaramond-VariableFont-wght-Regular.ttf',
  'Dancing Script': 'fonts/DancingScript-VariableFont_wght.ttf',
  'Fira Sans': 'fonts/FiraSans-Bold.ttf',
  'Fjalla One': 'fonts/FjallaOne-Regular.ttf',
  'Francois One': 'fonts/FrancoisOne-Regular.ttf',
  'Fredoka': 'fonts/Fredoka-Bold.ttf',
  'Gelasio': 'fonts/Gelasio-VariableFont_wght.ttf',
  'Great Vibes': 'fonts/GreatVibes-Regular.ttf',
  'Inter': 'fonts/Inter-VariableFont-wght-Regular.ttf',
  'Josefin Sans': 'fonts/JosefinSans-VariableFont-wght-Regular.ttf',
  'Lato': 'fonts/Lato-Bold.ttf',
  'League Gothic': 'fonts/LeagueGothic-Regular-VariableFont_wdth.ttf',
  'League Spartan': 'fonts/LeagueSpartan-VariableFont-wght-Regular.ttf',
  'LiberationSans': 'fonts/LiberationSans-Bold.ttf',
  'Lobster': 'fonts/Lobster-Regular.ttf',
  'Lora': 'fonts/Lora-Bold.ttf',
  'Manrope': 'fonts/Manrope-VariableFont_wght-Regular.ttf',
  'Merienda': 'fonts/Merienda-VariableFont_wght.ttf',
  'Merriweather': 'fonts/Merriweather-VariableFont-wght-Regular.ttf',
  'Montserrat': 'fonts/Montserrat-Bold.ttf',
  'Noto Sans': 'fonts/NotoSans-VariableFont-wght-Regular.ttf',
  'Noto Serif': 'fonts/NotoSerif-VariableFont_wdth,wght.ttf',
  'Nunito': 'fonts/Nunito-VariableFont-wght-Regular.ttf',
  'Open Sans': 'fonts/OpenSans-Bold.ttf',
  'Oswald': 'fonts/Oswald-Bold.ttf',
  'Pacifico': 'fonts/Pacifico-Regular.ttf',
  'Pinyon Script': 'fonts/PinyonScript-Regular.ttf',
  'Playfair Display': 'fonts/PlayfairDisplay-VariableFont_wght.ttf',
  'Playwrite AT': 'fonts/PlaywriteAT-VariableFont_wght.ttf',
  'Playwrite NZ Basic': 'fonts/PlaywriteNZBasic-VariableFont_wght.ttf',
  'Prata': 'fonts/Prata-Regular.ttf',
  'Quicksand': 'fonts/Quicksand-VariableFont_wght-Regular.ttf',
  'Raleway': 'fonts/Raleway-VariableFont_wght-Regular.ttf',
  'Road Rage': 'fonts/RoadRage-Regular.ttf',
  'Roboto': 'fonts/Roboto-Bold.ttf',
  'Roboto Condensed': 'fonts/RobotoCondensed-VariableFont_wght.ttf',
  'Roboto Slab': 'fonts/RobotoSlab-VariableFont_wght.ttf',
  'Rowdies': 'fonts/Rowdies-Bold.ttf',
  'SN Pro': 'fonts/SNPro-VariableFont_wght.ttf',
  'Source Serif 4 Variable': 'fonts/SourceSerif4Variable-VariableFont-wght-Regular.ttf',
  'SourceCodeVF': 'fonts/SourceCodeVF-VariableFont-wght-Regular.ttf',
  'SourceSans3VF': 'fonts/SourceSans3VF-VariableFont-wght-Regular.ttf',
  'Tapestry': 'fonts/Tapestry-Regular.ttf',
  'TikTok Sans': 'fonts/TikTokSans-VariableFont_wght-Regular.ttf',
  'Yeseva One': 'fonts/YesevaOne-Regular.ttf',
};

const BUILTIN_KM_FONTS = {
  'Moul': 'fonts-km/Moul-Regular.ttf',
  'Moulpali': 'fonts-km/Moulpali-Regular.ttf',
  'Metal': 'fonts-km/Metal-Regular.ttf',
  'Odor Mean Chey': 'fonts-km/OdorMeanChey-Regular.ttf',
  'Preahvihear': 'fonts-km/Preahvihear-Regular.ttf',
  'Koulen': 'fonts-km/Koulen-Regular.ttf',
  'Bayon': 'fonts-km/Bayon-Regular.ttf',
  'Dangrek': 'fonts-km/Dangrek-Regular.ttf',
  'Kdam Thmor Pro': 'fonts-km/KdamThmorPro-Regular.ttf',
  'Konkhmer Sleokchher': 'fonts-km/KonkhmerSleokchher-Regular.ttf',
  'Bokor': 'fonts-km/Bokor-Regular.ttf',
  'Kantumruy Pro': 'fonts-km/KantumruyPro_wght.ttf',
  'Noto Sans Khmer': 'fonts-km/NotoSansKhmer_wdth_wght.ttf',
  'Koh Santepheap': 'fonts-km/KohSantepheap-Bold.ttf',
  'Nokora': 'fonts-km/Nokora_wght.ttf',
  'Siemreap': 'fonts-km/Siemreap.ttf',
  'Chenla': 'fonts-km/Chenla.ttf',
  'Noto Serif Khmer': 'fonts-km/NotoSerifKhmer_wdth_wght.ttf',
  'Battambang': 'fonts-km/Battambang-Bold.ttf',
  'Suwannaphum': 'fonts-km/Suwannaphum-Bold.ttf',
  'Hanuman': 'fonts-km/Hanuman_wght.ttf',
  'Content': 'fonts-km/Content-Bold.ttf',
  'Khmer': 'fonts-km/Khmer.ttf',
  'Taprom': 'fonts-km/Taprom-Regular.ttf',
  'Freehand': 'fonts-km/Freehand-Regular.ttf',
  'Fasthand': 'fonts-km/Fasthand-Regular.ttf',
  'Angkor': 'fonts-km/Angkor-Regular.ttf',
};

const BUILTIN_VN_TO_KM = {
  'Alfa Slab One': 'Konkhmer Sleokchher', 'Anton': 'Koulen', 'Asap Condensed': 'Bayon',
  'Barlow Condensed': 'Bayon', 'Fjalla One': 'Dangrek', 'Francois One': 'Koulen',
  'League Gothic': 'Bokor', 'League Spartan': 'Kdam Thmor Pro', 'Oswald': 'Dangrek',
  'Road Rage': 'Angkor', 'Roboto Condensed': 'Bayon', 'Rowdies': 'Konkhmer Sleokchher',
  'Bricolage Grotesque': 'Kdam Thmor Pro', 'Calistoga': 'Angkor',
  'Cormorant Garamond': 'Metal', 'Gelasio': 'Suwannaphum', 'Lora': 'Battambang',
  'Merriweather': 'Noto Serif Khmer', 'Noto Serif': 'Noto Serif Khmer', 'Playfair Display': 'Moul',
  'Prata': 'Moulpali', 'Roboto Slab': 'Hanuman', 'Source Serif 4 Variable': 'Noto Serif Khmer',
  'Tapestry': 'Odor Mean Chey', 'Yeseva One': 'Preahvihear',
  'Archivo': 'Kantumruy Pro', 'Arimo': 'Noto Sans Khmer', 'Baloo 2': 'Koh Santepheap',
  'Be Vietnam Pro': 'Kantumruy Pro', 'Fira Sans': 'Nokora', 'Fredoka': 'Koh Santepheap',
  'Inter': 'Kantumruy Pro', 'Josefin Sans': 'Chenla', 'Lato': 'Siemreap',
  'LiberationSans': 'Noto Sans Khmer', 'Manrope': 'Kantumruy Pro', 'Montserrat': 'Nokora',
  'Noto Sans': 'Noto Sans Khmer', 'Nunito': 'Koh Santepheap', 'Open Sans': 'Siemreap',
  'Quicksand': 'Chenla', 'Raleway': 'Chenla', 'Roboto': 'Noto Sans Khmer',
  'SN Pro': 'Kantumruy Pro', 'SourceCodeVF': 'Kdam Thmor Pro', 'SourceSans3VF': 'Content',
  'TikTok Sans': 'Nokora',
  'Allura': 'Fasthand', 'Bad Script': 'Freehand', 'Carattere': 'Taprom',
  'Dancing Script': 'Taprom', 'Great Vibes': 'Fasthand', 'Lobster': 'Angkor',
  'Merienda': 'Freehand', 'Pacifico': 'Taprom', 'Pinyon Script': 'Fasthand',
  'Playwrite AT': 'Freehand', 'Playwrite NZ Basic': 'Freehand',
};

const BUILTIN_VN_FONTS_LOWER = Object.fromEntries(Object.entries(BUILTIN_VN_FONTS).map(([k, v]) => [k.toLowerCase(), [k, v]]));
const BUILTIN_KM_FONTS_LOWER = Object.fromEntries(Object.entries(BUILTIN_KM_FONTS).map(([k, v]) => [k.toLowerCase(), [k, v]]));
const BUILTIN_VN_TO_KM_LOWER = Object.fromEntries(Object.entries(BUILTIN_VN_TO_KM).map(([k, v]) => [k.toLowerCase(), v]));

function mapFontToKhmerLocal(fam) {
  const raw = String(fam || '').trim();
  if (!raw) return 'Kantumruy Pro';
  const hit = BUILTIN_KM_FONTS_LOWER[raw.toLowerCase()];
  if (hit) return hit[0];
  return BUILTIN_VN_TO_KM[raw] || BUILTIN_VN_TO_KM_LOWER[raw.toLowerCase()] || 'Kantumruy Pro';
}

function assertSafeBaseUrl(rawUrl) {
  const u = new URL(rawUrl);
  const isLoopback = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isLoopback)) {
    throw new Error(`Unsafe --base-url protocol (${u.protocol}): HTTPS required for non-local hosts.`);
  }
  return u.origin;
}

function safeResolveWithin(baseDir, untrustedName) {
  const clean = path.basename(String(untrustedName || '').trim());
  if (!clean || clean === '.' || clean === '..') {
    throw new Error(`Invalid filename: ${untrustedName}`);
  }
  const absBase = path.resolve(baseDir) + path.sep;
  const resolved = path.resolve(baseDir, clean);
  if (!resolved.startsWith(absBase)) {
    throw new Error(`Path traversal blocked: ${untrustedName}`);
  }
  return resolved;
}

function safeResolveSubpathWithin(baseDir, relPath) {
  const raw = String(relPath || '').trim().replace(/\\/g, '/').replace(/^\/+/, '');
  if (!raw || raw.includes('..') || raw.includes('\0') || /^[A-Za-z]:/.test(raw)) {
    throw new Error(`Invalid relative path: ${relPath}`);
  }
  const absBase = path.resolve(baseDir) + path.sep;
  const resolved = path.resolve(baseDir, ...raw.split('/').filter(Boolean));
  if (!resolved.startsWith(absBase)) {
    throw new Error(`Path traversal blocked: ${relPath}`);
  }
  return resolved;
}

function parseArgs(argv) {
  const normArgv = (Array.isArray(argv) && typeof argv[0] === 'string' && argv[0].startsWith('-'))
    ? ['node', __filename, ...argv]
    : (Array.isArray(argv) ? argv : process.argv);
  const out = {
    baseUrl: process.env.VN_SUB_BASE_URL || DEFAULT_BASE_URL,
    token: String(process.env.VN_SUB_TOKEN || '').trim(),
    code: '',
    video: '',
    srt: '',
    out: '',
    fs: '',
    scale: '',
    dx: '',
    dy: '',
    pos_x: '',
    pos_y: '',
    align: '',
    wrap_w: '',
    wrap_lines: '',
    max_words: '',
    tc: '',
    hc: '',
    stroke_on: '',
    sw: '',
    sc: '',
    box: '',
    bc: '',
    bo: '',
    br: '',
    bold: '',
    italic: '',
    ov_w: '',
    ov_h: '',
    lh: '',
    ls: '',
    font: '',
    anim: '',
    text: '',
    overrideJson: '',
    elements: '',
    workers: 'auto',
    locale: '',
    probeFrame: '',
    probeOut: '',
    selfTest: false,
    daemonServe: false,
    endpoint: '',
    idleMs: '600000',
  };
  const boolFlags = new Set(['--self-test', '--daemon-serve']);
  const flagMap = {
    '--base-url': 'baseUrl',
    '--token': 'token',
    '--code': 'code',
    '--video': 'video',
    '--srt': 'srt',
    '--out': 'out',
    '--fs': 'fs',
    '--font-size': 'fs',
    '--scale': 'scale',
    '--dx': 'dx',
    '--dy': 'dy',
    '--pos-x': 'pos_x',
    '--pos-y': 'pos_y',
    '--align': 'align',
    '--wrap-w': 'wrap_w',
    '--wrap-lines': 'wrap_lines',
    '--max-words': 'max_words',
    '--tc': 'tc',
    '--hc': 'hc',
    '--stroke-on': 'stroke_on',
    '--sw': 'sw',
    '--sc': 'sc',
    '--box': 'box',
    '--bc': 'bc',
    '--bo': 'bo',
    '--br': 'br',
    '--bold': 'bold',
    '--italic': 'italic',
    '--ov-w': 'ov_w',
    '--ov-h': 'ov_h',
    '--lh': 'lh',
    '--ls': 'ls',
    '--font': 'font',
    '--anim': 'anim',
    '--text': 'text',
    '--override-json': 'overrideJson',
    '--elements': 'elements',
    '--workers': 'workers',
    '--locale': 'locale',
    '--probe-frame': 'probeFrame',
    '--probe-out': 'probeOut',
    '--endpoint': 'endpoint',
    '--idle-ms': 'idleMs',
  };
  for (let i = 2; i < normArgv.length; i++) {
    const a = String(normArgv[i] ?? '');
    if (a === '--self-test') { out.selfTest = true; continue; }
    if (a === '--daemon-serve') { out.daemonServe = true; continue; }
    const eqIdx = a.indexOf('=');
    if (eqIdx > 0) {
      const k = a.slice(0, eqIdx);
      if (boolFlags.has(k)) {
        const v = a.slice(eqIdx + 1).trim().toLowerCase();
        out[k === '--self-test' ? 'selfTest' : 'daemonServe'] = (v === '' || v === '1' || v === 'true');
        continue;
      }
      const key = flagMap[k];
      if (key) out[key] = a.slice(eqIdx + 1);
    } else if (flagMap[a]) {
      out[flagMap[a]] = normArgv[++i] ?? '';
    }
  }
  out.baseUrl = String(out.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
  out.token = String(out.token || '').trim();
  return out;
}

function ensureNapiCanvas() {
  const localCandidates = [
    path.join(__dirname, 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(__dirname, '..', 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(__dirname, '..', '..', 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(process.cwd(), 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(RUNTIME_DIR, 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(LEGACY_CACHE_ROOT, 'node_runtime', 'node_modules', '@napi-rs', 'canvas', 'package.json'),
  ];
  for (const cand of localCandidates) {
    if (fs.existsSync(cand)) {
      const req = createRequire(cand);
      return req('@napi-rs/canvas');
    }
  }
  fs.mkdirSync(RUNTIME_DIR, { recursive: true });
  const pkgPath = path.join(RUNTIME_DIR, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    fs.writeFileSync(pkgPath, '{"private":true}\n', 'utf8');
  }
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  process.stderr.write(`[subtitle-cloud-engine] Bootstrapping @napi-rs/canvas@1.1.1 into ${RUNTIME_DIR} ...\n`);
  const res = spawnSync(
    npmCmd,
    ['install', '--prefix', RUNTIME_DIR, '@napi-rs/canvas@1.1.1', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'],
    { stdio: 'inherit', shell: process.platform === 'win32', windowsHide: true }
  );
  if (res.status !== 0) {
    throw new Error(`Failed to install @napi-rs/canvas@1.1.1 (exit ${res.status})`);
  }
  const req = createRequire(pkgPath);
  return req('@napi-rs/canvas');
}

let _activeRequestToken = '';
let _tmpWriteSeq = 0;
const _inflightCachedDownloads = new Map();

function getEffectiveToken(explicitToken = '') {
  const t = String(explicitToken || _activeRequestToken || process.env.VN_SUB_TOKEN || '').trim();
  return t;
}

function buildFetchHeaders(token = '', extra = {}) {
  const headers = { 'User-Agent': USER_AGENT, ...extra };
  const effTok = getEffectiveToken(token);
  if (effTok) headers['X-Team-Token'] = effTok;
  return headers;
}

function isFontFilePath(filePath) {
  return /\.(ttf|otf)$/i.test(String(filePath || ''));
}

function isValidFontMagic(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
  const tagU32 = buf.readUInt32BE(0);
  if (tagU32 === 0x00010000) return true;
  const tagAscii = buf.subarray(0, 4).toString('ascii');
  return tagAscii === 'OTTO' || tagAscii === 'true' || tagAscii === 'ttcf';
}

function isValidFontFile(filePath) {
  try {
    const st = fs.statSync(filePath);
    if (!st.isFile() || st.size < 12) return false;
    const fd = fs.openSync(filePath, 'r');
    try {
      const hdr = Buffer.allocUnsafe(12);
      const n = fs.readSync(fd, hdr, 0, 12, 0);
      return n === 12 && isValidFontMagic(hdr);
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return false;
  }
}

async function fetchBuffer(url, noCache = false, timeoutMs = 8000, token = '') {
  const extra = {};
  if (noCache) extra['Cache-Control'] = 'no-cache, no-store';
  const headers = buildFetchHeaders(token, extra);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error(`Timeout after ${timeoutMs}ms: ${url}`)), timeoutMs);
  try {
    const resp = await fetch(url, { headers, signal: ac.signal });
    if (!resp.ok) {
      const err = new Error(`HTTP ${resp.status} fetching ${url}`);
      err.status = resp.status;
      throw err;
    }
    return Buffer.from(await resp.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url, timeoutMs = 5000, cacheBust = true, token = '') {
  let finalUrl = url;
  if (cacheBust) {
    const sep = url.includes('?') ? '&' : '?';
    finalUrl = `${url}${sep}_t=${Date.now()}`;
  }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error(`Timeout after ${timeoutMs}ms: ${url}`)), timeoutMs);
  try {
    const resp = await fetch(finalUrl, {
      headers: buildFetchHeaders(token, {
        'Cache-Control': 'no-cache, no-store',
        'Pragma': 'no-cache',
      }),
      signal: ac.signal,
    });
    const text = await resp.text();
    let data;
    try { data = JSON.parse(text); } catch {
      const err = new Error(`Invalid JSON from ${url} (HTTP ${resp.status}): ${text.slice(0, 200)}`);
      err.status = resp.status;
      throw err;
    }
    if (!resp.ok || data.ok === false) {
      const err = new Error(`API error from ${url} (HTTP ${resp.status}): ${JSON.stringify(data)}`);
      err.status = resp.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function writeFileAtomic(destPath, buf, mode = undefined) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  let tmpPath = `${destPath}.tmp.${process.pid}.${Date.now()}`;
  if (fs.existsSync(tmpPath)) {
    tmpPath = `${tmpPath}.${++_tmpWriteSeq}`;
  }
  try {
    const writeOpts = mode !== undefined ? { mode } : undefined;
    fs.writeFileSync(tmpPath, buf, writeOpts);
    const st = fs.statSync(tmpPath);
    if (!st || st.size <= 0) {
      throw new Error(`Refusing empty atomic write for ${destPath}`);
    }
    fs.renameSync(tmpPath, destPath);
    if (mode !== undefined && process.platform !== 'win32') {
      try { fs.chmodSync(destPath, mode); } catch {}
    }
  } catch (err) {
    try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch {}
    throw err;
  }
}

async function ensureCachedFile(url, destPath, force = false, fallbackUrls = [], timeoutMs = 8000, token = '') {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const expectFont = isFontFilePath(destPath);
  if (!force && fs.existsSync(destPath)) {
    if (expectFont) {
      if (isValidFontFile(destPath)) return destPath;
      try { fs.unlinkSync(destPath); } catch {}
    } else {
      try {
        if (fs.statSync(destPath).size > 0) return destPath;
      } catch {}
    }
  }

  const inflightKey = `${path.resolve(destPath)}|${force ? '1' : '0'}`;
  if (_inflightCachedDownloads.has(inflightKey)) {
    return _inflightCachedDownloads.get(inflightKey);
  }

  const work = (async () => {
    const urls = [url, ...fallbackUrls.filter(Boolean)];
    let lastErr = null;
    for (const u of urls) {
      try {
        const buf = await fetchBuffer(u, force, timeoutMs, token);
        if (!buf || buf.length === 0) {
          throw new Error(`Empty response (0 bytes) from ${u}`);
        }
        if (expectFont && !isValidFontMagic(buf)) {
          throw new Error(`Invalid font magic header (${buf.subarray(0, 4).toString('hex')}) from ${u}`);
        }
        writeFileAtomic(destPath, buf);
        return destPath;
      } catch (err) {
        lastErr = err;
      }
    }
    if (fs.existsSync(destPath)) {
      if (expectFont ? isValidFontFile(destPath) : fs.statSync(destPath).size > 0) {
        return destPath;
      }
    }
    throw lastErr || new Error(`Failed to fetch ${url}`);
  })().finally(() => {
    _inflightCachedDownloads.delete(inflightKey);
  });

  _inflightCachedDownloads.set(inflightKey, work);
  return work;
}

async function ensureKernelFiles(baseUrl, token = '') {
  const localDir = path.join(__dirname, 'vk-kernel');
  if (KERNEL_FILES.every((f) => fs.existsSync(path.join(localDir, f)))) {
    return { kernelDir: localDir, needRefresh: false, verFile: null, remoteVer: null };
  }
  fs.mkdirSync(KERNEL_CACHE_DIR, { recursive: true });
  const verFile = path.join(KERNEL_CACHE_DIR, 'version.json');
  let needRefresh = !KERNEL_FILES.every((f) => fs.existsSync(path.join(KERNEL_CACHE_DIR, f)))
    || !SHARED_MODULE_FILES.every((f) => fs.existsSync(path.join(KERNEL_CACHE_DIR, f)));
  let remoteVer = null;
  try {
    remoteVer = await fetchJson(`${baseUrl}/vk-kernel/version.json`, 3000, true, token);
    const localVer = fs.existsSync(verFile) ? JSON.parse(fs.readFileSync(verFile, 'utf8')) : {};
    if (remoteVer.version !== localVer.version || remoteVer.videokit !== localVer.videokit) {
      needRefresh = true;
    }
  } catch {}
  await Promise.all(
    KERNEL_FILES.map((f) =>
      ensureCachedFile(
        `${baseUrl}/vk-kernel/${f}?_t=${Date.now()}`,
        path.join(KERNEL_CACHE_DIR, f),
        needRefresh,
        [],
        6000,
        token
      )
    )
  );
  return { kernelDir: KERNEL_CACHE_DIR, needRefresh, verFile, remoteVer };
}

async function loadSharedModules(baseUrl, forceRefresh = false, token = '') {
  const resolveModulePath = async (filename) => {
    const localPath = path.join(__dirname, filename);
    if (fs.existsSync(localPath)) return localPath;
    const cachedPath = path.join(KERNEL_CACHE_DIR, filename);
    await ensureCachedFile(
      `${baseUrl}/${filename}?_t=${Date.now()}`,
      cachedPath,
      forceRefresh,
      [],
      6000,
      token
    );
    return cachedPath;
  };
  const [mergePath, vfrPath] = await Promise.all([
    resolveModulePath('vn-style-merge.js'),
    resolveModulePath('vn-vfr-timeline.js'),
  ]);
  const [styleMergeMod, vfrTimelineMod] = await Promise.all([
    import(pathToFileURL(mergePath).href),
    import(pathToFileURL(vfrPath).href),
  ]);
  return { styleMergeMod, vfrTimelineMod, mergePath, vfrPath };
}

async function resolveAdventPlayerPath(baseUrl, forceRefreshOrToken = false, token = '', forceRefreshFlag = false) {
  const forceRefresh = typeof forceRefreshOrToken === 'boolean'
    ? forceRefreshOrToken
    : Boolean(forceRefreshFlag);
  const effToken = typeof forceRefreshOrToken === 'string'
    ? forceRefreshOrToken
    : (token || '');
  const localPath = path.join(__dirname, 'advent', 'player.js');
  if (fs.existsSync(localPath)) return localPath;
  const cachedPath = path.join(CACHE_ROOT, 'advent', 'player.js');
  const url = forceRefresh
    ? `${baseUrl}/advent/player.js?_t=${Date.now()}`
    : `${baseUrl}/advent/player.js`;
  await ensureCachedFile(
    url,
    cachedPath,
    forceRefresh,
    [],
    6000,
    effToken
  );
  return cachedPath;
}

const _PNG_CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function pngChunk(typeStr, dataBuf) {
  const len = dataBuf.length;
  const out = Buffer.allocUnsafe(12 + len);
  out.writeUInt32BE(len, 0);
  out.write(typeStr, 4, 4, 'ascii');
  if (len > 0) dataBuf.copy(out, 8);
  let c = 0xffffffff;
  for (let i = 4; i < 8 + len; i++) c = _PNG_CRC_TABLE[(c ^ out[i]) & 0xff] ^ (c >>> 8);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + len);
  return out;
}

function encodeFastOpaqueProbePng(canvas, width, height) {
  if (typeof canvas?.data !== 'function') return canvas.toBuffer('image/png');
  const px = canvas.data();
  const expected = width * height * 4;
  if (!px || px.length < expected || px[3] !== 255 || px[expected - 1] !== 255) {
    return canvas.toBuffer('image/png');
  }
  // ColorType 6 (RGBA) with zero-JS-pixel-loop row memcpy (~6ms vs ~90ms Skia PNG; safe because A=255 -> premul === straight)
  const rowBytes = width * 4;
  const stride = 1 + rowBytes;
  const raw = Buffer.allocUnsafe(stride * height);
  const pbuf = Buffer.from(px.buffer, px.byteOffset, expected);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // Filter type 0 (None)
    pbuf.copy(raw, y * stride + 1, y * rowBytes, (y + 1) * rowBytes);
  }
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 1 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function readVmCachedMeta(absPath, vmFilename) {
  let stat = null;
  try { stat = fs.statSync(absPath); } catch { return { stat: null, cachedData: undefined, cachePath: '', hdrSize: 0, v8Buf: null }; }
  const v8Tag = String(process.versions.v8 || 'v8');
  const safeName = String(vmFilename || path.basename(absPath)).replace(/[^A-Za-z0-9_.-]/g, '_');
  const cachePath = path.join(V8_CACHE_DIR, `${safeName}.v8c`);
  const v8Buf = Buffer.from(v8Tag, 'utf8');
  const hdrSize = 8 + 16 + 2 + v8Buf.length;
  try {
    const raw = fs.readFileSync(cachePath);
    if (
      raw.length > hdrSize &&
      raw.subarray(0, 8).toString('ascii') === 'VKV8C001' &&
      raw.readDoubleLE(8) === stat.size &&
      raw.readDoubleLE(16) === stat.mtimeMs &&
      raw.readUInt16LE(24) === v8Buf.length &&
      raw.subarray(26, hdrSize).equals(v8Buf)
    ) {
      return { stat, cachedData: raw.subarray(hdrSize), cachePath, hdrSize, v8Buf };
    }
  } catch {}
  return { stat, cachedData: undefined, cachePath, hdrSize, v8Buf };
}

function writeVmCachedData(meta, script) {
  if (!meta?.stat || !meta.cachePath) return;
  try {
    const cd = script.createCachedData();
    if (!cd || cd.length === 0) return;
    fs.mkdirSync(V8_CACHE_DIR, { recursive: true });
    const hdr = Buffer.allocUnsafe(meta.hdrSize);
    hdr.write('VKV8C001', 0, 8, 'ascii');
    hdr.writeDoubleLE(meta.stat.size, 8);
    hdr.writeDoubleLE(meta.stat.mtimeMs, 16);
    hdr.writeUInt16LE(meta.v8Buf.length, 24);
    meta.v8Buf.copy(hdr, 26);
    const tmp = `${meta.cachePath}.tmp_${process.pid}_${Math.random().toString(36).slice(2, 6)}`;
    fs.writeFileSync(tmp, Buffer.concat([hdr, cd]));
    try { fs.renameSync(tmp, meta.cachePath); } catch {
      try { fs.unlinkSync(tmp); } catch {}
    }
  } catch {}
}

function tryRunVmCacheHit(absPath, vmFilename) {
  const meta = readVmCachedMeta(absPath, vmFilename);
  if (!meta.cachedData) return false;
  const code = fs.readFileSync(absPath, 'utf8');
  const script = new vm.Script(code, { filename: vmFilename, cachedData: meta.cachedData });
  if (script.cachedDataRejected) return false;
  script.runInThisContext();
  return true;
}

function runVmFileCached(absPath, vmFilename) {
  const code = fs.readFileSync(absPath, 'utf8');
  const meta = readVmCachedMeta(absPath, vmFilename);
  const script = new vm.Script(
    code,
    meta.cachedData ? { filename: vmFilename, cachedData: meta.cachedData } : { filename: vmFilename }
  );
  if (meta.stat && (!meta.cachedData || script.cachedDataRejected)) {
    writeVmCachedData(meta, script);
  }
  return script.runInThisContext();
}

function selectKernelFilesForItem(_item) {
  // Always mount all 11 kernel modules unconditionally (V8 bytecode cache <3ms)
  // so headless Skia has 100% identical globals to browser vk-kernel.bundle.min.js.
  return KERNEL_FILES.slice();
}

function mountVideoKitKernelInProcess(napi, kernelDir, kernelFiles = KERNEL_FILES) {
  const { createCanvas, Path2D, Image: RawImage, DOMMatrix, DOMPoint, DOMRect } = napi;

  class PatchedImage extends RawImage {
    set src(val) {
      if (typeof val === 'string' && val.startsWith('data:image/svg+xml') && !val.includes(';base64,')) {
        const comma = val.indexOf(',');
        if (comma !== -1) {
          const decoded = decodeURIComponent(val.slice(comma + 1));
          super.src = Buffer.from(decoded, 'utf8');
          return;
        }
      }
      super.src = val;
    }
    get src() {
      return super.src;
    }
  }

  globalThis.window = globalThis;
  globalThis.self = globalThis;
  globalThis.__vnCreateCanvas = createCanvas;
  globalThis.Path2D = Path2D;
  globalThis.Image = PatchedImage;
  if (DOMMatrix) globalThis.DOMMatrix = DOMMatrix;
  if (DOMPoint) globalThis.DOMPoint = DOMPoint;
  if (DOMRect) globalThis.DOMRect = DOMRect;
  globalThis.devicePixelRatio = 1;
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  if (!globalThis.navigator) {
    Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Node-NapiCanvas' }, configurable: true });
  }
  globalThis.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 16);
  globalThis.cancelAnimationFrame = clearTimeout;
  globalThis.document = {
    createElement(tag) {
      const t = String(tag || '').toLowerCase();
      if (t === 'canvas') return createCanvas(1080, 1920);
      if (t === 'img') return new Image();
      return {
        style: {},
        getContext: () => createCanvas(2, 2).getContext('2d'),
        addEventListener: () => {},
      };
    },
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    body: { appendChild: () => {} },
    fonts: { check: () => true, ready: Promise.resolve() },
  };

  for (const f of kernelFiles) {
    runVmFileCached(path.join(kernelDir, f), f);
  }
}

function spawnExecAsync(cmd, args, { input = null, timeoutMs = 10000, maxStdoutBytes = 32 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'], windowsHide: true });
    const outChunks = [];
    let outLen = 0;
    let stderr = '';
    let settled = false;
    const timer = timeoutMs > 0 ? setTimeout(() => {
      if (settled) return;
      settled = true;
      try { child.kill(); } catch {}
      reject(new Error(`${cmd} timed out after ${timeoutMs}ms`));
    }, timeoutMs) : null;

    child.stdout.on('data', (c) => {
      if (outLen < maxStdoutBytes) {
        outChunks.push(c);
        outLen += c.length;
      }
    });
    child.stderr.on('data', (c) => {
      if (stderr.length < 65536) stderr += c.toString('utf8');
    });
    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      reject(err);
    });
    child.on('close', (status) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve({ status, stdoutBuf: Buffer.concat(outChunks), stderr });
    });

    if (input && child.stdin) {
      child.stdin.on('error', () => {});
      child.stdin.end(input);
    }
  });
}

async function probeVideoRawAsync(videoPath, quickOnly = false) {
  const fullStreamFields = 'stream=width,height,r_frame_rate,avg_frame_rate,nb_frames,duration,start_time,pix_fmt,color_space,color_transfer,color_primaries:stream_tags=rotate:stream_side_data=rotation';
  if (!quickOnly) {
    const [vRes, aRes] = await Promise.all([
      spawnExecAsync('ffprobe', [
        '-v', 'error',
        '-select_streams', 'v:0',
        '-read_intervals', '%+6',
        '-show_entries', `${fullStreamFields}:format=duration,start_time:packet=pts_time`,
        '-of', 'json',
        videoPath,
      ], { timeoutMs: 8000 }),
      spawnExecAsync('ffprobe', [
        '-v', 'error',
        '-select_streams', 'a:0',
        '-show_entries', 'stream=index,codec_type,start_time',
        '-of', 'json',
        videoPath,
      ], { timeoutMs: 5000 }).catch(() => ({ status: -1, stdoutBuf: Buffer.alloc(0) })),
    ]);

    if (vRes.status === 0) {
      try {
        const info = JSON.parse(vRes.stdoutBuf.toString('utf8') || '{}');
        if (info?.streams?.[0]) {
          if (aRes.status === 0) {
            try {
              const aInfo = JSON.parse(aRes.stdoutBuf.toString('utf8') || '{}');
              if (aInfo?.streams?.[0]) info.audioStream = aInfo.streams[0];
            } catch {}
          }
          return info;
        }
      } catch {}
    }
  }
  const fallback = await spawnExecAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'stream=index,codec_type,width,height,r_frame_rate,avg_frame_rate,nb_frames,duration,start_time,pix_fmt,color_space,color_transfer,color_primaries:stream_tags=rotate:stream_side_data=rotation',
    '-show_entries', 'format=duration,start_time',
    '-of', 'json',
    videoPath,
  ], { timeoutMs: 8000 });
  if (fallback.status !== 0) {
    throw new Error(`ffprobe failed on ${videoPath}: ${fallback.stderr || ''}`);
  }
  return JSON.parse(fallback.stdoutBuf.toString('utf8') || '{}');
}

function finalizeVideoPlan(probeRaw, vfrTimelineMod) {
  const streams = Array.isArray(probeRaw.streams) ? probeRaw.streams : [];
  const st = streams.find((s) => !s.codec_type || s.codec_type === 'video') || streams[0] || {};
  const audioStream = streams.find((s) => s.codec_type === 'audio') || probeRaw.audioStream || null;
  const fmt = probeRaw.format || {};
  const quickPlan = vfrTimelineMod.analyzeVideoTiming(st, fmt, null, audioStream);
  let plan = quickPlan;
  if (!quickPlan.isVfr && Array.isArray(probeRaw.packets) && probeRaw.packets.length >= 10) {
    const pts = [];
    for (const pkt of probeRaw.packets) {
      const v = parseFloat(pkt?.pts_time);
      if (Number.isFinite(v)) pts.push(v);
      if (pts.length >= 180) break;
    }
    if (pts.length >= 10) {
      plan = vfrTimelineMod.analyzeVideoTiming(st, fmt, pts, audioStream);
    }
  }
  return { ...plan, fps: plan.renderFps };
}

async function probePremultipliedModeAsync() {
  const bg = Buffer.alloc(4 * 4 * 4);
  for (let i = 0; i < bg.length; i += 4) { bg[i] = 255; bg[i + 1] = 255; bg[i + 2] = 255; bg[i + 3] = 255; }
  const fg = Buffer.alloc(4 * 4 * 4);
  for (let i = 0; i < fg.length; i += 4) { fg[i] = 128; fg[i + 1] = 0; fg[i + 2] = 0; fg[i + 3] = 128; }

  const runProbe = async (filter) => {
    const r = await spawnExecAsync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-i', 'color=c=white:s=4x4:d=0.04,format=yuv420p',
      '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '4x4', '-i', 'pipe:0',
      '-filter_complex', filter,
      '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1',
    ], { input: fg, timeoutMs: 4000 });
    if (r.status !== 0 || r.stdoutBuf.length < 3) return false;
    const red = r.stdoutBuf[0];
    const grn = r.stdoutBuf[1];
    const blu = r.stdoutBuf[2];
    return red >= 242 && grn <= 140 && blu <= 140;
  };

  try {
    if (await runProbe('[1:v]setparams=alpha_mode=premultiplied[s];[0:v][s]overlay=0:0:format=auto:alpha=premultiplied')) {
      return 'setparams';
    }
    if (await runProbe('[0:v][1:v]overlay=0:0:format=auto:alpha=premultiplied')) {
      return 'overlay_only';
    }
  } catch {}
  return false;
}

async function testEncoderWorkingAsync(codec) {
  try {
    const r = await spawnExecAsync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-i', 'color=c=black:s=64x64:d=0.04',
      '-c:v', codec, '-f', 'null', '-',
    ], { timeoutMs: 4000 });
    return r.status === 0;
  } catch {
    return false;
  }
}

function readCachedFfmpegCaps() {
  const TTL_MS = 7 * 86400 * 1000;
  try {
    if (fs.existsSync(FFMPEG_CAPS_FILE)) {
      const cached = JSON.parse(fs.readFileSync(FFMPEG_CAPS_FILE, 'utf8'));
      if (
        cached &&
        cached.version === 3 &&
        cached.platform === process.platform &&
        cached.arch === process.arch &&
        (Date.now() - Number(cached.checkedAt || 0)) < TTL_MS
      ) {
        return cached;
      }
    }
  } catch {}
  return null;
}

async function getFfmpegCapsAsync() {
  const cached = readCachedFfmpegCaps();
  if (cached) return cached;

  let encodersList = '';
  let filtersList = '';
  await Promise.all([
    spawnExecAsync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-encoders'], { timeoutMs: 4000 })
      .then((r) => { encodersList = r.stdoutBuf.toString('utf8'); })
      .catch(() => {}),
    spawnExecAsync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-filters'], { timeoutMs: 4000 })
      .then((r) => { filtersList = r.stdoutBuf.toString('utf8'); })
      .catch(() => {}),
  ]);

  const hasNvencListed = /\bh264_nvenc\b/.test(encodersList);
  const hasVtListed = /\bh264_videotoolbox\b/.test(encodersList);
  const hasX264Listed = /\blibx264\b/.test(encodersList);
  const hasTonemap = /\bzscale\b/.test(filtersList) && /\btonemap\b/.test(filtersList);

  const [nvencOk, vtOk, x264Ok, overlayPremul] = await Promise.all([
    hasNvencListed ? testEncoderWorkingAsync('h264_nvenc') : Promise.resolve(false),
    hasVtListed ? testEncoderWorkingAsync('h264_videotoolbox') : Promise.resolve(false),
    hasX264Listed ? Promise.resolve(true) : testEncoderWorkingAsync('libx264'),
    probePremultipliedModeAsync(),
  ]);

  const caps = {
    version: 3,
    platform: process.platform,
    arch: process.arch,
    checkedAt: Date.now(),
    h264_nvenc: nvencOk,
    h264_videotoolbox: vtOk,
    libx264: x264Ok,
    overlayPremultiplied: overlayPremul,
    hasTonemap,
  };
  try {
    writeFileAtomic(FFMPEG_CAPS_FILE, Buffer.from(JSON.stringify(caps, null, 2), 'utf8'));
  } catch {}
  return caps;
}

function buildVideoEncodeArgs(ffmpegCaps, height, isHdr = false) {
  let args;
  if (ffmpegCaps?.h264_nvenc) {
    args = ['-c:v', 'h264_nvenc', '-cq', '19', '-pix_fmt', 'yuv420p'];
  } else if (ffmpegCaps?.h264_videotoolbox) {
    args = ['-c:v', 'h264_videotoolbox', '-q:v', '65', '-pix_fmt', 'yuv420p'];
  } else {
    args = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-threads', '0'];
  }
  if (height >= 720 || isHdr) {
    args.push('-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709');
  }
  return args;
}

function checkPremultipliedCanvasData(napi, ffmpegCaps) {
  if (!ffmpegCaps?.overlayPremultiplied) return false;
  try {
    const testCvs = napi.createCanvas(1, 1);
    if (typeof testCvs.data !== 'function') return false;
    const tctx = testCvs.getContext('2d');
    tctx.clearRect(0, 0, 1, 1);
    tctx.fillStyle = 'rgba(255,0,0,0.5)';
    tctx.fillRect(0, 0, 1, 1);
    const px = testCvs.data();
    return Boolean(
      px &&
      px.length >= 4 &&
      Math.abs(px[0] - 128) <= 2 &&
      px[1] === 0 &&
      px[2] === 0 &&
      Math.abs(px[3] - 128) <= 2
    );
  } catch {
    return false;
  }
}

function normalizeVnText(s) {
  return String(s || '')
    .normalize('NFC')
    .replace(/(?<!\p{L})Giê[\s\-]?su(?!\p{L})/giu, 'Giê-su')
    .replace(/(?<!\p{L})Ki[\s\-]?tô(?!\p{L})/giu, 'Ki-tô');
}

import { parseSrtToRawCues, projectCues } from './vtp-project.mjs';

const IGNORED_FONT_NAMES = new Set(['asset', 'sans-serif', 'serif', 'monospace', 'system-ui', 'arial', 'helvetica', 'times new roman']);
const EMOJI_SYMBOL_RE = /[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F]/u;

function detectNeedsEmojiFallback({ overrideText = '', srtText = '', item = null, vStyle = null } = {}) {
  if (overrideText && EMOJI_SYMBOL_RE.test(overrideText)) return true;
  if (srtText && EMOJI_SYMBOL_RE.test(srtText)) return true;
  if (vStyle && vStyle.subtitle_phrase_emoji_mode === 'auto') return true;
  if (item?.adjustments?.subtitle_phrase_emoji_mode === 'auto') return true;
  const s = item?.style;
  if (s && typeof s === 'object') {
    if (s.subtitle_phrase_emoji_mode === 'auto' || s.raw_style_params?.subtitle_phrase_emoji_mode === 'auto') return true;
    if (typeof s.sample_text_vi === 'string' && EMOJI_SYMBOL_RE.test(s.sample_text_vi)) return true;
    if (typeof s.sample_text_km === 'string' && EMOJI_SYMBOL_RE.test(s.sample_text_km)) return true;
    if (Array.isArray(s.layers)) {
      for (const lay of s.layers) {
        if (!lay || lay.disabled) continue;
        for (const k of ['text', 'content', 'title_text', 'body_text', 'footer_text', 'cta_text', 'scroll_title']) {
          if (typeof lay[k] === 'string' && EMOJI_SYMBOL_RE.test(lay[k])) return true;
        }
      }
    }
  }
  return false;
}

function collectAllFontFamilies(item) {
  const set = new Set();
  const add = (val) => {
    const f = String(val || '').trim();
    if (f && !IGNORED_FONT_NAMES.has(f.toLowerCase())) set.add(f);
  };
  add(item.font_family);
  add(item.adjustments?.font);
  const s = item.style || {};
  if (s.engine === 'advent-1' || !s.raw_style_params?.font_family) {
    add(s.typography?.font_family);
  }
  add(s.raw_style_params?.font_family);
  add(s.raw_style_params?.fullpage_typewriter_title_font);
  for (const lay of s.layers || []) {
    for (const k of ['font_family', 'scroll_title_font_family', 'title_font_family', 'body_font_family', 'footer_font_family', 'font']) {
      add(lay?.[k]);
    }
  }
  return [...set];
}

function rewriteFontWithIsolatedAliases(fontStr, aliasMap) {
  if (!aliasMap || aliasMap.size === 0 || typeof fontStr !== 'string') return fontStr;
  const m = fontStr.match(/^(.*?\b\d+(?:\.\d+)?px\s+)(.+)$/i);
  if (!m) return fontStr;
  const prefix = m[1];
  const parts = m[2].split(',').map((rawPart) => {
    const part = rawPart.trim();
    const unquoted = part.replace(/^["']|["']$/g, '').trim();
    if (!unquoted || unquoted.startsWith('__vk_')) return part;
    const alias = aliasMap.get(unquoted.toLowerCase());
    return alias ? `"${alias}"` : part;
  });
  const emojiFam = aliasMap.get('__emoji__');
  if (emojiFam) {
    const hasEmoji = parts.some((p) => p.replace(/^["']|["']$/g, '').trim() === emojiFam);
    if (!hasEmoji) parts.push(`"${emojiFam}"`);
  }
  return prefix + parts.join(', ');
}

let _activeIsolatedFontMap = new Map();

function installIsolatedFontPatch(napi, aliasMap) {
  _activeIsolatedFontMap = aliasMap || new Map();
  const dummyCtx = napi.createCanvas(2, 2).getContext('2d');
  const proto = Object.getPrototypeOf(dummyCtx);
  const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'font') : null;
  if (!desc || !desc.set || !desc.get || proto._vkFontIsoPatched) return;
  Object.defineProperty(proto, 'font', {
    configurable: true,
    enumerable: true,
    get() {
      return desc.get.call(this);
    },
    set(val) {
      return desc.set.call(this, rewriteFontWithIsolatedAliases(String(val || ''), _activeIsolatedFontMap));
    },
  });
  proto._vkFontIsoPatched = true;
}

function resolveLocalFontOnDisk(fileName, relHint = '') {
  const cleanFile = path.basename(String(fileName || '').trim());
  if (!cleanFile) return null;
  const candidates = [
    path.join(__dirname, 'r2', 'fonts', cleanFile),
    path.join(__dirname, 'r2', 'fonts-km', cleanFile),
    path.join(__dirname, 'advent', cleanFile),
    path.join(__dirname, 'fonts', cleanFile),
    path.join(FONTS_CACHE_DIR, cleanFile),
  ];
  if (!process.env.SUB_CLOUD_CACHE_DIR && !process.env.VN_SUB_CACHE_DIR && path.resolve(CACHE_ROOT) !== path.resolve(LEGACY_CACHE_ROOT)) {
    candidates.push(path.join(LEGACY_CACHE_ROOT, 'fonts', cleanFile));
  }
  if (relHint) {
    try { candidates.unshift(safeResolveSubpathWithin(path.join(__dirname, 'r2'), relHint)); } catch {}
  }
  const expectFont = isFontFilePath(cleanFile);
  for (const p of candidates) {
    try {
      if (expectFont ? isValidFontFile(p) : (fs.existsSync(p) && fs.statSync(p).size > 0)) {
        return p;
      }
    } catch {}
  }
  return null;
}

async function getFontsMapWithFailover(baseUrl, isKm, neededFamilies, token = '') {
  const locale = isKm ? 'km' : 'vi';
  const cacheFile = path.join(CACHE_ROOT, `fonts_registry_${locale}.json`);
  const hasAllNeeded = (fmap) => {
    if (!fmap || typeof fmap !== 'object') return false;
    const lowerKeys = new Set(Object.keys(fmap).map((k) => k.toLowerCase()));
    return neededFamilies.every((f) => lowerKeys.has(f.toLowerCase()));
  };

  try {
    if (fs.existsSync(cacheFile)) {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      const fontsMap = cached?.fonts || cached;
      if (hasAllNeeded(fontsMap) && (Date.now() - fs.statSync(cacheFile).mtimeMs) < 24 * 3600 * 1000) {
        return fontsMap;
      }
    }
  } catch {}

  try {
    const regResp = await fetchJson(`${baseUrl}/api/v1/fonts`, 3500, true, token);
    const fontsMap = regResp?.fonts || {};
    if (Object.keys(fontsMap).length > 0) {
      try {
        writeFileAtomic(cacheFile, Buffer.from(JSON.stringify({ fonts: fontsMap }), 'utf8'));
      } catch {}
      return fontsMap;
    }
  } catch {}

  try {
    if (fs.existsSync(cacheFile)) {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      if (cached?.fonts) return cached.fonts;
    }
  } catch {}

  // Built-in offline font table (only maps family names to server `/r2/...` relative keys)
  const fallback = {};
  const srcMap = isKm ? BUILTIN_KM_FONTS : BUILTIN_VN_FONTS;
  for (const [fam, rel] of Object.entries(srcMap)) {
    fallback[fam] = { family: fam, web_ttf: rel, all_ttfs: [rel] };
  }
  return fallback;
}

async function resolveEmojiFallbackFontPath(baseUrl, item, token = '') {
  const emojiMeta = item?.assets?.emoji_fallback_font;
  const emojiFile = path.basename(String(emojiMeta?.file || 'NotoEmoji-Bold.ttf').trim()) || 'NotoEmoji-Bold.ttf';
  const emojiUrl = String(emojiMeta?.url || `${baseUrl}/r2/fonts/${encodeURI(emojiFile)}`);

  const localOrCached = resolveLocalFontOnDisk(emojiFile, `fonts/${emojiFile}`);
  if (localOrCached) return localOrCached;

  if (process.env.VN_SUB_NO_SYS_FONTS !== '1') {
    for (const sysPath of [
      '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',
      '/usr/share/fonts/noto/NotoColorEmoji.ttf',
    ]) {
      if (isValidFontFile(sysPath)) return sysPath;
    }
  }

  const dest = safeResolveWithin(FONTS_CACHE_DIR, emojiFile);
  return ensureCachedFile(emojiUrl, dest, false, [], 8000, token);
}

async function ensureAndRegisterItemFonts(GlobalFonts, baseUrl, item, classifyFontFileVariant, aliasMap, isKm, opts = {}) {
  const { token = '', needsEmojiFallback = false, daemonCtx = null } = opts;
  fs.mkdirSync(FONTS_CACHE_DIR, { recursive: true });
  const daemonKeys = daemonCtx?.registeredFontKeys || null;
  const registered = new Set();
  const candidates = [];
  const coveredFamiliesLower = new Set();

  for (const rf of item.assets?.required_fonts || []) {
    if (!rf?.url || !rf?.family) continue;
    let rawName = rf.file;
    if (!rawName) {
      try { rawName = path.basename(new URL(rf.url).pathname); } catch { rawName = path.basename(String(rf.url)); }
    }
    candidates.push({ family: rf.family, file: rawName, url: rf.url, relHint: '' });
    coveredFamiliesLower.add(String(rf.family).trim().toLowerCase());
  }

  // Skip GET /api/v1/fonts whenever item.assets.required_fonts already covers collectAllFontFamilies(item)
  const allNeeded = collectAllFontFamilies(item);
  const missingFamilies = allNeeded.filter((fam) => !coveredFamiliesLower.has(fam.toLowerCase()));

  if (missingFamilies.length > 0) {
    const fontsMap = await getFontsMapWithFailover(baseUrl, isKm, missingFamilies, token);
    const fontsMapLower = Object.fromEntries(
      Object.entries(fontsMap).map(([k, v]) => [k.toLowerCase(), v])
    );
    for (const fam of missingFamilies) {
      const info = fontsMap[fam] || fontsMapLower[fam.toLowerCase()];
      const builtinRel = isKm
        ? (BUILTIN_KM_FONTS_LOWER[fam.toLowerCase()]?.[1] || BUILTIN_KM_FONTS[mapFontToKhmerLocal(fam)])
        : BUILTIN_VN_FONTS_LOWER[fam.toLowerCase()]?.[1];
      const ttfs = info?.all_ttfs?.length ? info.all_ttfs : (info?.web_ttf ? [info.web_ttf] : (builtinRel ? [builtinRel] : []));
      for (const fk of ttfs) {
        const fname = path.basename(fk);
        candidates.push({ family: fam, file: fname, url: `${baseUrl}/r2/${encodeURI(fk)}`, relHint: fk });
      }
    }
  }

  // Sort deterministically: static Regular/Medium -> static Bold/ExtraBold -> VariableFont
  const deduped = [];
  const seenKey = new Set();
  for (const c of candidates) {
    const key = `${c.family.toLowerCase()}|${c.file.toLowerCase()}`;
    if (seenKey.has(key)) continue;
    seenKey.add(key);
    const meta = classifyFontFileVariant ? classifyFontFileVariant(c.file) : { priority: 0, weight: 400 };
    deduped.push({ ...c, meta });
  }
  deduped.sort((a, b) => (a.meta.priority - b.meta.priority) || (a.meta.weight - b.meta.weight));

  const registeredList = [];
  const registerOne = (family, localTtf, isEmojiFallback = false) => {
    const isoFam = family.startsWith('__vk_') ? family : `__vk_${family}`;
    const regKey = `${isoFam}|${localTtf}`;
    if (!registered.has(regKey)) {
      if (!daemonKeys || !daemonKeys.has(regKey)) {
        GlobalFonts.registerFromPath(localTtf, isoFam);
        if (daemonKeys) daemonKeys.add(regKey);
      }
      registered.add(regKey);
      if (aliasMap) {
        if (isEmojiFallback || isoFam === '__vk_NotoEmoji') {
          aliasMap.set('__emoji__', '__vk_NotoEmoji');
        } else {
          aliasMap.set(family.toLowerCase(), isoFam);
        }
      }
      registeredList.push({ family, localPath: localTtf, ...(isEmojiFallback ? { isEmojiFallback: true } : {}) });
    }
  };

  await Promise.all([
    ...deduped.map(async (c) => {
      try {
        let localTtf = resolveLocalFontOnDisk(c.file, c.relHint);
        if (!localTtf) {
          const dest = safeResolveWithin(FONTS_CACHE_DIR, c.file);
          localTtf = await ensureCachedFile(c.url, dest, false, [], 6000, token);
        }
        registerOne(c.family, localTtf, false);
      } catch {}
    }),
    needsEmojiFallback
      ? resolveEmojiFallbackFontPath(baseUrl, item, token)
          .then((emojiPath) => {
            if (emojiPath) registerOne('__vk_NotoEmoji', emojiPath, true);
          })
          .catch((err) => {
            process.stderr.write(`[subtitle-cloud-engine] Emoji fallback font warning: ${err?.message || err}\n`);
          })
      : Promise.resolve(),
  ]);

  return registeredList;
}

function buildRawOverridesFromArgs(args, overrideText) {
  const raw = {};
  const cliKeys = [
    'fs', 'scale', 'dx', 'dy', 'pos_x', 'pos_y', 'align', 'wrap_w', 'wrap_lines', 'max_words',
    'tc', 'hc', 'stroke_on', 'sw', 'sc', 'box', 'bc', 'bo', 'br', 'bold', 'italic',
    'ov_w', 'ov_h', 'lh', 'ls', 'font', 'anim',
  ];
  if (args.overrideJson) {
    let rawJsonText = args.overrideJson.trim();
    if (fs.existsSync(rawJsonText)) rawJsonText = fs.readFileSync(rawJsonText, 'utf8');
    try {
      const parsedOv = JSON.parse(rawJsonText);
      for (const [k, v] of Object.entries(parsedOv || {})) {
        if (v !== '' && v !== undefined && v !== null) raw[k] = v;
      }
    } catch {}
  }
  for (const k of cliKeys) {
    if (args[k] !== '' && args[k] !== undefined) raw[k] = args[k];
  }
  if (overrideText) raw.text = overrideText;
  return raw;
}

async function fetchItemTier1Raw(baseUrl, codeClean, queryOverrides, token = '') {
  try {
    const resp = await fetchJson(
      `${baseUrl}/api/v1/items/${encodeURIComponent(codeClean)}?${queryOverrides.toString()}`,
      4500,
      true,
      token
    );
    const item = resp?.item || null;
    if (item) {
      if (resp?.skills_version) {
        Object.defineProperty(item, '_remoteSkillsVersion', {
          value: String(resp.skills_version),
          enumerable: false,
          configurable: true,
        });
      }
      if (resp?.engine_version) {
        Object.defineProperty(item, '_remoteEngineVersion', {
          value: String(resp.engine_version),
          enumerable: false,
          configurable: true,
        });
      }
      if (resp?.engine_seq != null && Number.isFinite(Number(resp.engine_seq))) {
        Object.defineProperty(item, '_remoteEngineSeq', {
          value: Number(resp.engine_seq),
          enumerable: false,
          configurable: true,
        });
      }
    }
    return { item, error: null };
  } catch (err) {
    return { item: null, error: err };
  }
}

async function resolveItemWithFailover(baseUrl, codeClean, queryOverrides, isKm, preFetchedTier1 = undefined, token = '') {
  const upperCode = codeClean.trim().toUpperCase();
  const locale = isKm ? 'km' : 'vi';
  const cachePath = safeResolveWithin(path.join(ITEMS_CACHE_DIR, locale), `${upperCode}.json`);
  const hasQueryAdj = [...queryOverrides.keys()].some((k) => k !== 'preview' && k !== '_t');

  const fetched = preFetchedTier1 !== undefined
    ? preFetchedTier1
    : await fetchItemTier1Raw(baseUrl, codeClean, queryOverrides, token);
  const tier1 = fetched && typeof fetched === 'object' && 'item' in fetched ? fetched.item : fetched;
  const tier1Err = fetched && typeof fetched === 'object' && 'error' in fetched ? fetched.error : null;

  if (tier1 && tier1.id) {
    if (!hasQueryAdj) {
      try {
        writeFileAtomic(cachePath, Buffer.from(JSON.stringify(tier1), 'utf8'));
      } catch {}
    }
    return tier1;
  }

  const reason = tier1Err?.message ? `: ${tier1Err.message}` : '';
  throw new Error(`Item ${upperCode} not available from authoritative server (${baseUrl})${reason}`);
}

function buildEffectiveSubtitleStyle(item, mergeSubtitleStyleWithOverrides) {
  const def = globalThis.ReelsStyleEngine?.DEFAULT_SUBTITLE_STYLE || {};
  const s = item.style || {};
  const raw = s.raw_style_params || {};
  const merged = mergeSubtitleStyleWithOverrides(raw, item.adjustments || null, def);
  if (merged.anim_in_type === 'none' || item.adjustments?.anim === 'none') {
    merged.anim_in_type = 'none';
    merged.anim_in_duration = 0;
    merged.anim_out_type = 'none';
    merged.anim_out_duration = 0;
  }
  return merged;
}

async function reportTrackUse(baseUrl, code, event = 'render_complete', token = '') {
  try {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 2500);
    await fetch(`${baseUrl.replace(/\/+$/, '')}/api/v1/items/${encodeURIComponent(code)}/track-use`, {
      method: 'POST',
      headers: buildFetchHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ event, client: 'subtitle-cloud-engine' }),
      signal: ac.signal,
    });
    clearTimeout(timer);
  } catch {}
}

function isElementFrameLayout(elItem) {
  if (!elItem) return false;
  if (['动态边框', '粒子边框', '粒子特效', '组合模板'].includes(elItem.category)) return true;
  const layout = elItem.style?.layout;
  if (layout === 'border_frame' || layout === 'fullscreen_frame' || elItem.style?.fullscreen === true) return true;
  return false;
}

async function resolveExtraElements(baseUrl, elementsArg, W, H, isKm, token = '') {
  const rawCodes = String(elementsArg || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!rawCodes.length) return [];
  fs.mkdirSync(ELEMENTS_CACHE_DIR, { recursive: true });

  return Promise.all(
    rawCodes.map(async (elCode) => {
      const qOv = new URLSearchParams({ preview: '1' });
      const elItem = await resolveItemWithFailover(baseUrl, elCode, qOv, isKm, undefined, token);
      if (elItem.kind !== 'element' || !elItem.assets?.webm_alpha_url) {
        throw new Error(`--elements code ${elCode} is not a VP9 Alpha element (kind=${elItem.kind}).`);
      }
      const baseId = String(elItem.base_id || elItem.id || 'element').replace(/[^A-Za-z0-9_-]/g, '');
      const localBundled = path.join(__dirname, 'r2', 'webm', `${baseId}.webm`);
      let elPath;
      if (fs.existsSync(localBundled) && fs.statSync(localBundled).size > 0) {
        elPath = localBundled;
      } else {
        const cacheDest = safeResolveWithin(ELEMENTS_CACHE_DIR, `${baseId}.webm`);
        elPath = await ensureCachedFile(
          elItem.assets.webm_alpha_url,
          cacheDest,
          false,
          [`${baseUrl}/r2/webm/${encodeURI(baseId)}.webm`],
          15000,
          token
        );
      }
      const elAdj = elItem.adjustments || {};
      const scale = Number.isFinite(Number(elAdj.scale)) && Number(elAdj.scale) > 0 ? Number(elAdj.scale) : 1;
      const ox = Math.round(((Number(elAdj.dx) || 0) / 100) * W);
      const oy = Math.round(((Number(elAdj.dy) || 0) / 100) * H);
      return {
        code: elItem.id || elCode,
        baseId: elItem.base_id || elItem.id || elCode,
        path: elPath,
        isFrame: isElementFrameLayout(elItem),
        scale,
        ox,
        oy,
      };
    })
  );
}

function linkOverlayLayerRefs(taskOverlays, overlayCues) {
  const hasCues = Array.isArray(overlayCues) && overlayCues.length > 0;
  for (const ov of taskOverlays) {
    if (!ov || typeof ov !== 'object') continue;
    ov._allOverlays = taskOverlays;
    if (hasCues && ov.type === 'scroll' && !ov._taskSegments) {
      Object.defineProperty(ov, '_taskSegments', {
        value: overlayCues,
        writable: true,
        configurable: true,
        enumerable: false,
      });
    }
  }
}

function createAdventHostForRuntime(napi, baseUrl, isolatedFontMap, localOnly = false, token = '', daemonCtx = null) {
  const fetchMedia = async (file) => {
    const cleanRel = String(file || '').trim().replace(/\\/g, '/').replace(/^\/+/, '');
    const localAdvent = safeResolveSubpathWithin(path.join(__dirname, 'advent'), cleanRel);
    if (fs.existsSync(localAdvent) && fs.statSync(localAdvent).size > 0) return localAdvent;
    const flatCache = safeResolveWithin(path.join(CACHE_ROOT, 'advent-1'), path.basename(cleanRel));
    const relCache = safeResolveSubpathWithin(path.join(CACHE_ROOT, 'advent-1'), cleanRel);
    if (fs.existsSync(relCache) && fs.statSync(relCache).size > 0) return relCache;
    if (fs.existsSync(flatCache) && fs.statSync(flatCache).size > 0) return flatCache;
    if (localOnly) {
      throw new Error(`Missing cached Advent media in worker: ${cleanRel}`);
    }
    return ensureCachedFile(`${baseUrl}/advent/${encodeURI(cleanRel)}`, relCache, false, [], 8000, token);
  };

  const daemonKeys = daemonCtx?.registeredFontKeys || null;
  const adventAliases = daemonCtx?.adventLoadedFontAliases || null;

  return {
    create: (w, h) => napi.createCanvas(w, h),
    font: async (f, relPath) => {
      const isoFam = String(f).startsWith('__vk_') ? f : `__vk_${f}`;
      isolatedFontMap.set(String(f).toLowerCase(), isoFam);
      if (adventAliases) adventAliases.set(String(f).toLowerCase(), isoFam);
      let fp = null;
      if (relPath) {
        const safeRel = String(relPath).replace(/^\/+/, '').replace(/\.\./g, '');
        const fname = path.basename(safeRel);
        fp = resolveLocalFontOnDisk(fname, safeRel);
        if (!fp && !localOnly) {
          fp = await ensureCachedFile(
            `${baseUrl}/r2/${encodeURI(safeRel)}`,
            safeResolveWithin(FONTS_CACHE_DIR, fname),
            false,
            [],
            6000,
            token
          );
        }
      } else {
        fp = resolveLocalFontOnDisk(`${f}.ttf`) || await fetchMedia(`${f}.ttf`);
      }
      if (!fp) throw new Error(`Missing Advent font: ${f}`);
      const regKey = `${isoFam}|${fp}`;
      if (daemonKeys && daemonKeys.has(regKey)) return true;
      const res = napi.GlobalFonts.registerFromPath(fp, isoFam);
      if (daemonKeys) daemonKeys.add(regKey);
      return res;
    },
    image: async (file) => napi.loadImage(await fetchMedia(file)),
  };
}

function createFrameRendererContext({
  napi,
  item,
  useAdvent,
  useMaria19 = false,
  maria19Cfg = null,
  maria19MediaMap = null,
  maria19AnimatedParts = null,
  maria19PartFps = 24,
  adventLang,
  adventAdj,
  adventInput,
  vStyle,
  segments,
  taskOverlays,
  middleOvs,
  regularOvs,
  overlayCues = [],
  W,
  H,
  designW,
  designH,
  needScale,
  bandY,
  bandH,
  renderOnFullCanvas,
  hasPersistentBgEffects,
  hasPersistentBackdrop = false,
  isContinuousScroll = false,
  usePremultipliedData,
  outputDuration,
  isStaticOverlay,
  isTimeVaryingAnim,
  steadyInDur,
  steadyOutDur,
  canvasFull,
  targetCanvas,
  targetCtx,
  renderer,
}) {
  const frameByteLen = W * bandH * 4;
  const vtpHost = createSkiaRenderHost({ locale: adventLang || 'vi' });
  const { leadInSec: vtpLeadInSec, tailOutSec: vtpTailOutSec } = vtpHost.getTemporalPaddingSec(item);
  const useVtpEffect = Boolean(item?.style?.vtpEffect);
  const vtpEffectSourceCues = Array.isArray(adventInput) && adventInput.length ? adventInput : (Array.isArray(segments) ? segments : []);
  const vtpEffectPlan = useVtpEffect
    ? (item._vtpProjectPlan || prepareProjectPlan(item, vtpEffectSourceCues.length ? vtpEffectSourceCues : null, item?.adjustments || {}, {
        locale: adventLang || 'vi',
        duration: outputDuration,
      }))
    : null;
  const adventWrapTextLoop = Boolean(useAdvent && !adventInput?.length && item.adjustments?.text && !item.style?.png);
  const isStaticAdventPng = Boolean(useAdvent && item.style?.png);
  const lruMaxSlots = Math.max(6, Math.min(32, Math.floor((64 * 1024 * 1024) / Math.max(1, frameByteLen))));
  const frameLruCache = new Map();
  let segCursor = 0;

  const lruGet = (key) => {
    const val = frameLruCache.get(key);
    if (!val) return null;
    frameLruCache.delete(key);
    frameLruCache.set(key, val);
    return val;
  };
  const lruSet = (key, buf) => {
    if (frameLruCache.has(key)) frameLruCache.delete(key);
    else if (frameLruCache.size >= lruMaxSlots) {
      frameLruCache.delete(frameLruCache.keys().next().value);
    }
    frameLruCache.set(key, buf);
  };

  function extractTargetBytes() {
    if (usePremultipliedData) {
      const fullBuf = targetCanvas.data();
      if (renderOnFullCanvas && bandH < H) {
        return fullBuf.subarray(bandY * W * 4, (bandY + bandH) * W * 4);
      }
      return fullBuf;
    }
    const imgData = targetCtx.getImageData(0, renderOnFullCanvas ? bandY : 0, W, bandH);
    return Buffer.from(imgData.data.buffer, imgData.data.byteOffset, imgData.data.byteLength);
  }

  function renderAtTimestamp(t, { allowCache = true, forceFullCanvas = false } = {}) {
    const curCanvas = forceFullCanvas ? canvasFull : targetCanvas;
    const curCtx = forceFullCanvas ? canvasFull.getContext('2d') : targetCtx;
    const curBandY = (forceFullCanvas || renderOnFullCanvas) ? 0 : bandY;
    const curBandH = (forceFullCanvas || renderOnFullCanvas) ? H : bandH;

    let frameStateKey = null;

    if (useVtpEffect && vtpEffectPlan) {
      drawVtpEffect({ canvas: curCanvas, item, plan: vtpEffectPlan, timeSec: t, effects: vtpEffects });
    } else if (useMaria19 && globalThis.Noel?.draw && maria19Cfg) {
      if (maria19AnimatedParts) {
        const partFps = Math.max(1, Number(maria19PartFps) || 24);
        for (const [pk, anim] of Object.entries(maria19AnimatedParts)) {
          if (!anim?.frames?.length) continue;
          const fi = Math.max(0, Math.floor(Math.max(0, t) * partFps + 1e-6)) % anim.frames.length;
          if (anim.lastFi !== fi) {
            anim.imgData.data.set(anim.frames[fi]);
            anim.ctx.putImageData(anim.imgData, 0, 0);
            anim.lastFi = fi;
          }
          maria19MediaMap[pk] = [anim.canvas];
        }
      }
      curCtx.setTransform(1, 0, 0, 1, 0, 0);
      curCtx.clearRect(0, 0, curCanvas.width, curCanvas.height);
      const hasSrtCues = Array.isArray(maria19Cfg.srtCues) && maria19Cfg.srtCues.length > 0;
      const dur = Math.max(0.5, globalThis.Noel.duration(maria19Cfg));
      const m19Time = hasSrtCues ? Math.max(0, t) : (((t % dur) + dur) % dur);
      globalThis.Noel.draw(curCtx, m19Time, maria19Cfg, maria19MediaMap || {});
    } else if (useAdvent) {
      if (allowCache && !adventWrapTextLoop && adventInput?.length && !item.style?.png && (t < adventInput[0].start - vtpLeadInSec || t > adventInput.at(-1).end + vtpTailOutSec)) {
        return { empty: true, reused: false, buf: null };
      }
      if (allowCache && isStaticAdventPng) {
        frameStateKey = 'advent_png';
        const cachedBuf = lruGet(frameStateKey);
        if (cachedBuf) return { empty: false, reused: true, buf: cachedBuf };
      }
      curCtx.setTransform(1, 0, 0, 1, 0, 0);
      globalThis.Advent.draw(curCanvas, item.style, t, adventLang, adventAdj, adventInput);
    } else if (item.kind !== 'overlay') {
      if (segments.length > 0 && segCursor > 0 && (segments[segCursor]?.start || 0) > t) {
        segCursor = 0;
      }
      while (segCursor < segments.length - 1 && (segments[segCursor].end || 0) <= t) {
        segCursor++;
      }
      let activeSeg = null;
      let activeSegIdx = -1;
      const cand = segments[segCursor];
      if (cand && t >= (cand.start || 0) && t < (cand.end || 0)) {
        activeSeg = cand;
        activeSegIdx = segCursor;
      } else {
        activeSegIdx = segments.findIndex((seg) => t >= (seg.start || 0) && t < (seg.end || 0));
        activeSeg = activeSegIdx >= 0 ? segments[activeSegIdx] : null;
      }

      const isContinuousScrollMode = Boolean(
        isContinuousScroll ||
        (vStyle && (
          vStyle.scrolling_mode ||
          vStyle.fullpage_typewriter ||
          vStyle.anim_in_type === 'rolling_rainbow_karaoke' ||
          vStyle.anim_in_type === 'rolling_quill_karaoke' ||
          vStyle.anim_in_type === 'rolling_word_escalator'
        ))
      );

      let inSpeechContext = Boolean(activeSeg);
      if (!activeSeg && segments.length > 0) {
        let prevIdx = -1;
        for (let si = 0; si < segments.length; si++) {
          if ((Number(segments[si].start) || 0) <= t) prevIdx = si;
        }
        const firstStart = Number(segments[0].start) || 0;
        let lastEnd = 0;
        for (const seg of segments) {
          const se = Number(seg.end) || 0;
          if (se > lastEnd) lastEnd = se;
        }
        if (prevIdx < 0) {
          inSpeechContext = !(firstStart > 0.45 && t < firstStart - 0.35);
        } else if (prevIdx >= segments.length - 1) {
          inSpeechContext = t <= lastEnd + 0.56;
        } else {
          const prevEnd = Number(segments[prevIdx].end) || 0;
          const nextStart = Number(segments[prevIdx + 1].start) || 0;
          const gapDur = nextStart - prevEnd;
          inSpeechContext = !(gapDur > 1.5 && t > prevEnd + 0.35 && t < nextStart - 0.15);
        }

        if (isContinuousScrollMode && inSpeechContext) {
          activeSegIdx = prevIdx >= 0 ? prevIdx : 0;
          activeSeg = segments[activeSegIdx];
        }
      }

      const hasBackdropNow = Boolean(
        hasPersistentBackdrop && (
          (vStyle?.global_mask_enabled && Number(vStyle.global_mask_opacity ?? 0.5) > 0.005) ||
          vStyle?.ambient_lighting_enabled ||
          (vStyle?.anim_in_type === 'kinetic_glow_stack' && inSpeechContext)
        )
      );

      if (allowCache && !activeSeg && !hasBackdropNow) {
        return { empty: true, reused: false, buf: null };
      }

      const isStrictlyStaticSubtitle = Boolean(
        vStyle &&
        (!vStyle.anim_in_type || vStyle.anim_in_type === 'none') &&
        (!vStyle.anim_out_type || vStyle.anim_out_type === 'none') &&
        !vStyle.karaoke_highlight &&
        !vStyle.highlight_enabled &&
        !vStyle.dynamic_box &&
        !vStyle.dyn_box_anim &&
        !vStyle.subtitle_cursor_enabled &&
        !vStyle.sentence_faith_icons_enabled &&
        !vStyle.ph_halo_mask_enabled &&
        !vStyle.scrolling_mode &&
        !vStyle.fullpage_typewriter &&
        (!vStyle.mixed_layout || vStyle.mixed_layout === 'none') &&
        vStyle.subtitle_phrase_emoji_mode !== 'auto' &&
        !isTimeVaryingAnim &&
        !activeSeg?.style_override &&
        !activeSeg?.subtitle_style
      );

      if (allowCache && activeSeg && isStrictlyStaticSubtitle) {
        frameStateKey = `sub_static|${activeSegIdx}`;
        const cachedBuf = lruGet(frameStateKey);
        if (cachedBuf) return { empty: false, reused: true, buf: cachedBuf };
      }

      const prevCanvas = renderer.canvas;
      const prevCtx = renderer.ctx;
      renderer.canvas = curCanvas;
      renderer.ctx = curCtx;
      curCtx.setTransform(1, 0, 0, 1, 0, 0);
      curCtx.clearRect(0, 0, W, curBandH);
      curCtx.save();
      if (curBandY !== 0) curCtx.translate(0, -curBandY);
      if (needScale) curCtx.scale(W / designW, H / designH);

      if (vStyle.global_mask_enabled && Number(vStyle.global_mask_opacity ?? 0.5) > 0) {
        curCtx.save();
        curCtx.globalAlpha = Math.max(0, Math.min(1, Number(vStyle.global_mask_opacity ?? 0.5)));
        curCtx.fillStyle = vStyle.global_mask_color || '#000000';
        curCtx.fillRect(0, 0, designW, designH);
        curCtx.restore();
      }

      renderer.renderAmbientLightingBase?.(vStyle, designW, designH);
      const hasKinetic = vStyle.anim_in_type === 'kinetic_glow_stack'
        && typeof renderer.renderKineticGlowBackdrop === 'function'
        && inSpeechContext;
      if (hasKinetic) renderer.renderKineticGlowBackdrop(vStyle, designW, designH);
      if (activeSeg) renderer.renderSubtitle(vStyle, activeSeg, t, designW, designH, false, hasKinetic);
      curCtx.restore();
      renderer.canvas = prevCanvas;
      renderer.ctx = prevCtx;
    } else {
      let cueWindowAlpha = 1;
      if (Array.isArray(overlayCues) && overlayCues.length > 0) {
        const firstStart = Number(overlayCues[0]?.start) || 0;
        let lastEnd = 0;
        for (const c of overlayCues) {
          const ce = Number(c?.end) || 0;
          if (ce > lastEnd) lastEnd = ce;
        }
        const smooth01 = (u) => {
          const c = Math.max(0, Math.min(1, u));
          return c * c * (3 - 2 * c);
        };
        if (firstStart > 0.45) {
          const introHideEnd = firstStart - 0.35;
          if (t <= introHideEnd) {
            cueWindowAlpha = 0;
          } else if (t < firstStart) {
            cueWindowAlpha *= smooth01((t - introHideEnd) / 0.35);
          }
        }
        if (lastEnd > 0) {
          const outroFadeStart = lastEnd + 0.45;
          const outroFadeDur = 0.35;
          if (t >= outroFadeStart + outroFadeDur) {
            cueWindowAlpha = 0;
          } else if (t > outroFadeStart) {
            cueWindowAlpha *= (1 - smooth01((t - outroFadeStart) / outroFadeDur));
          }
        }
      }

      if (cueWindowAlpha <= 0.002) {
        if (allowCache) {
          return { empty: true, reused: false, buf: null };
        }
        curCtx.setTransform(1, 0, 0, 1, 0, 0);
        curCtx.clearRect(0, 0, W, curBandH);
      } else {
        if (allowCache && isStaticOverlay && cueWindowAlpha >= 0.999) {
          const activeMask = [];
          for (let gi = 0; gi < middleOvs.length; gi++) {
            const ov = middleOvs[gi];
            const vis = t >= parseFloat(ov.start || 0) && (ov.type === 'scroll' || t <= parseFloat(ov.end || 9999));
            activeMask.push(vis ? `m${gi}` : '');
          }
          for (let gi = 0; gi < regularOvs.length; gi++) {
            const ov = regularOvs[gi];
            const vis = t >= parseFloat(ov.start || 0) && (ov.type === 'scroll' || t <= parseFloat(ov.end || 9999));
            activeMask.push(vis ? `r${gi}` : '');
          }
          frameStateKey = `ov_static|${activeMask.join(',')}`;
          const cachedBuf = lruGet(frameStateKey);
          if (cachedBuf) return { empty: false, reused: true, buf: cachedBuf };
        }

        curCtx.setTransform(1, 0, 0, 1, 0, 0);
        curCtx.clearRect(0, 0, W, curBandH);
        curCtx.save();
        if (curBandY !== 0) curCtx.translate(0, -curBandY);
        if (needScale) curCtx.scale(W / designW, H / designH);

        for (const group of [middleOvs, regularOvs]) {
          for (const ov of group) {
            ov._allOverlays = taskOverlays;
            const ovStart = parseFloat(ov.start || 0);
            const ovEnd = parseFloat(ov.end || 9999);
            if (t >= ovStart && (ov.type === 'scroll' || t <= ovEnd)) {
              ov._selected = false;
              ov._exporting = true;
              ov._exportDuration = outputDuration;
              if (cueWindowAlpha < 0.999) {
                const origOpacity = ov.opacity;
                const rawOp = Number.isFinite(parseFloat(origOpacity)) ? parseFloat(origOpacity) : 255;
                const baseOp01 = (rawOp <= 1.0 && rawOp >= 0) ? rawOp : rawOp / 255;
                ov.opacity = Math.max(0, Math.min(1, baseOp01 * cueWindowAlpha));
                try {
                  globalThis.ReelsOverlay.drawOverlay(curCtx, ov, t, designW, designH);
                } finally {
                  ov.opacity = origOpacity;
                }
              } else {
                globalThis.ReelsOverlay.drawOverlay(curCtx, ov, t, designW, designH);
              }
            }
          }
        }
        curCtx.restore();
      }
    }

    if (forceFullCanvas) {
      return { empty: false, reused: false, buf: null };
    }
    const frameBuf = extractTargetBytes();
    if (allowCache && frameStateKey) {
      lruSet(frameStateKey, frameBuf);
    }
    return { empty: false, reused: false, buf: frameBuf };
  }

  return { renderAtTimestamp, getLruSize: () => frameLruCache.size };
}

function pickRoiSampleTimestamps({ item, useAdvent, segments, adventInput, overlayCues, outputDuration }) {
  const ts = new Set();
  const MAX_ROI_SAMPLES = 16;
  const clampT = (t) => Math.max(0.01, Math.min(Math.max(0.02, outputDuration - 0.02), Math.round(t * 1000) / 1000));
  const wordCountOf = (entry) => (
    Array.isArray(entry?.words) && entry.words.length > 0
      ? entry.words.length
      : String(entry?.text || '').trim().split(/\s+/).filter(Boolean).length
  );

  if (!useAdvent && item.kind !== 'overlay') {
    if (!segments.length) return [clampT(0.12)];
    let longestIdx = 0;
    let longestScore = -1;
    let maxWordIdx = 0;
    let maxWordCount = -1;
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const sc = String(seg.text || '').length + (Array.isArray(seg.lines) ? seg.lines.length * 40 : 0);
      if (sc > longestScore) { longestScore = sc; longestIdx = i; }
      const wc = wordCountOf(seg);
      if (wc > maxWordCount) { maxWordCount = wc; maxWordIdx = i; }
    }
    const pickedIndices = [...new Set([longestIdx, maxWordIdx, 0, segments.length - 1, Math.floor(segments.length / 2)])];
    for (const idx of pickedIndices) {
      const seg = segments[idx];
      if (!seg) continue;
      const s = Number(seg.start) || 0;
      const e = Number(seg.end) || (s + 1);
      ts.add(clampT(Math.min(e - 0.01, s + 0.12))); // entrance bounce peak
      ts.add(clampT((s + e) * 0.5)); // midpoint
      ts.add(clampT(Math.max(s + 0.05, e - 0.06))); // end-of-segment full reveal (all 3+ lines, 1.34x final words, cards, cursors)
      if (ts.size >= MAX_ROI_SAMPLES) break;
    }
    for (const idx of pickedIndices) {
      if (ts.size >= MAX_ROI_SAMPLES) break;
      const seg = segments[idx];
      if (!seg || !Array.isArray(seg.words) || seg.words.length === 0) continue;
      const s = Number(seg.start) || 0;
      const e = Number(seg.end) || (s + 1);
      const lastWordStart = Number(seg.words[seg.words.length - 1].start) || s;
      ts.add(clampT(Math.max(s + 0.01, Math.min(e - 0.02, lastWordStart + 0.09)))); // last-word bounce peak on Line 3
    }
  } else if (!useAdvent && item.kind === 'overlay') {
    ts.add(clampT(0.12));
    if (overlayCues?.length) {
      const pickedOvs = [
        overlayCues[0],
        overlayCues[Math.floor(overlayCues.length / 2)],
        overlayCues[overlayCues.length - 1],
      ];
      for (const oc of pickedOvs) {
        if (!oc) continue;
        const s = Number(oc.start) || 0;
        const e = Number(oc.end) || (s + 1);
        ts.add(clampT(s + 0.12));
        ts.add(clampT((s + e) * 0.5));
        ts.add(clampT(Math.max(s + 0.05, e - 0.06)));
      }
    }
    for (let i = 1; i <= 7 && ts.size < 8; i++) {
      ts.add(clampT((outputDuration * i) / 8));
    }
  } else {
    const cues = adventInput?.length ? adventInput : null;
    if (cues) {
      let longestIdx = 0;
      let longestLen = -1;
      let maxWordIdx = 0;
      let maxWordCount = -1;
      for (let i = 0; i < cues.length; i++) {
        const len = String(cues[i].text || '').length;
        if (len > longestLen) { longestLen = len; longestIdx = i; }
        const wc = wordCountOf(cues[i]);
        if (wc > maxWordCount) { maxWordCount = wc; maxWordIdx = i; }
      }
      const pickedCueIndices = [...new Set([
        0,
        longestIdx,
        maxWordIdx,
        Math.min(5, cues.length - 1),
        cues.length - 1,
        Math.floor(cues.length / 2),
      ])];
      for (const idx of pickedCueIndices) {
        if (ts.size >= MAX_ROI_SAMPLES) break;
        const c = cues[idx];
        if (!c) continue;
        const cs = Number(c.start) || 0;
        const ce = Number(c.end) || (cs + 1);
        ts.add(clampT(Math.max(cs + 0.05, ce - 0.06))); // full multi-word / brush / lower-line reveal
        if (ts.size >= MAX_ROI_SAMPLES) break;
        ts.add(clampT((cs + ce) * 0.5));
      }
      for (const idx of pickedCueIndices) {
        if (ts.size >= MAX_ROI_SAMPLES) break;
        const c = cues[idx];
        if (!c) continue;
        const cs = Number(c.start) || 0;
        const ce = Number(c.end) || (cs + 1);
        ts.add(clampT(Math.min(ce - 0.01, cs + 0.12)));
      }
    } else {
      for (let i = 0; i < 8; i++) {
        ts.add(clampT(0.12 + (Math.min(outputDuration, 7.8) * i) / 8));
      }
    }
  }
  return [...ts].slice(0, MAX_ROI_SAMPLES);
}

function estimateSubtitleBlockVerticalSpan({ vStyle, segments, H, designH }) {
  if (!vStyle) return { estimatedFullBlockHeight: 0, disableRoiForLargeBlock: false };
  const scaleY = H / Math.max(1, designH);
  const rawFontSize = Math.max(12, Number(vStyle.fontsize ?? vStyle.font_size) || 72);

  const parseScaleList = (val) => {
    if (Array.isArray(val)) return val.map((v) => Number(v)).filter((v) => Number.isFinite(v) && v > 0.2);
    if (typeof val === 'string' && val.trim()) {
      return val.split(',').map((v) => parseFloat(v.trim())).filter((v) => Number.isFinite(v) && v > 0.2);
    }
    return [];
  };
  const phScales = [
    ...parseScaleList(vStyle.ph_line_scales),
    ...parseScaleList(vStyle.line_scales),
  ];
  const maxPhScale = phScales.length > 0 ? Math.min(2.6, Math.max(1.0, ...phScales)) : 1.0;
  const popMaxScale = Math.max(
    1.0,
    Number(
      vStyle.word_pop_random_pulse_max_scale
      ?? vStyle.word_pop_random_max_scale
      ?? (vStyle.anim_in_type === 'kinetic_glow_stack' ? (vStyle.kinetic_scale_max ?? 1.34) : 1.0)
    ) || 1.0
  );
  const effectiveMaxScale = Math.max(maxPhScale, Math.min(2.6, popMaxScale));

  const isMixed = Boolean(vStyle.mixed_layout && vStyle.mixed_layout !== 'none');
  const isFullpageTw = Boolean(vStyle.fullpage_typewriter);
  const isScrolling = Boolean(vStyle.scrolling_mode);
  const isStackAnim = vStyle.anim_in_type === 'kinetic_glow_stack' || vStyle.anim_in_type === 'three_word_focus_stack';
  const hasMultiPh = phScales.length >= 2 || (typeof vStyle.ph_line_colors === 'string' && vStyle.ph_line_colors.split(',').filter((x) => x.trim()).length >= 2);
  const hasMultiLineInput = Array.isArray(segments) && segments.some((seg) => {
    if (Array.isArray(seg?.lines) && seg.lines.length >= 2) return true;
    const wc = Array.isArray(seg?.words)
      ? seg.words.length
      : String(seg?.text || '').trim().split(/\s+/).filter(Boolean).length;
    return wc >= 4 || String(seg?.text || '').includes('\n');
  });
  const isMultiLineEnabled = isMixed || isStackAnim || hasMultiPh || hasMultiLineInput || (Number(vStyle.wrap_lines) || 1) >= 2;
  const estLines = isMultiLineEnabled
    ? Math.max(Number(vStyle.wrap_lines) || 1, 3)
    : Math.max(1, Number(vStyle.wrap_lines) || 1);
  const blockLines = (isFullpageTw || isScrolling)
    ? Math.max(estLines, Number(vStyle.scrolling_visible_lines) || 4, isFullpageTw ? Math.max(8, Number(vStyle.fullpage_typewriter_max_lines) || 10) : 0)
    : estLines;

  const lineSpacing = Number.isFinite(Number(vStyle.line_spacing)) ? Math.max(0, Number(vStyle.line_spacing)) : Math.round(rawFontSize * 0.25);
  const strokeW = (vStyle.use_stroke !== false) ? Math.max(0, Number(vStyle.stroke_width ?? vStyle.border_width) || 0) : 0;
  const boxPadY = (vStyle.use_box || vStyle.box_wipe_enabled || vStyle.anim_in_type === 'box_wipe')
    ? Math.max(
        0,
        Number(vStyle.box_padding_top ?? vStyle.box_padding_y ?? vStyle.box_padding ?? 12),
        Number(vStyle.box_padding_bottom ?? vStyle.box_padding_y ?? vStyle.box_padding ?? 12)
      )
    : 0;
  const shadowPad = vStyle.shadow ? Math.max(0, Number(vStyle.shadow_blur) || 0) : 0;

  const estimatedFullBlockHeightDesign = (
    blockLines * rawFontSize * 1.28 * effectiveMaxScale
    + Math.max(0, blockLines - 1) * lineSpacing
    + strokeW * 2
    + boxPadY * 2
    + shadowPad
  );
  const estimatedFullBlockHeight = Math.ceil(estimatedFullBlockHeightDesign * scaleY);
  const disableRoiForLargeBlock = Boolean(
    (isFullpageTw || isScrolling || isMixed)
    && (estimatedFullBlockHeight > H * 0.65 || (isFullpageTw && blockLines >= 8))
  );
  return { estimatedFullBlockHeight, disableRoiForLargeBlock, isSpecialMultiLayout: isFullpageTw || isScrolling || isMixed };
}

function isMaria19StyleItem(item) {
  return Boolean(item?.style?.engine === 'maria19' || item?.style?.sub_engine === 'maria19');
}

function shouldRenderOnFullCanvas({ useAdvent = false, useMaria19 = false, hasSoftCloudOverlay = false, item = null } = {}) {
  return Boolean(useAdvent || useMaria19 || hasSoftCloudOverlay || isMaria19StyleItem(item) || item?.style?.vtpEffect);
}

function computeUniversalRoiBand({
  item,
  useAdvent,
  useMaria19 = false,
  vStyle,
  segments,
  adventInput,
  overlayCues,
  taskOverlays,
  hasPersistentBgEffects,
  hasSoftCloudOverlay,
  canvasFull,
  W,
  H,
  designH,
  outputDuration,
  frameRenderer,
}) {
  const fullResult = { bandY: 0, bandH: H, sampledMs: 0 };
  if (hasPersistentBgEffects || useMaria19 || isMaria19StyleItem(item) || item?.style?.vtpEffect) return fullResult;

  if (!useAdvent && item.kind === 'overlay') {
    const activeOvs = (taskOverlays || []).filter((ov) => ov && !ov.disabled);
    const hasFullHeightLayer = activeOvs.some((ov) => {
      const h = Number(ov.h || 0);
      const w = Number(ov.w || 0);
      if (ov.fullscreen_mask) return true;
      if (ov.type === 'solid_mask' && h >= designH * 0.78) return true;
      if (ov.type === 'decor') {
        if (h >= designH * 0.75 || (w >= 1060 && h >= 1450)) return true;
        if (/particle|snow|rain|spark|feather|star|ray|confetti|glow/i.test(String(ov.decor_style || ov.decor_type || ''))) return true;
      }
      if (h >= designH * 0.82) return true;
      return false;
    });
    if (hasFullHeightLayer) return fullResult;
  }

  let analyticSpan = { estimatedFullBlockHeight: 0, disableRoiForLargeBlock: false, isSpecialMultiLayout: false };
  if (!useAdvent && item.kind !== 'overlay') {
    analyticSpan = estimateSubtitleBlockVerticalSpan({ vStyle, segments, H, designH });
    if (analyticSpan.disableRoiForLargeBlock) return fullResult;
  }

  const t0 = performance.now();
  const sampleTimes = pickRoiSampleTimestamps({ item, useAdvent, segments, adventInput, overlayCues, outputDuration });
  let minY = H;
  let maxY = -1;
  const fullCtx = canvasFull.getContext('2d');
  const hasDataFn = typeof canvasFull.data === 'function';

  for (const t of sampleTimes) {
    frameRenderer.renderAtTimestamp(t, { allowCache: false, forceFullCanvas: true });
    const data = hasDataFn ? canvasFull.data() : fullCtx.getImageData(0, 0, W, H).data;
    const rowStride = W * 4;
    for (let y = 0; y < H; y += 2) {
      const rowOff = y * rowStride;
      let hit = false;
      for (let x = 0; x < W; x += 2) {
        if (data[rowOff + x * 4 + 3] > 4) {
          hit = true;
          break;
        }
      }
      if (hit) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // For O-* overlays, also include explicit scroll/textcard viewport boxes so scrolling lines never clip between samples
  if (!useAdvent && item.kind === 'overlay') {
    const scaleY = H / Math.max(1, designH);
    for (const ov of taskOverlays || []) {
      if (!ov || ov.disabled || ov.type === 'decor') continue;
      if (Number.isFinite(Number(ov.y)) && Number.isFinite(Number(ov.h)) && Number(ov.h) > 0) {
        const y0 = Math.max(0, Math.floor(Number(ov.y) * scaleY));
        const y1 = Math.min(H - 1, Math.ceil((Number(ov.y) + Number(ov.h)) * scaleY));
        if (y0 < minY) minY = y0;
        if (y1 > maxY) maxY = y1;
      }
    }
  }

  const sampledMs = Math.round((performance.now() - t0) * 10) / 10;
  if (maxY < minY) return { bandY: 0, bandH: H, sampledMs };
  if (analyticSpan.isSpecialMultiLayout && (maxY - minY + 1) > H * 0.65) {
    return { bandY: 0, bandH: H, sampledMs };
  }

  const safetyMargin = Math.round(168 * (H > 1920 ? H / 1920 : 1));
  let rawBandY = minY - safetyMargin;
  let rawBandBottom = maxY + 1 + safetyMargin;
  if (!useAdvent && item.kind !== 'overlay' && analyticSpan.estimatedFullBlockHeight > 0) {
    rawBandY = Math.min(rawBandY, maxY - analyticSpan.estimatedFullBlockHeight - safetyMargin);
    rawBandBottom = Math.max(rawBandBottom, minY + analyticSpan.estimatedFullBlockHeight + safetyMargin);
  }

  let bandY = Math.max(0, rawBandY);
  const bandBottom = Math.min(H, rawBandBottom);
  if (bandY % 2 !== 0) bandY = Math.max(0, bandY - 1);
  let bandH = bandBottom - bandY;
  if (bandH % 2 !== 0) bandH = Math.min(H - bandY, bandH + 1);
  if (bandH % 2 !== 0 && bandY > 0) { bandY -= 1; bandH += 1; }

  if (bandH <= H * 0.82 && bandH >= 32) {
    void hasSoftCloudOverlay;
    return { bandY, bandH, sampledMs };
  }
  return { bandY: 0, bandH: H, sampledMs };
}

async function runProbeFrameMode({
  napi,
  args,
  item,
  useAdvent,
  vStyle,
  W,
  H,
  designW,
  designH,
  outputDuration,
  needsEvenPad = false,
  daemonWarm = false,
  canvasFull,
  frameRenderer,
  preProbeT = null,
  preProbeDecodePromise = null,
}) {
  const tProbe = Math.max(0, Math.min(outputDuration - 0.05, Number(args.probeFrame ?? 1.0)));
  const probeOut = path.resolve(args.probeOut || args.out || './probe_frame.png');
  fs.mkdirSync(path.dirname(probeOut), { recursive: true });

  // Fast <0.35s in-memory probe: reuse early overlapped ffmpeg raw RGBA decode (or spawn overlapped with render) -> Skia composite -> PNG
  const expectedBytes = W * H * 4;
  const decPromise = (preProbeDecodePromise && preProbeT !== null && Math.abs(tProbe - preProbeT) < 1e-6)
    ? preProbeDecodePromise
    : spawnExecAsync('ffmpeg', [
        '-hide_banner', '-loglevel', 'error',
        '-ss', String(tProbe),
        '-i', args.video,
        '-frames:v', '1',
        '-f', 'rawvideo',
        '-pix_fmt', 'rgba',
        'pipe:1',
      ], { timeoutMs: 8000, maxStdoutBytes: expectedBytes + 65536 });

  await frameRenderer.renderAtTimestamp(tProbe, { allowCache: false, forceFullCanvas: true });

  const imgData = typeof canvasFull.data === 'function'
    ? canvasFull.data()
    : canvasFull.getContext('2d').getImageData(0, 0, W, H).data;
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y += 2) {
    const rowOff = y * W * 4;
    for (let x = 0; x < W; x += 2) {
      if (imgData[rowOff + x * 4 + 3] > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const bbox = maxX >= minX
    ? {
        x_pct: Math.round((minX / W) * 1000) / 10,
        y_pct: Math.round((minY / H) * 1000) / 10,
        w_pct: Math.round(((maxX - minX + 1) / W) * 1000) / 10,
        h_pct: Math.round(((maxY - minY + 1) / H) * 1000) / 10,
      }
    : null;

  let decRes = await decPromise;

  if (decRes.status !== 0 || decRes.stdoutBuf.length < expectedBytes) {
    const vfPadOrScale = needsEvenPad ? `pad=ceil(iw/2)*2:ceil(ih/2)*2,scale=${W}:${H}` : `scale=${W}:${H}`;
    decRes = await spawnExecAsync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error',
      '-ss', '0',
      '-i', args.video,
      '-vf', vfPadOrScale,
      '-frames:v', '1',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      'pipe:1',
    ], { timeoutMs: 8000, maxStdoutBytes: expectedBytes + 65536 });
  }
  if (decRes.status !== 0 || decRes.stdoutBuf.length < expectedBytes) {
    throw new Error(`Probe frame ffmpeg decode failed:\n${decRes.stderr}`);
  }

  const bgCanvas = napi.createCanvas(W, H);
  const bgCtx = bgCanvas.getContext('2d');
  const bgImgData = bgCtx.createImageData(W, H);
  bgImgData.data.set(decRes.stdoutBuf.subarray(0, expectedBytes));
  bgCtx.putImageData(bgImgData, 0, 0);
  bgCtx.drawImage(canvasFull, 0, 0);
  fs.writeFileSync(probeOut, encodeFastOpaqueProbePng(bgCanvas, W, H));

  return {
    ok: true,
    mode: 'composition_probe',
    engine_version: ENGINE_VERSION,
    remote_engine_seq: item._remoteEngineSeq ?? undefined,
    daemon_warm: daemonWarm || undefined,
    code: item.id,
    kind: item.kind,
    t_sec: tProbe,
    video_size: `${W}x${H}`,
    design_size: `${designW}x${designH}`,
    bbox,
    effective_layout: item.kind === 'overlay' ? undefined : {
      pos_x: vStyle.pos_x,
      pos_y: vStyle.pos_y,
      text_align: vStyle.text_align,
      wrap_width_percent: vStyle.wrap_width_percent,
      wrap_lines: vStyle.wrap_lines,
      fontsize: vStyle.fontsize,
      color_text: vStyle.color_text,
      color_high: vStyle.color_high,
    },
    output: probeOut,
    skills_version: item._remoteSkillsVersion || undefined,
  };
}

async function writeStreamChunk(stream, chunk, getErr) {
  if (getErr()) return false;
  if (stream.write(chunk)) return true;
  await new Promise((resolve) => {
    const cleanup = () => {
      stream.off('drain', onDone);
      stream.off('close', onDone);
      stream.off('error', onDone);
    };
    const onDone = () => { cleanup(); resolve(); };
    stream.once('drain', onDone);
    stream.once('close', onDone);
    stream.once('error', onDone);
  });
  return !getErr();
}

function hasBufferVisibleAlpha(buf) {
  if (!buf || buf.length < 4) return false;
  for (let i = 3; i < buf.length; i += 4) {
    if (buf[i] > 0) return true;
  }
  return false;
}

async function runMultiCoreWorkerPool({
  numWorkers,
  totalFrames,
  W,
  bandH,
  ffProc,
  getFfInputErr,
  emptyFrameBuf,
  workerSharedPayload,
}) {
  const BATCH_SIZE = 16;
  const totalBatches = Math.ceil(totalFrames / BATCH_SIZE);
  const frameByteLen = W * bandH * 4;
  const maxInFlightBatches = numWorkers * 2 + 2;

  let nextBatchIdx = 0;
  let nextWriteBatchIdx = 0;
  let emptyFramesFast = 0;
  let reusedFramesFast = 0;
  let sawVisiblePixel = false;
  let fatalErr = null;
  let writeChain = Promise.resolve();

  const pendingBatches = new Map();
  const idleWorkers = [];
  const workers = [];

  let resolveAllDone;
  let rejectAllDone;
  const allDonePromise = new Promise((res, rej) => {
    resolveAllDone = res;
    rejectAllDone = rej;
  });

  function tryDispatch() {
    if (fatalErr || getFfInputErr()) return;
    while (
      idleWorkers.length > 0 &&
      nextBatchIdx < totalBatches &&
      (nextBatchIdx - nextWriteBatchIdx) < maxInFlightBatches
    ) {
      const w = idleWorkers.shift();
      const batchIdx = nextBatchIdx++;
      const startFrame = batchIdx * BATCH_SIZE;
      const count = Math.min(BATCH_SIZE, totalFrames - startFrame);
      w.postMessage({ type: 'render_batch', batchIdx, startFrame, count });
    }
  }

  function flushReadyBatches() {
    writeChain = writeChain.then(async () => {
      while (pendingBatches.has(nextWriteBatchIdx)) {
        if (fatalErr || getFfInputErr()) break;
        const msg = pendingBatches.get(nextWriteBatchIdx);
        pendingBatches.delete(nextWriteBatchIdx);
        nextWriteBatchIdx++;

        const flags = msg.flags;
        const packed = msg.packedBuf ? Buffer.from(msg.packedBuf) : Buffer.alloc(0);
        let offset = 0;
        for (let i = 0; i < msg.count; i++) {
          if (getFfInputErr() || fatalErr) break;
          if (flags[i] === 0) {
            emptyFramesFast++;
            await writeStreamChunk(ffProc.stdin, emptyFrameBuf, getFfInputErr);
          } else {
            const slice = packed.subarray(offset, offset + frameByteLen);
            offset += frameByteLen;
            await writeStreamChunk(ffProc.stdin, slice, getFfInputErr);
          }
        }
        emptyFramesFast += (msg.emptyCount || 0);
        reusedFramesFast += (msg.reusedCount || 0);
        if (msg.sawVisiblePixel) sawVisiblePixel = true;
        tryDispatch();
      }
      if ((nextWriteBatchIdx >= totalBatches || getFfInputErr()) && !fatalErr) {
        resolveAllDone();
      }
    }).catch((err) => {
      fatalErr = err;
      rejectAllDone(err);
    });
  }

  try {
    await Promise.all(
      Array.from({ length: numWorkers }, (_, wi) => new Promise((resReady, rejReady) => {
        const w = new Worker(__filename, {
          workerData: { ...workerSharedPayload, workerId: wi },
        });
        workers.push(w);
        let isReady = false;
        w.on('message', (msg) => {
          if (msg.type === 'ready') {
            isReady = true;
            idleWorkers.push(w);
            resReady();
            tryDispatch();
          } else if (msg.type === 'batch_done') {
            pendingBatches.set(msg.batchIdx, msg);
            idleWorkers.push(w);
            flushReadyBatches();
            tryDispatch();
          } else if (msg.type === 'error') {
            const e = new Error(`Worker ${wi} failed: ${msg.error}`);
            if (!isReady) rejReady(e);
            else {
              fatalErr = e;
              rejectAllDone(e);
            }
          }
        });
        w.on('error', (err) => {
          if (!isReady) rejReady(err);
          else {
            fatalErr = err;
            rejectAllDone(err);
          }
        });
        w.on('exit', (code) => {
          if (code !== 0 && !fatalErr && nextWriteBatchIdx < totalBatches) {
            const err = new Error(`Worker ${wi} exited unexpectedly with code ${code}`);
            if (!isReady) rejReady(err);
            else {
              fatalErr = err;
              rejectAllDone(err);
            }
          }
        });
      }))
    );

    tryDispatch();
    await allDonePromise;
    await writeChain;
  } finally {
    await Promise.allSettled(workers.map((w) => w.terminate()));
  }

  return { emptyFramesFast, reusedFramesFast, sawVisiblePixel };
}

async function workerMain() {
  try {
    const d = workerData;
    const napi = ensureNapiCanvas();
    const isolatedFontMap = new Map();
    installIsolatedFontPatch(napi, isolatedFontMap);
    mountVideoKitKernelInProcess(napi, d.kernelDir, d.kernelFiles || KERNEL_FILES);

    const vfrTimelineMod = await import(pathToFileURL(d.vfrPath).href);
    for (const ff of d.fontFiles || []) {
      try {
        const isoFam = ff.family.startsWith('__vk_') ? ff.family : `__vk_${ff.family}`;
        napi.GlobalFonts.registerFromPath(ff.localPath, isoFam);
        if (ff.isEmojiFallback || isoFam === '__vk_NotoEmoji') {
          isolatedFontMap.set('__emoji__', '__vk_NotoEmoji');
        } else {
          isolatedFontMap.set(ff.family.toLowerCase(), isoFam);
        }
      } catch {}
    }

    const canvasFull = napi.createCanvas(d.W, d.H);
    const targetCanvas = (!d.renderOnFullCanvas && d.bandH < d.H)
      ? napi.createCanvas(d.W, d.bandH)
      : canvasFull;
    const targetCtx = targetCanvas.getContext('2d');
    const renderer = (!d.useAdvent && globalThis.ReelsCanvasRenderer)
      ? new globalThis.ReelsCanvasRenderer(targetCanvas)
      : null;

    let workerMiddleOvs = d.middleOvs || [];
    let workerRegularOvs = d.regularOvs || [];

    if (d.useAdvent) {
      globalThis.adventHost = createAdventHostForRuntime(napi, d.baseUrl, isolatedFontMap, true);
      runVmFileCached(d.adventPlayerPath, 'advent/player.js');
      await globalThis.Advent.prepare(d.item.style, d.adventLang, d.adventAdj);
    } else if (d.item.kind === 'overlay') {
      linkOverlayLayerRefs(d.taskOverlays, d.overlayCues);
      if (globalThis.ReelsOverlay?.prepareScrollWritingCursorImage) {
        for (const ov of d.taskOverlays) {
          if (ov && !ov.disabled && ov.type === 'scroll') {
            await globalThis.ReelsOverlay.prepareScrollWritingCursorImage(ov);
          }
        }
      }
      const sorted = (d.taskOverlays || [])
        .filter((ov) => ov && !ov.disabled)
        .slice()
        .sort((a, b) => (Number(a.z_index) || 0) - (Number(b.z_index) || 0));
      workerMiddleOvs = sorted.filter((ov) => ov.type === 'decor');
      workerRegularOvs = sorted.filter((ov) => ov.type !== 'decor');
    } else {
      await renderer.prepareWritingCursorImage(d.vStyle);
      renderer.setContextSegments(d.segments, d.fullScript);
    }

    const frameRenderer = createFrameRendererContext({
      napi,
      item: d.item,
      useAdvent: d.useAdvent,
      adventLang: d.adventLang,
      adventAdj: d.adventAdj,
      adventInput: d.adventInput,
      vStyle: d.vStyle,
      segments: d.segments,
      taskOverlays: d.taskOverlays,
      middleOvs: workerMiddleOvs,
      regularOvs: workerRegularOvs,
      overlayCues: d.overlayCues,
      W: d.W,
      H: d.H,
      designW: d.designW,
      designH: d.designH,
      needScale: d.needScale,
      bandY: d.bandY,
      bandH: d.bandH,
      renderOnFullCanvas: d.renderOnFullCanvas,
      hasPersistentBgEffects: d.hasPersistentBgEffects,
      hasPersistentBackdrop: d.hasPersistentBackdrop,
      isContinuousScroll: d.isContinuousScroll,
      usePremultipliedData: d.usePremultipliedData,
      outputDuration: d.outputDuration,
      isStaticOverlay: d.isStaticOverlay,
      isTimeVaryingAnim: d.isTimeVaryingAnim,
      steadyInDur: d.steadyInDur,
      steadyOutDur: d.steadyOutDur,
      canvasFull,
      targetCanvas,
      targetCtx,
      renderer,
    });

    const frameByteLen = d.W * d.bandH * 4;
    parentPort.postMessage({ type: 'ready' });

    parentPort.on('message', (msg) => {
      if (msg.type === 'render_batch') {
        try {
          const { batchIdx, startFrame, count } = msg;
          const flags = new Uint8Array(count);
          const nonEmptyBufs = [];
          let reusedCount = 0;
          let batchSawVisiblePixel = false;

          for (let i = 0; i < count; i++) {
            const frameIdx = startFrame + i;
            const timestampUs = vfrTimelineMod.frameIndexToTimestampUs(frameIdx, d.fps);
            const t = Math.max(0, vfrTimelineMod.timestampUsToSec(timestampUs) + (d.startOffsetSec || 0));
            const res = frameRenderer.renderAtTimestamp(t, { allowCache: true, forceFullCanvas: false });
            if (res.empty) {
              flags[i] = 0;
            } else {
              flags[i] = 1;
              if (res.reused) reusedCount++;
              if (!batchSawVisiblePixel && hasBufferVisibleAlpha(res.buf)) {
                batchSawVisiblePixel = true;
              }
              nonEmptyBufs.push(res.buf);
            }
          }

          const packed = new Uint8Array(nonEmptyBufs.length * frameByteLen);
          for (let ri = 0; ri < nonEmptyBufs.length; ri++) {
            packed.set(nonEmptyBufs[ri], ri * frameByteLen);
          }

          parentPort.postMessage(
            {
              type: 'batch_done',
              batchIdx,
              startFrame,
              count,
              flags,
              packedBuf: packed.buffer,
              emptyCount: 0,
              reusedCount,
              sawVisiblePixel: batchSawVisiblePixel,
            },
            [packed.buffer, flags.buffer]
          );
        } catch (err) {
          parentPort.postMessage({ type: 'error', error: err?.stack || err?.message || String(err) });
        }
      }
    });
  } catch (err) {
    parentPort.postMessage({ type: 'error', error: err?.stack || err?.message || String(err) });
  }
}

async function executeRenderJob(args, daemonCtx = null) {
  const tStart = performance.now();
  const isProbeMode = args.probeFrame !== '' && Number.isFinite(Number(args.probeFrame));
  if (!args.code || !args.video || (!args.out && !isProbeMode)) {
    throw new Error('Usage: node vn_sub_render.mjs --code <S-026|O-039|C-XXXX> --video <in.mp4> [--srt <in.srt>] --out <out.mp4> [--elements E-933,E-247] [--workers auto|1|N] [--override-json <json>] [--probe-frame <sec> --probe-out <frame.png>]');
  }
  args.baseUrl = assertSafeBaseUrl(args.baseUrl);
  const prevToken = _activeRequestToken;
  _activeRequestToken = args.token || '';
  try {
  const codeClean = args.code.trim();
  const codeUpper = codeClean.toUpperCase();

  let isKm = (
    process.env.VN_SUB_LOCALE === 'km' ||
    args.locale === 'km' ||
    /(?:km-subtitle|^https?:\/\/km\.)/i.test(args.baseUrl) ||
    /^(?:K-|KS-|KO-|KE-|KT-)/.test(codeUpper)
  );

  const queryOverrides = new URLSearchParams({ preview: '1' });
  const cliKeys = [
    'fs', 'scale', 'dx', 'dy', 'pos_x', 'pos_y', 'align', 'wrap_w', 'wrap_lines', 'max_words',
    'tc', 'hc', 'stroke_on', 'sw', 'sc', 'box', 'bc', 'bo', 'br', 'bold', 'italic',
    'ov_w', 'ov_h', 'lh', 'ls', 'font', 'anim',
  ];
  let overrideText = args.text ? String(args.text) : '';
  if (args.overrideJson) {
    let rawJsonText = args.overrideJson.trim();
    if (fs.existsSync(rawJsonText)) rawJsonText = fs.readFileSync(rawJsonText, 'utf8');
    const parsedOv = JSON.parse(rawJsonText);
    for (const [k, v] of Object.entries(parsedOv || {})) {
      if (k === 'text' && v && !overrideText) overrideText = String(v);
      if (v !== '' && v !== undefined && v !== null) queryOverrides.set(k, String(v));
    }
  }
  for (const k of cliKeys) {
    if (args[k] !== '' && args[k] !== undefined) queryOverrides.set(k, String(args[k]));
  }
  void buildRawOverridesFromArgs;

  // Concurrent startup pipeline: ffprobe + FFmpeg caps + Tier-1 API fetch + Skia + kernel (+ early probe decode)!
  const preProbeT = isProbeMode ? Math.max(0, Number(args.probeFrame ?? 1.0)) : null;
  const preProbeDecodePromise = isProbeMode
    ? spawnExecAsync('ffmpeg', [
        '-hide_banner', '-loglevel', 'error',
        '-ss', String(preProbeT),
        '-i', args.video,
        '-frames:v', '1',
        '-f', 'rawvideo',
        '-pix_fmt', 'rgba',
        'pipe:1',
      ], { timeoutMs: 8000, maxStdoutBytes: 32 * 1024 * 1024 })
        .catch((err) => ({ status: -1, stdoutBuf: Buffer.alloc(0), stderr: String(err?.message || err) }))
    : null;

  const hasLocalShared = SHARED_MODULE_FILES.every((f) => fs.existsSync(path.join(__dirname, f)));
  const [
    probeRaw,
    ffmpegCaps,
    tier1Item,
    napi,
    kernelInfo,
    preSharedMods,
  ] = await Promise.all([
    probeVideoRawAsync(args.video, isProbeMode),
    isProbeMode ? Promise.resolve({}) : (daemonCtx?.ffmpegCaps ? Promise.resolve(daemonCtx.ffmpegCaps) : getFfmpegCapsAsync()),
    fetchItemTier1Raw(args.baseUrl, codeClean, queryOverrides, args.token),
    daemonCtx?.napi ? Promise.resolve(daemonCtx.napi) : Promise.resolve().then(() => ensureNapiCanvas()),
    (daemonCtx?.mountedKernelDir && fs.existsSync(path.join(daemonCtx.mountedKernelDir, 'reels-canvas-renderer.js')))
      ? Promise.resolve({ kernelDir: daemonCtx.mountedKernelDir, needRefresh: false, verFile: null, remoteVer: null })
      : ensureKernelFiles(args.baseUrl, args.token),
    daemonCtx?.sharedMods
      ? Promise.resolve(daemonCtx.sharedMods)
      : (hasLocalShared ? loadSharedModules(args.baseUrl, false, args.token) : Promise.resolve(null)),
  ]);
  if (daemonCtx && !isProbeMode && !daemonCtx.ffmpegCaps && ffmpegCaps?.version) {
    daemonCtx.ffmpegCaps = ffmpegCaps;
  }

  const { styleMergeMod, vfrTimelineMod, vfrPath } = (preSharedMods && !kernelInfo.needRefresh)
    ? preSharedMods
    : await loadSharedModules(args.baseUrl, kernelInfo.needRefresh, args.token);
  if (daemonCtx && (!daemonCtx.sharedMods || kernelInfo.needRefresh)) {
    daemonCtx.sharedMods = { styleMergeMod, vfrTimelineMod, vfrPath };
  }
  if (kernelInfo.remoteVer && kernelInfo.verFile && kernelInfo.needRefresh) {
    try { fs.writeFileSync(kernelInfo.verFile, JSON.stringify(kernelInfo.remoteVer), 'utf8'); } catch {}
  }

  const item = await resolveItemWithFailover(
    args.baseUrl,
    codeClean,
    queryOverrides,
    isKm,
    tier1Item,
    args.token
  );
  if (item.style?.language === 'km' || item.locale === 'km') isKm = true;
  if (!overrideText && typeof item?.adjustments?.text === 'string' && item.adjustments.text.trim()) {
    overrideText = item.adjustments.text.trim();
  }
  if (args.out) fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });

  const meta = finalizeVideoPlan(probeRaw, vfrTimelineMod);
  const W = meta.width;
  const H = meta.height;
  const fps = meta.renderFps;
  const totalFrames = meta.totalFrames;
  const outputDuration = meta.outputDurationSec;
  const useHdrTonemap = Boolean(meta.isHdr && ffmpegCaps?.hasTonemap);
  const vcodecArgs = buildVideoEncodeArgs(ffmpegCaps, H, meta.isHdr);

  // Fast path for standalone transparent WebM Element (`E-*` without subtitle/overlay)
  // For `maria19` items, take the ultra-fast WebM path when no text/font/scale/opacity overrides or SRT/probe are active.
  const isMaria19 = Boolean(item.style?.engine === 'maria19' || item.style?.sub_engine === 'maria19');
  const m19Adj = item.adjustments || {};
  const hasMaria19Custom = Boolean(
    isMaria19 && (
      isProbeMode ||
      (args.srt && fs.existsSync(args.srt)) ||
      overrideText ||
      m19Adj.text ||
      m19Adj.font ||
      m19Adj.tc ||
      m19Adj.hc ||
      m19Adj.bold != null ||
      m19Adj.italic != null ||
      (Number.isFinite(Number(m19Adj.ls)) && Number(m19Adj.ls) !== 0) ||
      m19Adj.box != null ||
      m19Adj.bc ||
      m19Adj.br != null ||
      m19Adj.stroke_on != null ||
      m19Adj.sw != null ||
      m19Adj.sc ||
      (Number.isFinite(Number(m19Adj.lh)) && Number(m19Adj.lh) !== 1) ||
      m19Adj.wrap_w != null ||
      (Number.isFinite(Number(m19Adj.scale)) && Number(m19Adj.scale) !== 1) ||
      (Number.isFinite(Number(m19Adj.dx)) && Number(m19Adj.dx) !== 0) ||
      (Number.isFinite(Number(m19Adj.dy)) && Number(m19Adj.dy) !== 0) ||
      m19Adj.bo != null
    )
  );
  if (item.kind === 'element' && item.assets?.webm_alpha_url && !hasMaria19Custom) {
    const elId = String(item.base_id || item.id || 'element').replace(/[^A-Za-z0-9_-]/g, '');
    const localBundled = path.join(__dirname, 'r2', 'webm', `${elId}.webm`);
    const elPath = (fs.existsSync(localBundled) && fs.statSync(localBundled).size > 0)
      ? localBundled
      : await ensureCachedFile(
          item.assets.webm_alpha_url,
          safeResolveWithin(ELEMENTS_CACHE_DIR, `${elId}.webm`),
          false,
          [`${args.baseUrl}/r2/webm/${encodeURI(elId)}.webm`],
          15000,
          args.token
        );
    const isFrame = isElementFrameLayout(item);
    const elAdj = item.adjustments || {};
    const hasElCustom = Boolean(
      (Number.isFinite(Number(elAdj.scale)) && Number(elAdj.scale) !== 1) ||
      (Number.isFinite(Number(elAdj.dx)) && Number(elAdj.dx) !== 0) ||
      (Number.isFinite(Number(elAdj.dy)) && Number(elAdj.dy) !== 0)
    );
    const rawFlt = (isFrame && !hasElCustom)
      ? '[1:v][0:v]scale2ref=w=iw:h=ih[fg][bg];[bg][fg]overlay=0:0:format=auto:eval=init:shortest=1'
      : `${String(item.ffmpeg_overlay_filter || '[0:v][1:v]overlay=0:0:format=auto')}:eval=init:shortest=1`;
    const finalFlt = (H >= 720 || meta.isHdr) ? `${rawFlt},scale=in_color_matrix=auto:out_color_matrix=bt709,format=yuv420p` : rawFlt;
    if (!/^[a-zA-Z0-9_\[\]:;=+\-*/().,\s]+$/.test(finalFlt)) {
      throw new Error(`Unsafe FFmpeg filter expression rejected: ${finalFlt}`);
    }
    const elFfArgs = ['-y', '-i', args.video, '-stream_loop', '-1', '-c:v', 'libvpx-vp9', '-i', elPath, '-filter_complex', finalFlt, ...vcodecArgs, '-c:a', 'copy'];
    if (meta.isRotated90) elFfArgs.push('-metadata:s:v:0', 'rotate=0');
    elFfArgs.push(args.out);
    const ff = spawnSync('ffmpeg', elFfArgs, { encoding: 'utf8', windowsHide: true });
    if (ff.status !== 0) throw new Error(`FFmpeg element overlay failed:\n${ff.stderr}`);
    if (fs.existsSync(args.out) && fs.statSync(args.out).size > 0) {
      await reportTrackUse(args.baseUrl, item.base_id || item.id, 'render_complete', args.token);
    }
    return {
      ok: true,
      mode: 'element_webm',
      engine_version: ENGINE_VERSION,
      remote_engine_seq: item._remoteEngineSeq ?? undefined,
      encoder: ffmpegCaps.h264_nvenc ? 'h264_nvenc' : ffmpegCaps.h264_videotoolbox ? 'h264_videotoolbox' : 'libx264',
      bt709_locked: H >= 720 || meta.isHdr,
      code: item.id,
      output: path.resolve(args.out),
      skills_version: item._remoteSkillsVersion || undefined,
    };
  }

  // Headless In-Process Skia + Selective VideoKit Native Kernel / Advent / Maria19 / VTP Extension Setup
  const useVtpEffect = Boolean(item.style?.vtpEffect);
  const useMaria19 = !useVtpEffect && isMaria19;
  const useAdvent = !useVtpEffect && !useMaria19 && item.style?.engine === 'advent-1';
  const isolatedFontMap = new Map();
  if (useAdvent && daemonCtx?.adventLoadedFontAliases) {
    for (const [k, v] of daemonCtx.adventLoadedFontAliases) isolatedFontMap.set(k, v);
  }
  installIsolatedFontPatch(napi, isolatedFontMap);
  const kernelDir = kernelInfo.kernelDir;
  const selectedKernelFiles = selectKernelFilesForItem(item);
  if (daemonCtx?.mountedKernelSet && daemonCtx.mountedKernelDir === kernelDir) {
    const missingKernel = selectedKernelFiles.filter((f) => !daemonCtx.mountedKernelSet.has(f));
    if (missingKernel.length > 0) {
      mountVideoKitKernelInProcess(napi, kernelDir, missingKernel);
      for (const f of missingKernel) daemonCtx.mountedKernelSet.add(f);
    }
  } else {
    mountVideoKitKernelInProcess(napi, kernelDir, selectedKernelFiles);
    if (daemonCtx) {
      daemonCtx.mountedKernelDir = kernelDir;
      daemonCtx.mountedKernelSet = new Set(selectedKernelFiles);
    }
  }

  let vStyle = null;
  if (!useAdvent && !useMaria19 && item.kind !== 'overlay') {
    const effStyle = buildEffectiveSubtitleStyle(item, styleMergeMod.mergeSubtitleStyleWithOverrides);
    vStyle = typeof globalThis.getWritingVisualStyle === 'function'
      ? globalThis.getWritingVisualStyle(effStyle)
      : effStyle;
  }

  const srtText = args.srt ? fs.readFileSync(args.srt, 'utf8') : '';
  const detectTextScript = (txt) => (/[\u1780-\u17FF]/.test(String(txt || '')) ? 'km' : 'vi');
  if (!isKm && detectTextScript(`${srtText}\n${overrideText}`) === 'km') {
    isKm = true;
    const curF = String(vStyle?.font_family || item.style?.params?.font || item.font_family || '').trim();
    const isAlreadyKm = /(?:khmer|battambang|koulen|moul|bayon|dangrek|kantumruy|santepheap|nokora|siemreap|chenla|suwannaphum|hanuman|content|taprom|freehand|fasthand|angkor|bokor|metal|preahvihear|odor|kdam|konkhmer)/i.test(curF);
    const kmFam = isAlreadyKm
      ? curF
      : (useVtpEffect
          ? resolveCanonicalKhmerFont(curF, item.style?.params?.kmFont || 'Kantumruy Pro')
          : mapFontToKhmerLocal(curF));
    if (!item.adjustments || typeof item.adjustments !== 'object') item.adjustments = {};
    item.adjustments.ls = 0;
    if (!isAlreadyKm) item.adjustments.font = kmFam;
    if (vStyle && typeof vStyle === 'object') {
      vStyle.letter_spacing = 0;
      vStyle.uppercase = false;
      if (!isAlreadyKm) vStyle.font_family = kmFam;
    }
  }
  const needsEmojiFallback = detectNeedsEmojiFallback({ overrideText, srtText, item, vStyle });

  const [registeredFontsList, extraElements, resolvedAdventPath] = await Promise.all([
    ensureAndRegisterItemFonts(napi.GlobalFonts, args.baseUrl, item, styleMergeMod.classifyFontFileVariant, isolatedFontMap, isKm, {
      token: args.token,
      needsEmojiFallback,
      daemonCtx,
    }),
    args.elements ? resolveExtraElements(args.baseUrl, args.elements, W, H, isKm, args.token) : Promise.resolve([]),
    useAdvent ? resolveAdventPlayerPath(args.baseUrl, Boolean(kernelInfo && kernelInfo.needRefresh), args.token) : Promise.resolve(''),
  ]);

  const designW = 1080;
  const aspectRatio = W / Math.max(1, H);
  const designH = (item.kind === 'overlay' || (aspectRatio >= 0.52 && aspectRatio <= 0.60))
    ? 1920
    : (Math.round(1080 * (H / W)) || 1920);
  const needScale = W !== designW || H !== designH;

  const canvasFull = napi.createCanvas(W, H);
  const fullCtx = canvasFull.getContext('2d');
  const fullRenderer = (!useAdvent && !useMaria19 && globalThis.ReelsCanvasRenderer)
    ? new globalThis.ReelsCanvasRenderer(canvasFull)
    : null;

  let segments = [];
  let fullScript = '';
  let taskOverlays = [];
  let middleOvs = [];
  let regularOvs = [];
  let overlayCues = [];

  let adventLang = 'vi';
  let adventAdj = {};
  let adventInput = null;
  let adventPlayerPath = resolvedAdventPath;
  let maria19Cfg = null;
  let maria19MediaMap = {};
  let maria19AnimatedParts = {};

  const splitKhmerWords = globalThis.ReelsLocaleText?.splitWords;
  const cleanCopy = (txt) => (
    styleMergeMod.cleanSubtitleCopyText
      ? styleMergeMod.cleanSubtitleCopyText(txt)
      : normalizeVnText(txt)
  );

  if (useVtpEffect) {
    // Unified VTP Extension Pipeline: uses the EXACT same `prepareProjectPlan` as Web Preview & Culling Workbench.
    // Never runs legacy VideoKit `smartSegmentation` or divergent font mapping.
    adventLang = isKm ? 'km' : 'vi';
    const effMeta = vtpEffects?.[item.style.vtpEffect]?.meta || item.style?.vtpMeta || null;
    let rawVtpCues = null;
    if (args.srt && fs.existsSync(args.srt)) {
      rawVtpCues = parseSrtToRawCues(srtText);
    } else if (overrideText) {
      const cleanedOv = cleanCopy(overrideText);
      rawVtpCues = [{ start: 0, end: Math.max(0.5, outputDuration), text: cleanedOv, _timeUnit: 'sec' }];
    }
    const vtpOverrides = {
      ...(item.adjustments || {}),
      ...(overrideText ? { text: cleanCopy(overrideText) } : {}),
    };
    const vtpPlan = prepareProjectPlan(item, rawVtpCues, vtpOverrides, {
      locale: isKm ? 'km' : 'vi',
      duration: outputDuration,
      srtMode: effMeta?.srtMode || 'exact',
      splitKhmerWords,
    });
    item._vtpProjectPlan = vtpPlan;
    segments = vtpPlan.cues || [];
    vStyle = { pos_x: 0.5, pos_y: 0.63 };
  } else if (useMaria19) {
    // Load Maria19 Noel.js (local bundled vendor/maria19/Noel.js or cached from baseUrl)
    const localNoel = path.join(__dirname, 'vendor', 'maria19', 'Noel.js');
    const cachedNoel = path.join(CACHE_ROOT, 'vendor', 'maria19', 'Noel.js');
    let noelPath = (fs.existsSync(localNoel) && fs.statSync(localNoel).size > 0) ? localNoel : '';
    if (!noelPath) {
      try {
        noelPath = await ensureCachedFile(`${args.baseUrl}/vendor/maria19/Noel.js`, cachedNoel, false, [], 8000, args.token);
      } catch {
        noelPath = await ensureCachedFile('https://vn.vnsubvault.com/vendor/maria19/Noel.js', cachedNoel, false, [], 8000, args.token);
      }
    }
    if (!globalThis.Noel?.draw) {
      const noelCode = fs.readFileSync(noelPath, 'utf8');
      vm.runInThisContext(`${noelCode}\nglobalThis.Noel = Noel;`, { filename: 'vendor/maria19/Noel.js' });
    }
    const lang = isKm ? 'km' : 'vi';
    const adj = item.adjustments || {};
    const cdnBase = (() => {
      const u = item.assets?.webm_alpha_url || item.assets?.poster_url || '';
      if (/^https?:\/\/media\./i.test(u)) {
        try { return new URL(u).origin; } catch {}
      }
      return 'https://media.vnsubvault.com';
    })();
    let srtCues = null;
    let srtLines = null;
    if (srtText) {
      const parsed = parseSrtToRawCues(srtText);
      const cleaned = parsed
        .map((c) => ({ start: Number(c.start) || 0, end: Number(c.end) || 0, text: cleanCopy(c.text) }))
        .filter((c) => Boolean(c.text));
      if (cleaned.length) {
        srtCues = cleaned;
        srtLines = cleaned.map((c) => c.text);
      }
    }
    const effAdjForM19 = {
      ...adj,
      ...(overrideText ? { text: cleanCopy(overrideText) } : {}),
    };
    maria19Cfg = styleMergeMod.resolveMaria19Config(item.style || {}, effAdjForM19, lang, globalThis.Noel, {
      srtCues,
      srtLines,
      outputDuration,
    });
    // Register Noel.js bundled fonts + effective font TTF from CDN cache
    const fontsToReg = new Map(Object.entries(globalThis.Noel.fonts || {}));
    if (adj.font) {
      maria19Cfg.font = isolatedFontMap.get(String(adj.font).toLowerCase()) || adj.font;
    }
    await Promise.all(Array.from(fontsToReg.entries()).map(async ([fAlias, fFile]) => {
      const fCache = safeResolveWithin(path.join(CACHE_ROOT, 'maria19', 'fonts'), path.basename(fFile));
      try {
        const fp = await ensureCachedFile(`${cdnBase}/maria19/fonts/${encodeURI(fFile)}`, fCache, false, [], 10000, args.token);
        if (fp) napi.GlobalFonts.registerFromPath(fp, fAlias);
      } catch {}
    }));
    // Load Maria19 media.js (`boxes` crop map) + animated alpha/*.webm clips (fallback to art/*.png)
    if (!globalThis.__maria19Boxes) {
      try {
        const localMediaJs = path.join(__dirname, 'vendor', 'maria19', 'media.js');
        const cachedMediaJs = path.join(CACHE_ROOT, 'vendor', 'maria19', 'media.js');
        let mediaJsPath = (fs.existsSync(localMediaJs) && fs.statSync(localMediaJs).size > 0) ? localMediaJs : '';
        if (!mediaJsPath) {
          try {
            mediaJsPath = await ensureCachedFile(`${args.baseUrl}/vendor/maria19/media.js`, cachedMediaJs, false, [], 8000, args.token);
          } catch {
            mediaJsPath = await ensureCachedFile('https://vn.vnsubvault.com/vendor/maria19/media.js', cachedMediaJs, false, [], 8000, args.token);
          }
        }
        const mediaCode = fs.readFileSync(mediaJsPath, 'utf8');
        const patched = mediaCode.replace(/^\s*const\s+boxes\s*=/, 'globalThis.__maria19Boxes =');
        vm.runInThisContext(patched, { filename: 'vendor/maria19/media.js' });
      } catch (err) {
        console.error(`[maria19] failed to load media.js: ${err?.message || err}`);
        globalThis.__maria19Boxes = {};
      }
    }
    const boxMap = globalThis.__maria19Boxes || {};
    const decodeAlphaWebmFrames = async (webmPath, box, targetFps, cleanK) => {
      const [bx, by, bw, bh] = Array.isArray(box) && box.length === 4 ? box.map((n) => Math.round(Number(n) || 0)) : [0, 0, 0, 0];
      if (!bw || !bh || !webmPath || !fs.existsSync(webmPath)) return null;
      const cacheKey = `${cleanK}@${targetFps}`;
      if (daemonCtx?.maria19VideoFramesCache?.has(cacheKey)) {
        const cached = daemonCtx.maria19VideoFramesCache.get(cacheKey);
        const canvas = napi.createCanvas(cached.w, cached.h);
        const ctx = canvas.getContext('2d');
        const imgData = ctx.createImageData(cached.w, cached.h);
        return { canvas, ctx, imgData, frames: cached.frames, w: cached.w, h: cached.h, lastFi: -1 };
      }
      const rawBuf = await new Promise((resolve) => {
        const chunks = [];
        const p = spawn('ffmpeg', [
          '-hide_banner', '-loglevel', 'error',
          '-c:v', 'libvpx-vp9',
          '-i', webmPath,
          '-vf', `fps=${targetFps},format=rgba,crop=${bw}:${bh}:${bx}:${by}:exact=1`,
          '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1',
        ], { stdio: ['ignore', 'pipe', 'pipe'] });
        p.stdout.on('data', (d) => chunks.push(d));
        p.on('error', () => resolve(null));
        p.on('close', (code) => resolve(code === 0 && chunks.length ? Buffer.concat(chunks) : null));
      });
      if (!rawBuf || !rawBuf.length) return null;
      const frameBytes = bw * bh * 4;
      if (rawBuf.length % frameBytes !== 0) {
        throw new Error(`[maria19] stride mismatch for ${cleanK}: rawBuf=${rawBuf.length} not divisible by ${bw}x${bh}x4=${frameBytes}`);
      }
      const count = Math.floor(rawBuf.length / frameBytes);
      if (count <= 0) return null;
      const frames = new Array(count);
      for (let i = 0; i < count; i++) {
        frames[i] = new Uint8ClampedArray(rawBuf.buffer, rawBuf.byteOffset + i * frameBytes, frameBytes);
      }
      if (daemonCtx) {
        if (!daemonCtx.maria19VideoFramesCache) daemonCtx.maria19VideoFramesCache = new Map();
        daemonCtx.maria19VideoFramesCache.set(cacheKey, { frames, w: bw, h: bh });
      }
      const canvas = napi.createCanvas(bw, bh);
      const ctx = canvas.getContext('2d');
      const imgData = ctx.createImageData(bw, bh);
      return { canvas, ctx, imgData, frames, w: bw, h: bh, lastFi: -1 };
    };
    const parts = Array.isArray(maria19Cfg.parts) ? maria19Cfg.parts : [];
    const partFps = Math.max(1, Math.round(Number(meta.renderFps) || 24));
    const loadedAnimParts = [];
    const fallbackStaticParts = [];
    await Promise.all(parts.map(async (k) => {
      const cleanK = String(k || '').replace(/[^A-Za-z0-9_-]/g, '');
      if (!cleanK) return;
      if (boxMap[cleanK]) {
        const alphaCache = safeResolveWithin(path.join(CACHE_ROOT, 'maria19', 'alpha'), `${cleanK}.webm`);
        try {
          const webmPath = await ensureCachedFile(`${cdnBase}/maria19/alpha/${encodeURI(cleanK)}.webm`, alphaCache, false, [], 25000, args.token);
          const anim = await decodeAlphaWebmFrames(webmPath, boxMap[cleanK], partFps, cleanK);
          if (anim && anim.frames.length > 0) {
            maria19AnimatedParts[cleanK] = anim;
            anim.imgData.data.set(anim.frames[0]);
            anim.ctx.putImageData(anim.imgData, 0, 0);
            anim.lastFi = 0;
            maria19MediaMap[cleanK] = [anim.canvas];
            loadedAnimParts.push(`${cleanK}(${anim.frames.length}f)`);
            return;
          }
        } catch (err) {
          console.error(`[maria19] alpha decode failed for ${cleanK}: ${err?.message || err}`);
        }
      }
      const artCache = safeResolveWithin(path.join(CACHE_ROOT, 'maria19', 'art'), `${cleanK}.png`);
      try {
        const imgPath = await ensureCachedFile(`${cdnBase}/maria19/art/${encodeURI(cleanK)}.png`, artCache, false, [], 10000, args.token);
        if (imgPath && fs.existsSync(imgPath)) {
          maria19MediaMap[cleanK] = [await napi.loadImage(imgPath)];
          fallbackStaticParts.push(cleanK);
        }
      } catch {}
    }));
    if (loadedAnimParts.length) console.error(`[maria19] loaded animated parts: ${loadedAnimParts.join(', ')}`);
    if (fallbackStaticParts.length) console.error(`[maria19] fallback static: ${fallbackStaticParts.join(', ')}`);
    vStyle = { pos_x: 0.5, pos_y: 0.5 };
  } else if (useAdvent) {
    adventLang = isKm ? 'km' : (item.style.language || 'vi');
    globalThis.adventHost = createAdventHostForRuntime(napi, args.baseUrl, isolatedFontMap, false, args.token, daemonCtx);
    if (kernelInfo?.needRefresh || !daemonCtx?.adventPreparedPath || daemonCtx.adventPreparedPath !== adventPlayerPath || !globalThis.Advent) {
      if (!tryRunVmCacheHit(adventPlayerPath, 'advent/player.js')) {
        const adventCode = fs.readFileSync(adventPlayerPath, 'utf8');
        vm.runInThisContext(adventCode, { filename: 'advent/player.js' });
        try {
          const v8Meta = readVmCachedMeta(adventPlayerPath, 'advent/player.js');
          if (v8Meta.stat) writeVmCachedData(v8Meta, new vm.Script(adventCode, { filename: 'advent/player.js' }));
        } catch {}
      }
      if (daemonCtx) daemonCtx.adventPreparedPath = adventPlayerPath;
    }

    const cleanedOverride = overrideText ? cleanCopy(overrideText) : '';
    adventAdj = { ...(item.adjustments || {}), ...(cleanedOverride ? { text: cleanedOverride } : {}) };
    await globalThis.Advent.prepare(item.style, adventLang, adventAdj);

    if (srtText && !item.style.png) {
      const parsed = parseSrtToRawCues(srtText);
      const healed = styleMergeMod.autoHealSrtCues(parsed, {
        kind: item.kind === 'overlay' ? 'overlay' : 'subtitle',
        splitKhmerWords,
      });
      adventInput = healed.length ? buildTimelinePlan(healed, adventLang).cues : null;
    }
    vStyle = { pos_x: 0.5, pos_y: 0.533 };
  } else if (item.kind === 'overlay') {
    const rawStyle = item.style || {};
    const alreadyMergedOverlay = Boolean(
      rawStyle._adjMerged ||
      (Array.isArray(rawStyle.layers) && rawStyle.layers.some((l) => l && ('_overlayAnim' in l || '_textScale' in l)))
    );
    const effOverlayStyle = (item.adjustments && !alreadyMergedOverlay && styleMergeMod.mergeOverlayStyleWithOverrides)
      ? styleMergeMod.mergeOverlayStyleWithOverrides(rawStyle, item.adjustments)
      : rawStyle;

    if (args.srt && fs.existsSync(args.srt)) {
      const parsed = parseSrtToRawCues(fs.readFileSync(args.srt, 'utf8'));
      const healedOv = styleMergeMod.autoHealSrtCues(parsed, {
        kind: 'overlay',
        splitKhmerWords,
      });
      overlayCues = healedOv.length ? buildTimelinePlan(healedOv, isKm ? 'km' : 'vi').cues : [];
    }
    const joinedBody = overlayCues.length > 0
      ? overlayCues.map((c) => c.text).join('\n')
      : (overrideText ? cleanCopy(overrideText) : '');

    const { layers: preparedLayers } = styleMergeMod.prepareOverlayLayersForRender(effOverlayStyle, {
      customText: joinedBody,
      bodyDuration: outputDuration,
      hasSpeechSegments: overlayCues.length > 0,
    });
    const taskArg = overlayCues.length > 0 ? { segments: overlayCues } : null;
    if (globalThis.ReelsScrollTiming?.renderingOverlay) {
      taskOverlays = preparedLayers.map((ov) =>
        globalThis.ReelsScrollTiming.renderingOverlay(ov, taskArg, { bodyDuration: outputDuration })
      );
    } else {
      taskOverlays = preparedLayers;
    }
    linkOverlayLayerRefs(taskOverlays, overlayCues);

    if (globalThis.ReelsOverlay?.prepareScrollWritingCursorImage) {
      for (const ov of taskOverlays) {
        if (ov && !ov.disabled && ov.type === 'scroll') {
          await globalThis.ReelsOverlay.prepareScrollWritingCursorImage(ov);
        }
      }
    }
    const sorted = taskOverlays
      .filter((ov) => ov && !ov.disabled)
      .slice()
      .sort((a, b) => (Number(a.z_index) || 0) - (Number(b.z_index) || 0));
    middleOvs = sorted.filter((ov) => ov.type === 'decor');
    regularOvs = sorted.filter((ov) => ov.type !== 'decor');
  } else {
    if (!vStyle) {
      const effStyle = buildEffectiveSubtitleStyle(item, styleMergeMod.mergeSubtitleStyleWithOverrides);
      vStyle = typeof globalThis.getWritingVisualStyle === 'function'
        ? globalThis.getWritingVisualStyle(effStyle)
        : effStyle;
    }
    await fullRenderer.prepareWritingCursorImage(vStyle);

    let rawCues = [];
    if (args.srt && fs.existsSync(args.srt)) {
      rawCues = styleMergeMod.autoHealSrtCues(
        parseSrtToRawCues(fs.readFileSync(args.srt, 'utf8')),
        { kind: 'subtitle', splitKhmerWords }
      );
    } else if (overrideText) {
      const cleanedOv = cleanCopy(overrideText);
      const lines = cleanedOv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const step = Math.max(0.8, (outputDuration - 0.3) / Math.max(1, lines.length));
      rawCues = lines.map((line, li) => ({
        start: 0.15 + li * step,
        end: Math.min(outputDuration - 0.05, 0.15 + (li + 1) * step - 0.05),
        text: line,
        _timeUnit: 'sec',
      }));
    } else {
      const sample = normalizeVnText(item.style?.sample_text_vi || 'Ánh nắng bình minh luôn nâng đỡ bạn');
      rawCues = [
        { start: 0.15, end: Math.min(2.6, outputDuration * 0.45), text: 'Hãy giữ tâm bình an', _timeUnit: 'sec' },
        { start: Math.min(2.75, outputDuration * 0.48), end: Math.max(0.5, outputDuration - 0.2), text: sample, _timeUnit: 'sec' },
      ];
    }
    const HYPHEN_LOCK = '\uE01F';
    const protectedCues = rawCues.map((c) => ({
      ...c,
      text: String(c.text || '').replace(/(?<=\p{L})-(?=\p{L})/gu, HYPHEN_LOCK),
    }));
    const withWords = globalThis.ReelsSubtitleProcessor.srtToSegmentsWithWords(protectedCues);
    segments = globalThis.ReelsSubtitleProcessor.smartSegmentation(withWords, vStyle, designW, outputDuration);
    const restoreHyphen = (str) => (typeof str === 'string' ? str.replaceAll(HYPHEN_LOCK, '-') : str);
    for (const seg of segments) {
      if (seg.text) seg.text = restoreHyphen(seg.text);
      if (Array.isArray(seg.lines)) seg.lines = seg.lines.map(restoreHyphen);
      if (Array.isArray(seg.words)) {
        for (const w of seg.words) {
          if (w.word) w.word = restoreHyphen(w.word);
          if (w.text) w.text = restoreHyphen(w.text);
        }
      }
    }
    const joiner = globalThis.ReelsLocaleText?.getJoiner?.(rawCues.map((c) => c.text).join('')) ?? ' ';
    fullScript = rawCues.map((c) => c.text).join(joiner);
    segments = buildTimelinePlan(segments, isKm ? 'km' : 'vi').cues;
    fullRenderer.setContextSegments(segments, fullScript);
  }

  const aeScrollSet = styleMergeMod?.AE_SCROLL_MODES;
  const isAeScrollStyle = Boolean(
    vStyle && aeScrollSet && (
      aeScrollSet.has(String(vStyle.anim_in_type || '').trim()) ||
      aeScrollSet.has(String(vStyle.ae_scroll_mode || '').trim()) ||
      aeScrollSet.has(String(vStyle.scroll_anim || '').trim())
    )
  );
  const isContinuousScroll = Boolean(
    vStyle && (
      vStyle.scrolling_mode ||
      vStyle.fullpage_typewriter ||
      vStyle.anim_in_type === 'rolling_rainbow_karaoke' ||
      vStyle.anim_in_type === 'rolling_quill_karaoke' ||
      vStyle.anim_in_type === 'rolling_word_escalator' ||
      isAeScrollStyle
    )
  );
  const hasPersistentBackdrop = Boolean(
    vStyle && (
      (vStyle.global_mask_enabled && Number(vStyle.global_mask_opacity ?? 0.5) > 0.005) ||
      vStyle.ambient_lighting_enabled ||
      vStyle.anim_in_type === 'kinetic_glow_stack'
    )
  );
  const hasPersistentBgEffects = Boolean(
    hasPersistentBackdrop ||
    vStyle?.ambient_glow_enabled ||
    isContinuousScroll
  );
  const hasSoftCloudOverlay = !useAdvent && item.kind === 'overlay' && taskOverlays.some(
    (ov) => ov && !ov.disabled && (ov.scroll_body_bg_mode === 'soft-cloud' || ov.bg_style === 'soft-cloud')
  );

  // Detect static vs time-varying animations for LRU caching & auto-worker selection
  const isStaticOverlay = item.kind === 'overlay' && (
    item.adjustments?.anim === 'none' ||
    [...middleOvs, ...regularOvs].every((ov) => {
      if (!ov) return true;
      if (ov.type === 'scroll' && !ov.scroll_static) return false;
      if (ov.type === 'scroll' && ov.scroll_typewriter_enabled) return false;
      if (ov.type === 'decor' && Number(ov.decor_speed ?? 1) > 0) return false;
      if (ov.anim_in_type && ov.anim_in_type !== 'none') return false;
      if (ov.anim_out_type && ov.anim_out_type !== 'none') return false;
      if (ov.cta_loop_anim && ov.cta_loop_anim !== 'none') return false;
      return true;
    })
  );

  const animInType = vStyle?.anim_in_type || 'none';
  const animOutType = vStyle?.anim_out_type || 'none';
  const isTimeVaryingAnim = Boolean(
    vStyle && (
      vStyle.box_wipe_enabled ||
      animInType === 'box_wipe' ||
      animInType === 'typewriter' ||
      animInType === 'zoom_typewriter' ||
      vStyle.fullpage_typewriter ||
      vStyle.scrolling_mode ||
      animInType === 'wave' ||
      animInType === 'pendulum' ||
      animInType === 'floating' ||
      animInType === 'holy_glow' ||
      animInType === 'blur_sharp' ||
      animInType === 'kinetic_glow_stack' ||
      animInType === 'rolling_rainbow_karaoke' ||
      animInType === 'rolling_quill_karaoke' ||
      animInType === 'rolling_word_escalator' ||
      isAeScrollStyle ||
      animInType === 'three_word_focus_stack' ||
      animInType === 'word_pop_random' ||
      animInType === 'word_pop_random_pulse' ||
      animInType === 'letter_jump' ||
      animInType === 'char_bounce' ||
      animInType === 'scatter_pop' ||
      animInType === 'word_random_position' ||
      animInType === 'feather_wipe' ||
      animInType === 'speech_feather_wipe' ||
      animInType === 'underline_sweep' ||
      animInType === 'flash_highlight' ||
      animInType === 'metronome' ||
      (vStyle.mixed_layout && vStyle.mixed_layout !== 'none') ||
      vStyle.stroke_expand_enabled ||
      vStyle.box_transition_enabled ||
      vStyle.spectrum_enabled ||
      (globalThis.ReelsAnimEngine?.isCharAnimType && globalThis.ReelsAnimEngine.isCharAnimType(animInType)) ||
      (globalThis.ReelsAeTypography?.isTimeVaryingAeStyle && globalThis.ReelsAeTypography.isTimeVaryingAeStyle(vStyle))
    )
  );
  const steadyInDur = (animInType !== 'none') ? (Number(vStyle?.anim_in_duration) || 0.32) : 0;
  const steadyOutDur = (animOutType !== 'none') ? (Number(vStyle?.anim_out_duration) || 0.25) : 0;

  // Default Linux/CLI renderer = fast zero-browser Skia Canvas (@napi-rs/canvas).
  // Opt-in Chromium capture remains available via VTP_RENDERER=chromium for special DOM/WebGL or pixel-audit jobs.
  const browserMode = process.env.VTP_RENDERER === 'chromium';
  const [fpsN,fpsD=1] = String(meta.renderFpsExpr).split('/').map(Number);
  const browserJob = browserMode && {
    item: {id:item.id,kind:item.kind,style:item.style,font_family:item.font_family},
    overrides: {...item.adjustments,...(overrideText ? {text:cleanCopy(overrideText)} : {})},
    locale:isKm?'km':'vi',width:W,height:H,duration:outputDuration,offset:meta.startOffsetSec||0,
    num:fpsN||fps,den:fpsD||1,count:totalFrames,cacheRoot:CACHE_ROOT,fontFiles:registeredFontsList,
    cues:args.srt ? parseSrtToRawCues(srtText) : null,
    aliases:useMaria19?globalThis.Noel.fonts:{},animations:maria19AnimatedParts,
    stills:useMaria19?Object.keys(maria19MediaMap):[],
  };

  // Probe and full output request pixels from exactly the same page.
  if (isProbeMode) {
    const probeCtx = createFrameRendererContext({
      napi, item, useAdvent, useMaria19, maria19Cfg, maria19MediaMap, maria19AnimatedParts, maria19PartFps: meta.renderFps, adventLang, adventAdj, adventInput, vStyle, segments,
      taskOverlays, middleOvs, regularOvs, overlayCues, W, H, designW, designH, needScale,
      bandY: 0, bandH: H, renderOnFullCanvas: true, hasPersistentBgEffects,
      hasPersistentBackdrop, isContinuousScroll,
      usePremultipliedData: false, outputDuration, isStaticOverlay, isTimeVaryingAnim,
      steadyInDur, steadyOutDur, canvasFull, targetCanvas: canvasFull,
      targetCtx: fullCtx, renderer: fullRenderer,
    });
    return await runProbeFrameMode({
      napi, args, item, useAdvent, vStyle, W, H, designW, designH, outputDuration,
      needsEvenPad: meta.needsEvenPad, daemonWarm: Boolean(daemonCtx), canvasFull,
      frameRenderer: browserMode ? {
        renderAtTimestamp: t => renderChromium({...browserJob,count:1,times:[t]}, data=>{
          const img = fullCtx.createImageData(W,H);
          img.data.set(data);
          fullCtx.putImageData(img,0,0);
        }),
      } : probeCtx, preProbeT, preProbeDecodePromise,
    });
  }

  // Startup check for zero-unpremultiply canvas.data() + overlay alpha=premultiplied
  const usePremultipliedData = !browserMode && checkPremultipliedCanvasData(napi, ffmpegCaps);

  // 2ms Pre-Sampled Universal Tight Y-Band ROI Cropping (full-frame on Maria19 multi-layer templates)
  const preSampleCtx = createFrameRendererContext({
    napi, item, useAdvent, useMaria19, maria19Cfg, maria19MediaMap, maria19AnimatedParts, maria19PartFps: meta.renderFps, adventLang, adventAdj, adventInput, vStyle, segments,
    taskOverlays, middleOvs, regularOvs, overlayCues, W, H, designW, designH, needScale,
    bandY: 0, bandH: H, renderOnFullCanvas: true, hasPersistentBgEffects,
    hasPersistentBackdrop, isContinuousScroll,
    usePremultipliedData, outputDuration, isStaticOverlay, isTimeVaryingAnim,
    steadyInDur, steadyOutDur, canvasFull, targetCanvas: canvasFull,
    targetCtx: fullCtx, renderer: fullRenderer,
  });
  const roi = browserMode ? {bandY:0,bandH:H,sampledMs:0} : computeUniversalRoiBand({
    item, useAdvent, useMaria19, vStyle, segments, adventInput, overlayCues, taskOverlays,
    hasPersistentBgEffects, hasSoftCloudOverlay, canvasFull, W, H, designH,
    outputDuration, frameRenderer: preSampleCtx,
  });
  const bandY = roi.bandY;
  const bandH = roi.bandH;
  const renderOnFullCanvas = shouldRenderOnFullCanvas({ useAdvent, useMaria19, hasSoftCloudOverlay, item });

  let compositeFilter = vfrTimelineMod.buildFfmpegCompositeFilter({
    bandY,
    isVfr: meta.isVfr,
    renderFpsExpr: meta.renderFpsExpr,
    premultipliedAlpha: usePremultipliedData,
    extraElements,
    bt709Color: H >= 720 || meta.isHdr,
    needsEvenPad: meta.needsEvenPad,
    hdrTonemap: useHdrTonemap,
    hdrAssumeBt2020: useHdrTonemap ? (meta.colorTransfer || '') : '',
    evalInit: true,
  });
  if (usePremultipliedData && ffmpegCaps.overlayPremultiplied === 'setparams') {
    const subIdx = extraElements.length + 1;
    compositeFilter = compositeFilter.replace(
      `[${subIdx}:v]setpts=PTS-STARTPTS[sub]`,
      `[${subIdx}:v]setparams=alpha_mode=premultiplied,setpts=PTS-STARTPTS[sub]`
    );
  }

  const ffArgs = [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-i', args.video,
  ];
  for (const el of extraElements) {
    ffArgs.push('-stream_loop', '-1', '-c:v', 'libvpx-vp9', '-i', el.path);
  }
  ffArgs.push(
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${W}x${bandH}`,
    '-r', meta.renderFpsExpr,
    '-i', 'pipe:0',
    '-filter_complex', compositeFilter,
    ...vcodecArgs,
    '-c:a', 'copy',
  );
  if (meta.isRotated90) {
    ffArgs.push('-metadata:s:v:0', 'rotate=0');
  }
  ffArgs.push(args.out);

  const ffProc = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
  let ffStderr = '';
  ffProc.stderr.on('data', (chunk) => { ffStderr += chunk.toString(); });
  let ffInputErr = null;
  ffProc.stdin.on('error', (err) => { ffInputErr = err; });

  const frameByteLen = W * bandH * 4;
  const emptyFrameBuf = Buffer.alloc(frameByteLen, 0);

  // Determine worker count (`--workers auto|1|N`)
  const cpuCount = os.cpus().length || 1;
  const needsTimeVarying = useAdvent
    ? !item.style?.png
    : (item.kind === 'overlay'
      ? (!isStaticOverlay || overlayCues.length > 0)
      : (isTimeVaryingAnim || Boolean(vStyle?.karaoke_highlight) || Boolean(vStyle?.highlight_enabled) || Boolean(vStyle?.dynamic_box) || Boolean(vStyle?.subtitle_cursor_enabled) || Boolean(vStyle?.sentence_faith_icons_enabled) || Boolean(vStyle?.ph_halo_mask_enabled) || vStyle?.subtitle_phrase_emoji_mode === 'auto' || steadyInDur > 0 || steadyOutDur > 0));

  let numWorkers = 1;
  const workersFlag = String(args.workers || 'auto').trim().toLowerCase();
  if (useMaria19 || useVtpEffect) {
    numWorkers = 1;
  } else if (workersFlag === 'auto') {
    if (!isProbeMode && totalFrames >= 180 && cpuCount >= 4 && needsTimeVarying) {
      numWorkers = Math.min(6, Math.max(2, Math.floor(cpuCount / 2)), Math.ceil(totalFrames / 32));
    }
  } else {
    const parsedN = parseInt(workersFlag, 10);
    if (Number.isFinite(parsedN) && parsedN >= 2 && totalFrames >= 2) {
      numWorkers = Math.min(parsedN, Math.max(2, cpuCount), totalFrames);
    }
  }

  const tStartupDone = performance.now();
  const tRender0 = tStartupDone;
  let emptyFramesFast = 0;
  let reusedFramesFast = 0;
  let lruSlotsUsed = 0;
  let sawVisiblePixel = false;

  if (browserMode) {
    numWorkers=1;
    try {
      await renderChromium(browserJob, async (data, index, visible) => {
        if (visible) sawVisiblePixel=true;
        else emptyFramesFast++;
        await writeStreamChunk(ffProc.stdin,data,()=>ffInputErr);
      });
    } catch(e) {
      ffProc.stdin.destroy();
      ffProc.kill();
      throw new Error('VTP capture failed: '+e.message+' '+ffStderr);
    }
  } else if (numWorkers >= 2) {
    // Strip non-JSON-safe circular refs before posting workerData
    const cleanOverlays = taskOverlays.map((ov) => {
      if (!ov || typeof ov !== 'object') return ov;
      const copy = { ...ov };
      delete copy._allOverlays;
      delete copy._sourceOverlay;
      delete copy._featherCanvas;
      delete copy._cutoutScratchCanvas;
      return copy;
    });
    const cleanMiddle = middleOvs.map((ov) => cleanOverlays[taskOverlays.indexOf(ov)]).filter(Boolean);
    const cleanRegular = regularOvs.map((ov) => cleanOverlays[taskOverlays.indexOf(ov)]).filter(Boolean);

    const poolStats = await runMultiCoreWorkerPool({
      numWorkers,
      totalFrames,
      W,
      bandH,
      ffProc,
      getFfInputErr: () => ffInputErr,
      emptyFrameBuf,
      workerSharedPayload: {
        baseUrl: args.baseUrl,
        kernelDir,
        kernelFiles: selectedKernelFiles,
        vfrPath,
        adventPlayerPath,
        fontFiles: registeredFontsList,
        item,
        useAdvent,
        adventLang,
        adventAdj,
        adventInput,
        vStyle,
        segments,
        fullScript,
        taskOverlays: cleanOverlays,
        middleOvs: cleanMiddle,
        regularOvs: cleanRegular,
        overlayCues,
        W,
        H,
        designW,
        designH,
        needScale,
        bandY,
        bandH,
        fps,
        startOffsetSec: meta.startOffsetSec || 0,
        renderOnFullCanvas,
        hasPersistentBgEffects,
        hasPersistentBackdrop,
        isContinuousScroll,
        usePremultipliedData,
        outputDuration,
        isStaticOverlay,
        isTimeVaryingAnim,
        steadyInDur,
        steadyOutDur,
      },
    });
    emptyFramesFast = poolStats.emptyFramesFast;
    reusedFramesFast = poolStats.reusedFramesFast;
    sawVisiblePixel = poolStats.sawVisiblePixel;
  } else {
    const targetCanvas = (!renderOnFullCanvas && bandH < H)
      ? napi.createCanvas(W, bandH)
      : canvasFull;
    const targetCtx = targetCanvas.getContext('2d');
    const targetRenderer = targetCanvas === canvasFull
      ? fullRenderer
      : (!useAdvent && !useMaria19 ? new globalThis.ReelsCanvasRenderer(targetCanvas) : null);
    if (!useAdvent && !useMaria19 && item.kind !== 'overlay') {
      if (targetRenderer !== fullRenderer) {
        await targetRenderer.prepareWritingCursorImage(vStyle);
        targetRenderer.setContextSegments(segments, fullScript);
      }
    }

    const singleCtx = createFrameRendererContext({
      napi, item, useAdvent, useMaria19, maria19Cfg, maria19MediaMap, maria19AnimatedParts, maria19PartFps: meta.renderFps, adventLang, adventAdj, adventInput, vStyle, segments,
      taskOverlays, middleOvs, regularOvs, overlayCues, W, H, designW, designH, needScale,
      bandY, bandH, renderOnFullCanvas, hasPersistentBgEffects,
      hasPersistentBackdrop, isContinuousScroll,
      usePremultipliedData, outputDuration, isStaticOverlay, isTimeVaryingAnim,
      steadyInDur, steadyOutDur, canvasFull, targetCanvas, targetCtx, renderer: targetRenderer,
    });

    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      if (ffInputErr) break;
      const timestampUs = vfrTimelineMod.frameIndexToTimestampUs(frameIdx, fps);
      const t = Math.max(0, vfrTimelineMod.timestampUsToSec(timestampUs) + (meta.startOffsetSec || 0));
      const res = singleCtx.renderAtTimestamp(t, { allowCache: true, forceFullCanvas: false });
      if (res.empty) {
        emptyFramesFast++;
        await writeStreamChunk(ffProc.stdin, emptyFrameBuf, () => ffInputErr);
      } else {
        if (res.reused) reusedFramesFast++;
        if (!sawVisiblePixel && hasBufferVisibleAlpha(res.buf)) {
          sawVisiblePixel = true;
        }
        await writeStreamChunk(ffProc.stdin, res.buf, () => ffInputErr);
      }
    }
    lruSlotsUsed = singleCtx.getLruSize();
  }

  ffProc.stdin.end();
  const [exitCode] = await once(ffProc, 'close');
  if (exitCode !== 0) {
    throw new Error(`FFmpeg exited with code ${exitCode}:\n${ffStderr}`);
  }

  // Guard #5: Canary Non-Empty Pixel Gate
  const hasActiveRenderTarget = useVtpEffect
    ? (!segments.length || segments.some((seg) => (Number(seg.end) || 0) >= 0 && (Number(seg.start) || 0) <= outputDuration))
    : (useMaria19
    ? Boolean(maria19Cfg)
    : (useAdvent
    ? Boolean(item.style?.png || adventInput?.some((c) => (Number(c.end) || 0) >= 0 && (Number(c.start) || 0) <= outputDuration) || (!adventInput?.length && item.adjustments?.text))
    : (item.kind === 'overlay'
      ? ((!overlayCues.length || overlayCues.some((c) => (Number(c.end) || 0) + 0.8 >= 0 && (Number(c.start) || 0) - 0.35 <= outputDuration))
        && taskOverlays.some((ov) => ov && !ov.disabled && (ov.type === 'scroll' || ((parseFloat(ov.end ?? 9999) >= 0) && (parseFloat(ov.start ?? 0) <= outputDuration)))))
      : segments.some((seg) => (Number(seg.end) || 0) >= 0 && (Number(seg.start) || 0) <= outputDuration))));
  const renderedActiveFrames = totalFrames - emptyFramesFast;
  if (!(browserMode && browserJob.cues?.length===0) && hasActiveRenderTarget && (renderedActiveFrames <= 0 || !sawVisiblePixel)) {
    try { if (args.out && fs.existsSync(args.out)) fs.unlinkSync(args.out); } catch {}
    throw new Error(
      `Canary Gate Failed: 0 visible subtitle pixels were rendered across ${totalFrames} frames — check SRT timestamps vs video duration (${outputDuration}s) or style opacity`
    );
  }

  if (fs.existsSync(args.out) && fs.statSync(args.out).size > 0) {
    await Promise.all([
      reportTrackUse(args.baseUrl, item.base_id || item.id, 'render_complete', args.token),
      ...extraElements.map((el) => reportTrackUse(args.baseUrl, el.baseId || el.code, 'render_complete', args.token)),
    ]);
  }

  const renderSec = (performance.now() - tRender0) / 1000;
  const totalSec = (performance.now() - tStart) / 1000;
  const startupMs = Math.round(tStartupDone - tStart);
  const renderFps = Math.round((totalFrames / Math.max(0.01, renderSec)) * 10) / 10;

  return {
    ok: true,
    mode: browserMode ? 'vtp_chromium' : 'videokit_skia_lossless',
    engine_version: ENGINE_VERSION,
    remote_engine_seq: item._remoteEngineSeq ?? undefined,
    encoder: ffmpegCaps.h264_nvenc ? 'h264_nvenc' : ffmpegCaps.h264_videotoolbox ? 'h264_videotoolbox' : 'libx264',
    bt709_locked: H >= 720 || meta.isHdr,
    hdr_tonemapped: useHdrTonemap || undefined,
    rotation_deg: meta.rotation || undefined,
    even_padded: meta.needsEvenPad || undefined,
    daemon_warm: Boolean(daemonCtx) || undefined,
    premultiplied_alpha: usePremultipliedData,
    workers_used: numWorkers,
    elements_count: extraElements.length,
    code: item.id,
    kind: item.kind,
    vfr_detected: meta.isVfr,
    vfr_reason: meta.vfrReason,
    source_r_fps: meta.sourceRFps,
    source_avg_fps: meta.sourceAvgFps,
    render_cfr_fps: Math.round(fps * 1000) / 1000,
    segments_count: segments.length || undefined,
    frames: totalFrames,
    empty_frames_fast: emptyFramesFast,
    reused_frames_fast: reusedFramesFast,
    lru_slots_used: lruSlotsUsed,
    roi_band: bandH < H ? { y: bandY, h: bandH, sampled_ms: roi.sampledMs } : undefined,
    startup_ms: startupMs,
    render_fps: renderFps,
    total_sec: Math.round(totalSec * 100) / 100,
    output: path.resolve(args.out),
    skills_version: item._remoteSkillsVersion || undefined,
  };
  } finally {
    _activeRequestToken = prevToken;
  }
}

function findLocalOrCachedKernelDir() {
  for (const dir of [
    path.join(__dirname, 'vk-kernel'),
    KERNEL_CACHE_DIR,
    path.join(LEGACY_CACHE_ROOT, 'vk-kernel'),
  ]) {
    if (KERNEL_FILES.every((f) => fs.existsSync(path.join(dir, f)))) return dir;
  }
  return null;
}

function runSelfTest() {
  const napi = ensureNapiCanvas();
  const cvs = napi.createCanvas(64, 32);
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 64, 32);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('OK', 8, 24);
  const px = typeof cvs.data === 'function' ? cvs.data() : ctx.getImageData(0, 0, 64, 32).data;
  if (!hasBufferVisibleAlpha(px)) {
    throw new Error('Self-test failed: Skia canvas produced 0 non-zero alpha pixels');
  }
  const kernelDir = findLocalOrCachedKernelDir();
  if (kernelDir) {
    mountVideoKitKernelInProcess(napi, kernelDir, KERNEL_FILES);
    if (!globalThis.ReelsCanvasRenderer || !globalThis.ReelsSubtitleProcessor) {
      throw new Error('Self-test failed: vk-kernel symbols missing after mount');
    }
  }
  console.log(JSON.stringify({ ok: true, self_test: 'passed', engine_version: ENGINE_VERSION }));
}

async function runDaemonServer(args) {
  const tBoot = performance.now();
  const rawEndpoint = String(args.endpoint || '').trim();
  const useTcp = process.platform === 'win32' || rawEndpoint === 'tcp' || rawEndpoint.endsWith('.json');
  const infoPath = (useTcp && rawEndpoint && rawEndpoint.endsWith('.json'))
    ? path.resolve(rawEndpoint)
    : path.join(CACHE_ROOT, 'daemon-v7.json');
  const sockPath = (!useTcp && rawEndpoint)
    ? path.resolve(rawEndpoint)
    : path.join(CACHE_ROOT, 'daemon-v7.sock');

  fs.mkdirSync(CACHE_ROOT, { recursive: true, mode: 0o700 });
  const daemonToken = crypto.randomBytes(24).toString('hex');
  const idleMs = Math.max(1000, parseInt(args.idleMs, 10) || 600000);

  const napi = ensureNapiCanvas();
  const mountedKernelDir = findLocalOrCachedKernelDir();
  const mountedKernelSet = new Set();
  if (mountedKernelDir) {
    mountVideoKitKernelInProcess(napi, mountedKernelDir, KERNEL_FILES);
    for (const f of KERNEL_FILES) mountedKernelSet.add(f);
  }
  let sharedMods = null;
  if (SHARED_MODULE_FILES.every((f) => fs.existsSync(path.join(__dirname, f)))) {
    sharedMods = await loadSharedModules(args.baseUrl || DEFAULT_BASE_URL, false, args.token);
  }
  const daemonCtx = {
    napi,
    registeredFontKeys: new Set(),
    adventLoadedFontAliases: new Map(),
    mountedKernelDir,
    mountedKernelSet,
    adventPreparedPath: null,
    sharedMods,
    ffmpegCaps: null,
  };
  getFfmpegCapsAsync().then((caps) => { daemonCtx.ffmpegCaps = caps; }).catch(() => {});

  let activeRenders = 0;
  let renderQueue = Promise.resolve();
  let shuttingDown = false;
  let idleTimer = null;

  const cleanupFiles = () => {
    if (!useTcp) {
      try { if (fs.existsSync(sockPath)) fs.unlinkSync(sockPath); } catch {}
    }
    try {
      if (fs.existsSync(infoPath)) {
        const cur = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
        if (cur && Number(cur.pid) === process.pid) fs.unlinkSync(infoPath);
      }
    } catch {}
  };

  let server;
  const shutdownGracefully = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (idleTimer) clearTimeout(idleTimer);
    cleanupFiles();
    try { server.close(() => process.exit(0)); } catch { process.exit(0); }
    setTimeout(() => process.exit(0), 500).unref();
  };

  const resetIdleTimer = () => {
    if (idleTimer) clearTimeout(idleTimer);
    if (shuttingDown) return;
    idleTimer = setTimeout(() => {
      if (activeRenders === 0) shutdownGracefully();
      else resetIdleTimer();
    }, idleMs);
    idleTimer.unref();
  };

  const sendJson = (res, status, obj, cb) => {
    const buf = Buffer.from(JSON.stringify(obj), 'utf8');
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': String(buf.length) });
    res.end(buf, cb);
  };

  server = http.createServer((req, res) => {
    const hdrTok = req.headers['x-daemon-token'];
    if (useTcp ? (String(hdrTok || '') !== daemonToken) : (hdrTok !== undefined && String(hdrTok) !== daemonToken)) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    }
    const reqPath = (req.url || '/').split('?')[0];
    if (req.method === 'GET' && reqPath === '/health') {
      resetIdleTimer();
      return sendJson(res, 200, {
        ok: true,
        pid: process.pid,
        engine_version: ENGINE_VERSION,
        engine_seq: ENGINE_SEQ,
        uptime_ms: Math.round(performance.now() - tBoot),
      });
    }
    if (req.method === 'POST' && reqPath === '/shutdown') {
      return sendJson(res, 200, { ok: true }, () => shutdownGracefully());
    }
    if (req.method === 'POST' && reqPath === '/render') {
      const chunks = [];
      let totalBytes = 0;
      let tooLarge = false;
      req.on('data', (c) => {
        totalBytes += c.length;
        if (totalBytes > 4 * 1024 * 1024) { tooLarge = true; req.destroy(); return; }
        chunks.push(c);
      });
      req.on('end', () => {
        if (tooLarge) return sendJson(res, 413, { ok: false, error: 'Payload too large' });
        let body;
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
        }
        if (!Array.isArray(body?.argv)) {
          return sendJson(res, 400, { ok: false, error: 'Missing argv array' });
        }
        resetIdleTimer();
        renderQueue = renderQueue.then(async () => {
          activeRenders++;
          resetIdleTimer();
          try {
            const result = await executeRenderJob(parseArgs(body.argv), daemonCtx);
            sendJson(res, 200, { ok: true, result });
          } catch (err) {
            sendJson(res, 500, { ok: false, error: err?.message || String(err) });
          } finally {
            activeRenders--;
            resetIdleTimer();
          }
        });
      });
      return;
    }
    sendJson(res, 404, { ok: false, error: 'Not found' });
  });

  if (useTcp) {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const addr = server.address();
    writeFileAtomic(infoPath, Buffer.from(JSON.stringify({
      port: addr.port,
      token: daemonToken,
      pid: process.pid,
      engine_version: ENGINE_VERSION,
      engine_seq: ENGINE_SEQ,
    }), 'utf8'), 0o600);
  } else {
    fs.mkdirSync(path.dirname(sockPath), { recursive: true, mode: 0o700 });
    try { if (fs.existsSync(sockPath)) fs.unlinkSync(sockPath); } catch {}
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(sockPath, resolve);
    });
    try { fs.chmodSync(sockPath, 0o600); } catch {}
    writeFileAtomic(infoPath, Buffer.from(JSON.stringify({
      socketPath: sockPath,
      token: daemonToken,
      pid: process.pid,
      engine_version: ENGINE_VERSION,
      engine_seq: ENGINE_SEQ,
    }), 'utf8'), 0o600);
  }

  process.on('SIGINT', shutdownGracefully);
  process.on('SIGTERM', shutdownGracefully);
  resetIdleTimer();
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.selfTest) {
    runSelfTest();
    return;
  }
  if (args.daemonServe) {
    await runDaemonServer(args);
    return;
  }
  const result = await executeRenderJob(args, null);
  console.log(JSON.stringify(result));
}

if (isMainThread) {
  main().catch((err) => {
    console.error(JSON.stringify({ ok: false, error: err?.message || String(err), stack: err?.stack }));
    process.exit(1);
  });
} else {
  workerMain().catch((err) => {
    parentPort?.postMessage({ type: 'error', error: err?.stack || err?.message || String(err) });
    process.exit(1);
  });
}

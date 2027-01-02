#!/usr/bin/env node
/**
 * 字幕云引擎 (`subtitle-cloud-engine` v8.2.13) — Unified Pure Thin Client CLI
 *
 * Subcommands:
 *   init     Bootstrap runtime, sync live production skills + USAGE_GUIDE.md, warm render daemon
 *   setup    Verify/install Node @napi-rs/canvas & FFmpeg/FFprobe dependencies
 *   skills   Sync, list, or read live website production SKILL.md docs
 *   search   Search remote catalog items across categories, themes, holiday, keywords
 *   info     Inspect style summary, required fonts & media URLs for an item/preset
 *   preset   Mint a reusable 6-char short preset code (C-XXXX / K-XXXX)
 *   render   Lossless subtitle/overlay/element render (Warm Daemon IPC or direct spawn)
 *   fetch    Download transparent VP9 Alpha .webm asset (E-* / KE-*)
 *   daemon   Manage Warm Render Daemon (start | stop | status)
 *   update   Verify & apply Ed25519 signed kernel updates + sync live skills
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CLIENT_ENGINE_VERSION } from '../lib/public-key.mjs';
import {
  DEFAULT_VN_BASE_URL,
  DEFAULT_KM_BASE_URL,
  SKILL_ID_RE,
  assertSafeBaseUrl,
  assertSafeDownloadUrl,
  callDaemonRender,
  ensureWarmDaemon,
  fetchBufferFresh,
  fetchJsonFresh,
  getCacheRoot,
  getDaemonHealth,
  getLegacyCacheRoot,
  getSkillsCacheDir,
  maybeAutoSyncSkills,
  maybeAutoUpdateKernel,
  postJsonFresh,
  readClientConfig,
  resolveActiveKernel,
  resolveClientPaths,
  saveDefaultServerIfRemote,
  shutdownDaemon,
  syncSkillsFromWebsite,
  writeFileAtomic,
} from '../lib/updater.mjs';

const NAPI_CANVAS_PIN = '@napi-rs/canvas@1.1.1';

const CAT_ALIASES = {
  '组合': '字幕组合',
  '组合字幕': '字幕组合',
  '动态字幕': '字幕',
  '滚动字幕': '覆层',
  '动画元素': '动画小元素',
  '3d 模型': '动画小元素',
  '3D 模型': '动画小元素',
  '3d模型': '动画小元素',
  '3D模型': '动画小元素',
  '模型': '动画小元素',
  '插画': '动画小元素',
  '粒子特效': '粒子特效',
  '全屏粒子': '粒子特效',
  '动态边框': '动态边框',
  '边框': '动态边框',
  '粒子边框': '动态边框',
  '粒子框': '动态边框',
};

const BOOLEAN_FLAGS = new Set([
  '--list-only',
  '--holiday',
  '--force',
  '--no-daemon',
  '--no-auto-update',
  '--help',
  '-h',
  '--version',
  '-v',
]);

const FLAG_ALIAS_TO_KEY = {
  '--base-url': 'baseUrl',
  '--server': 'baseUrl',
  '--token': 'token',
  '--locale': 'locale',
  '--read': 'read',
  '--skills-dir': 'skillsDir',
  '--cat': 'cat',
  '--category': 'cat',
  '--theme': 'theme',
  '--q': 'q',
  '--sort': 'sort',
  '--limit': 'limit',
  '--offset': 'offset',
  '--code': 'code',
  '--base-id': 'baseId',
  '--out': 'out',
  '--video': 'video',
  '--srt': 'srt',
  '--elements': 'elements',
  '--workers': 'workers',
  '--probe-frame': 'probeFrame',
  '--probe-out': 'probeOut',
  '--idle-ms': 'idleMs',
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
  '--override-json': 'override_json',
};

const OVERRIDE_KEYS = [
  'scale', 'dx', 'dy', 'pos_x', 'pos_y', 'align', 'wrap_w', 'wrap_lines', 'max_words',
  'tc', 'hc', 'stroke_on', 'sw', 'sc', 'box', 'bc', 'bo', 'br', 'bold', 'italic',
  'ov_w', 'ov_h', 'lh', 'ls', 'font', 'anim', 'text',
];

const OVERRIDE_KEY_TO_FLAG = {
  scale: '--scale',
  dx: '--dx',
  dy: '--dy',
  pos_x: '--pos-x',
  pos_y: '--pos-y',
  align: '--align',
  wrap_w: '--wrap-w',
  wrap_lines: '--wrap-lines',
  max_words: '--max-words',
  tc: '--tc',
  hc: '--hc',
  stroke_on: '--stroke-on',
  sw: '--sw',
  sc: '--sc',
  box: '--box',
  bc: '--bc',
  bo: '--bo',
  br: '--br',
  bold: '--bold',
  italic: '--italic',
  ov_w: '--ov-w',
  ov_h: '--ov-h',
  lh: '--lh',
  ls: '--ls',
  font: '--font',
  anim: '--anim',
  text: '--text',
  override_json: '--override-json',
};

function parseCliArgs(argv) {
  const opts = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (BOOLEAN_FLAGS.has(token)) {
      if (token === '--list-only') opts.listOnly = true;
      else if (token === '--holiday') opts.holiday = true;
      else if (token === '--force') opts.force = true;
      else if (token === '--no-daemon') opts.noDaemon = true;
      else if (token === '--no-auto-update') opts.noAutoUpdate = true;
      else if (token === '--help' || token === '-h') opts.help = true;
      else if (token === '--version' || token === '-v') opts.version = true;
      continue;
    }

    const eqIdx = token.indexOf('=');
    if (token.startsWith('--') && eqIdx > 2) {
      const flagName = token.slice(0, eqIdx);
      const val = token.slice(eqIdx + 1);
      if (BOOLEAN_FLAGS.has(flagName)) {
        const boolVal = val !== '0' && val !== 'false';
        if (flagName === '--list-only') opts.listOnly = boolVal;
        else if (flagName === '--holiday') opts.holiday = boolVal;
        else if (flagName === '--force') opts.force = boolVal;
        else if (flagName === '--no-daemon') opts.noDaemon = boolVal;
        else if (flagName === '--no-auto-update') opts.noAutoUpdate = boolVal;
        continue;
      }
      const key = FLAG_ALIAS_TO_KEY[flagName];
      if (!key) throw new Error(`Unknown option: ${flagName}`);
      opts[key] = val;
      continue;
    }

    if (token.startsWith('--')) {
      const key = FLAG_ALIAS_TO_KEY[token];
      if (!key) throw new Error(`Unknown option: ${token}`);
      if (i + 1 >= argv.length) throw new Error(`Option ${token} requires a value`);
      opts[key] = argv[++i];
      continue;
    }

    positionals.push(token);
  }
  return { cmd: positionals[0] || '', args: positionals.slice(1), opts };
}

function resolveDefaultServer(opts, forcedDefaultBaseUrl = '') {
  if (opts.baseUrl) return assertSafeBaseUrl(opts.baseUrl);
  if (forcedDefaultBaseUrl) return assertSafeBaseUrl(forcedDefaultBaseUrl);
  const envUrl = String(process.env.SUB_CLOUD_SERVER || process.env.VN_SUB_BASE_URL || '').trim();
  if (envUrl) return assertSafeBaseUrl(envUrl);
  const saved = readClientConfig();
  if (saved?.default_server) {
    try { return assertSafeBaseUrl(saved.default_server); } catch {}
  }
  return assertSafeBaseUrl(DEFAULT_VN_BASE_URL);
}

function detectIsKm(baseUrl, code = '', opts = {}) {
  if (String(opts.locale || '').trim().toLowerCase() === 'km') return true;
  if (String(process.env.VN_SUB_LOCALE || '').trim().toLowerCase() === 'km') return true;
  if (/(?:km-subtitle|^https?:\/\/km\.)/i.test(String(baseUrl || ''))) return true;
  const upper = String(code || '').trim().toUpperCase();
  return /^(?:K-|KS-|KO-|KE-|KT-)/.test(upper);
}

function findBinary(names) {
  const pathEnv = String(process.env.PATH || '');
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  const exts = process.platform === 'win32'
    ? String(process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM').split(';').filter(Boolean)
    : [''];

  for (const dir of dirs) {
    for (const name of names) {
      if (process.platform === 'win32' && /\.[A-Za-z0-9]+$/.test(name)) {
        const cand = path.join(dir, name);
        try {
          if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
        } catch {}
      }
      for (const ext of exts) {
        const cand = path.join(dir, process.platform === 'win32' ? `${name}${ext}` : name);
        try {
          if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
        } catch {}
      }
    }
  }
  return null;
}

function findExistingNapiCanvas() {
  const clientPaths = resolveClientPaths();
  const cacheRoot = getCacheRoot();
  const legacyRoot = getLegacyCacheRoot();
  const candidates = [
    path.join(clientPaths.clientRoot, 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(clientPaths.packageRoot, 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(process.cwd(), 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(cacheRoot, 'node_runtime', 'node_modules', '@napi-rs', 'canvas', 'package.json'),
    path.join(legacyRoot, 'node_runtime', 'node_modules', '@napi-rs', 'canvas', 'package.json'),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand)) return path.dirname(cand);
  }
  return null;
}

function ensureRuntimeEnvironment({ forceInstall = false } = {}) {
  const nodeMajor = parseInt(String(process.versions.node || '0').split('.')[0], 10);
  if (!Number.isFinite(nodeMajor) || nodeMajor < 18) {
    throw new Error(`Node.js >= 18 is required (current: ${process.version})`);
  }

  const ffmpegBin = findBinary(['ffmpeg']);
  const ffprobeBin = findBinary(['ffprobe']);
  if (!ffmpegBin || !ffprobeBin) {
    throw new Error('Error: `ffmpeg` and `ffprobe` are required in PATH.');
  }

  const clientPaths = resolveClientPaths();
  const cacheRoot = getCacheRoot();
  let canvasDir = forceInstall ? null : findExistingNapiCanvas();

  if (!canvasDir) {
    const npmBin = findBinary(process.platform === 'win32' ? ['npm.cmd', 'npm'] : ['npm']);
    if (!npmBin) {
      throw new Error(`Error: \`npm\` is required to install ${NAPI_CANVAS_PIN}.`);
    }

    const clientPkg = path.join(clientPaths.clientRoot, 'package.json');
    let useClientRoot = false;
    if (fs.existsSync(clientPkg)) {
      try {
        const meta = JSON.parse(fs.readFileSync(clientPkg, 'utf8'));
        useClientRoot = Boolean(meta?.dependencies?.['@napi-rs/canvas']);
      } catch {}
    }

    let cmdArgs;
    let spawnCwd;
    if (useClientRoot) {
      spawnCwd = clientPaths.clientRoot;
      cmdArgs = ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'];
    } else {
      const runtimeDir = path.join(cacheRoot, 'node_runtime');
      fs.mkdirSync(runtimeDir, { recursive: true });
      const pkgPath = path.join(runtimeDir, 'package.json');
      if (!fs.existsSync(pkgPath)) {
        fs.writeFileSync(pkgPath, '{"private":true}\n', 'utf8');
      }
      spawnCwd = runtimeDir;
      cmdArgs = ['install', '--prefix', runtimeDir, NAPI_CANVAS_PIN, '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'];
    }

    const res = spawnSync(npmBin, cmdArgs, {
      cwd: spawnCwd,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    if (res.status !== 0) {
      throw new Error(`Failed to install ${NAPI_CANVAS_PIN} (exit ${res.status}):\n${res.stderr || ''}\n${res.stdout || ''}`);
    }
    canvasDir = findExistingNapiCanvas();
  }

  if (!canvasDir) {
    throw new Error('Error: @napi-rs/canvas installation completed but package could not be located.');
  }

  try {
    const req = createRequire(path.join(canvasDir, 'package.json'));
    const napi = req('@napi-rs/canvas');
    const c = napi.createCanvas(2, 2);
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(255,0,0,0.5)';
    ctx.fillRect(0, 0, 1, 1);
    if (typeof c.data !== 'function') {
      throw new Error('canvas.data() method unavailable');
    }
  } catch (err) {
    throw new Error(`@napi-rs/canvas verification failed: ${err?.message || err}`);
  }

  return {
    node_version: process.version,
    ffmpeg: ffmpegBin,
    ffprobe: ffprobeBin,
    canvas_dir: canvasDir,
  };
}

function collectOverridesFromOpts(opts) {
  const overrides = {};
  const rawJsonArg = String(opts.override_json || '').trim();
  if (rawJsonArg) {
    let txt = rawJsonArg;
    if (fs.existsSync(txt) && fs.statSync(txt).isFile()) {
      txt = fs.readFileSync(txt, 'utf8');
    }
    try {
      const parsed = JSON.parse(txt);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed)) {
          if (v !== null && v !== undefined && v !== '') {
            overrides[k] = v;
          }
        }
      }
    } catch (err) {
      throw new Error(`Invalid --override-json: ${err?.message || err}`);
    }
  }
  for (const k of OVERRIDE_KEYS) {
    const val = opts[k];
    if (val !== undefined && val !== null && String(val) !== '') {
      overrides[k] = val;
    }
  }
  return overrides;
}

function summarizeStyle(item) {
  const style = item?.style && typeof item.style === 'object' ? item.style : {};
  const raw = style.raw_style_params && typeof style.raw_style_params === 'object' ? style.raw_style_params : {};
  const typo = style.typography && typeof style.typography === 'object' ? style.typography : {};
  const colors = style.colors && typeof style.colors === 'object' ? style.colors : {};
  const layout = style.layout && typeof style.layout === 'object' ? style.layout : {};
  const effects = style.effects && typeof style.effects === 'object' ? style.effects : {};
  const layers = Array.isArray(style.layers) ? style.layers : [];

  const summary = {
    schema: style.schema || '',
    engine: style.engine || 'vk-kernel',
    language: style.language || '',
    font_family: raw.font_family || typo.font_family || item?.font_family || '',
    fontsize: raw.fontsize ?? typo.fontsize_1080p,
    pos_x: raw.pos_x !== undefined ? raw.pos_x : layout.pos_x_norm,
    pos_y: raw.pos_y !== undefined ? raw.pos_y : layout.pos_y_norm,
    color_text: raw.color_text || colors.text,
    color_highlight: raw.color_highlight || colors.highlight,
    color_outline: raw.color_outline || colors.outline,
    use_box: 'use_box' in raw ? raw.use_box : Boolean(colors.box_bg),
    anim: raw.anim_in_type || effects.animation || style.selection || '',
  };
  if (layers.length > 0) {
    summary.layers_count = layers.length;
    summary.layer_types = layers.filter((l) => l && typeof l === 'object').map((l) => String(l.type || ''));
  }
  const clean = {};
  for (const [k, v] of Object.entries(summary)) {
    if (v !== undefined && v !== null && v !== '') clean[k] = v;
  }
  return clean;
}

function compactSearchItem(it) {
  return {
    id: it.id || '',
    title: it.title || '',
    category: it.category || '',
    kind: it.kind || '',
    font_family: it.font_family || '',
    stage_bg: it.stage_bg || 'photo',
    downloads_total: Number(it.downloads_total || 0),
    is_new_today: Boolean(it.is_new_today),
  };
}

async function applyPostResponseUpdates(outObj, baseUrl, respObj, opts, isKm = false) {
  const remoteSeq = Number(respObj?.engine_seq);
  if (!opts.noAutoUpdate && Number.isFinite(remoteSeq) && remoteSeq > resolveActiveKernel().engine_seq) {
    try {
      const upd = await maybeAutoUpdateKernel(baseUrl, remoteSeq, opts);
      if (upd?.updated) {
        outObj.kernel_updated = {
          from_version: upd.from_version,
          to_version: upd.active.engine_version,
          engine_seq: upd.active.engine_seq,
        };
      }
    } catch (err) {
      outObj.kernel_update_rejected = err?.message || String(err);
    }
  }
  if (respObj?.skills_version) {
    await maybeAutoSyncSkills(outObj, baseUrl, respObj.skills_version, { ...opts, isKm });
  }
  return outObj;
}

function spawnRendererDirect(renderScript, renderFlags) {
  const canvasDir = findExistingNapiCanvas();
  const env = { ...process.env };
  const cacheRoot = getCacheRoot();
  if (!env.SUB_CLOUD_CACHE_DIR) env.SUB_CLOUD_CACHE_DIR = cacheRoot;
  if (!env.VN_SUB_CACHE_DIR) env.VN_SUB_CACHE_DIR = cacheRoot;
  if (canvasDir) {
    const nmDir = path.resolve(canvasDir, '..', '..');
    env.NODE_PATH = env.NODE_PATH ? `${nmDir}${path.delimiter}${env.NODE_PATH}` : nmDir;
  }

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [renderScript, ...renderFlags], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => { stdout += c.toString('utf8'); });
    child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`vn_sub_render.mjs failed (exit ${code}):\n${stderr}\n${stdout}`));
        return;
      }
      const lines = stdout.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const last = lines[lines.length - 1] || '';
      if (!last) {
        resolve({ ok: true });
        return;
      }
      try {
        resolve(JSON.parse(last));
      } catch {
        resolve({ ok: true, raw: last });
      }
    });
  });
}

// ── Command Handlers ──────────────────────────────────────────────────────────

async function cmdInit(baseUrl, opts) {
  const envCheck = ensureRuntimeEnvironment({ forceInstall: Boolean(opts.force) });
  saveDefaultServerIfRemote(baseUrl);

  const clientPaths = resolveClientPaths();
  let activeKernel = resolveActiveKernel();
  let kernelUpdated = null;
  let kernelUpdateRejected = '';

  const skillsSync = await syncSkillsFromWebsite(baseUrl, {
    ...opts,
    mirrorToClientRoot: true,
    fetchUsageGuide: true,
    requireUsageGuide: false,
  });

  if (!opts.noAutoUpdate && Number.isFinite(Number(skillsSync.engine_seq)) && Number(skillsSync.engine_seq) > activeKernel.engine_seq) {
    try {
      const upd = await maybeAutoUpdateKernel(baseUrl, skillsSync.engine_seq, opts);
      if (upd?.updated) {
        kernelUpdated = {
          from_version: upd.from_version,
          to_version: upd.active.engine_version,
          engine_seq: upd.active.engine_seq,
        };
        activeKernel = upd.active;
      }
    } catch (err) {
      kernelUpdateRejected = err?.message || String(err);
    }
  }

  let daemonStatus = 'disabled';
  if (!opts.noDaemon) {
    const dRes = await ensureWarmDaemon(activeKernel, { idleMs: opts.idleMs });
    daemonStatus = dRes.warm ? 'warm' : 'cold_fallback';
  }

  const out = {
    ok: true,
    client_name: 'subtitle-cloud-engine',
    engine_version: activeKernel.engine_version,
    engine_seq: activeKernel.engine_seq,
    skills_version: skillsSync.skills_version,
    server: baseUrl,
    daemon: daemonStatus,
    usage_guide_path: skillsSync.usage_guide_path || path.join(clientPaths.clientRoot, 'USAGE_GUIDE.md'),
    skills_dir: skillsSync.skills_dir,
    skills: skillsSync.skills,
    runtime: envCheck,
    capabilities: [
      'search',
      'info',
      'preset',
      'render',
      'render --probe-frame',
      'render --elements',
      'fetch',
      'skills',
      'daemon',
      'update',
      'ed25519_auto_update',
      'tuf_rollback_protection',
      'auto_rotate_portrait',
      'hdr_tonemap',
      'odd_dimension_pad',
      'emoji_fallback',
      'canary_pixel_gate',
    ],
    ...(kernelUpdated ? { kernel_updated: kernelUpdated } : {}),
    ...(kernelUpdateRejected ? { kernel_update_rejected: kernelUpdateRejected } : {}),
  };
  process.stdout.write(JSON.stringify(out) + '\n');
}

async function cmdSetup(opts) {
  const envCheck = ensureRuntimeEnvironment({ forceInstall: Boolean(opts.force) });
  process.stdout.write(JSON.stringify({
    ok: true,
    node_version: envCheck.node_version,
    ffmpeg: envCheck.ffmpeg,
    ffprobe: envCheck.ffprobe,
    canvas_dir: envCheck.canvas_dir,
    ready: true,
  }) + '\n');
}

async function cmdSkills(baseUrl, opts) {
  const readId = String(opts.read || '').trim();
  const explicitSkillsDir = opts.skillsDir ? path.resolve(String(opts.skillsDir)) : '';
  const clientPaths = resolveClientPaths();
  const clientSkillsDir = path.join(clientPaths.clientRoot, 'skills');
  const cacheSkillsDir = getSkillsCacheDir(baseUrl);

  if (readId) {
    if (!SKILL_ID_RE.test(readId)) {
      throw new Error(`Invalid skill id: ${readId}`);
    }
    const targetDir = explicitSkillsDir || (
      (clientPaths.isPackagedClient && fs.existsSync(path.join(clientSkillsDir, readId, 'SKILL.md')))
        ? clientSkillsDir
        : (clientPaths.isPackagedClient ? clientSkillsDir : cacheSkillsDir)
    );
    const targetFile = path.resolve(targetDir, readId, 'SKILL.md');
    if (!targetFile.startsWith(path.resolve(targetDir) + path.sep)) {
      throw new Error(`Unsafe skill path traversal: ${readId}`);
    }
    if (!opts.listOnly) {
      try {
        await syncSkillsFromWebsite(baseUrl, { ...opts, targetSkillId: readId, listOnly: false });
      } catch (err) {
        if (!fs.existsSync(targetFile)) throw err;
      }
    }
    const fallbackFile = fs.existsSync(targetFile)
      ? targetFile
      : path.resolve(cacheSkillsDir, readId, 'SKILL.md');
    if (!fs.existsSync(fallbackFile)) {
      throw new Error(`Skill '${readId}' not found in ${targetDir} or remote catalog.`);
    }
    process.stdout.write(fs.readFileSync(fallbackFile, 'utf8'));
    return;
  }

  const summary = await syncSkillsFromWebsite(baseUrl, {
    ...opts,
    listOnly: Boolean(opts.listOnly),
  });
  await applyPostResponseUpdates(summary, baseUrl, { engine_seq: summary.engine_seq }, opts, detectIsKm(baseUrl, '', opts));
  process.stdout.write(JSON.stringify(summary) + '\n');
}

async function cmdSearch(baseUrl, opts) {
  const rawCat = String(opts.cat || '').trim();
  const catNorm = CAT_ALIASES[rawCat] || CAT_ALIASES[rawCat.toLowerCase()] || rawCat;
  const theme = String(opts.theme || '').trim();
  const holiday = Boolean(opts.holiday);
  const q = String(opts.q || '').trim();
  let sortMode = String(opts.sort || 'default').trim().toLowerCase();
  if (!['default', 'hot', 'latest', 'random'].includes(sortMode)) sortMode = 'default';
  const limitNum = parseInt(String(opts.limit ?? '15'), 10);
  const limit = Number.isFinite(limitNum) ? Math.max(1, Math.min(200, limitNum)) : 15;
  const offsetNum = parseInt(String(opts.offset ?? '0'), 10);
  const offset = Number.isFinite(offsetNum) ? Math.max(0, offsetNum) : 0;
  const isKm = detectIsKm(baseUrl, q, opts);

  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (catNorm && catNorm.toLowerCase() !== 'all') params.set('category', catNorm);
  if (theme) params.set('theme', theme);
  if (holiday) params.set('collection', 'advent');
  if (q) params.set('q', q);
  if (sortMode !== 'default') params.set('sort', sortMode);

  const resp = await fetchJsonFresh(`${baseUrl}/api/v1/items?${params.toString()}`, {
    ...opts,
    timeoutMs: 6000,
    cacheBust: true,
  });

  const itemsOut = Array.isArray(resp.items)
    ? resp.items.filter((it) => it && typeof it === 'object').map(compactSearchItem)
    : [];

  const out = {
    ok: true,
    source: 'worker',
    total: Number(resp.total ?? itemsOut.length),
    count: itemsOut.length,
    offset: Number(resp.offset ?? offset),
    limit: Number(resp.limit ?? limit),
    items: itemsOut,
  };
  if (resp.related_queries?.length) out.related_queries = resp.related_queries;

  await applyPostResponseUpdates(out, baseUrl, resp, opts, isKm);
  process.stdout.write(JSON.stringify(out) + '\n');
}

async function cmdInfo(baseUrl, opts) {
  if (!opts.code) throw new Error('--code is required for `info`');
  const code = String(opts.code).trim().toUpperCase();
  const isKm = detectIsKm(baseUrl, code, opts);

  const envelope = await fetchJsonFresh(`${baseUrl}/api/v1/items/${encodeURIComponent(code)}`, {
    ...opts,
    timeoutMs: 6000,
    cacheBust: true,
  });
  const item = envelope?.item && typeof envelope.item === 'object' ? envelope.item : envelope;
  const assets = item?.assets && typeof item.assets === 'object' ? item.assets : {};
  const reqFonts = Array.isArray(assets.required_fonts) ? assets.required_fonts : [];

  const cleanAssets = {};
  for (const k of ['webm_alpha_url', 'poster_url', 'json_url', 'png_url', 'blend_url', 'renderer_url', 'emoji_fallback_font']) {
    if (assets[k] !== undefined && assets[k] !== null && assets[k] !== '') {
      cleanAssets[k] = assets[k];
    }
  }

  const out = {
    ok: true,
    source: 'worker',
    item: {
      id: item.id || code,
      base_id: item.base_id || item.id || code,
      title: item.title || '',
      category: item.category || '',
      kind: item.kind || '',
      font_family: item.font_family || '',
      stage_bg: item.stage_bg || 'photo',
      usage_mode: item.usage_mode || '',
      alpha_format: item.alpha_format ?? null,
      downloads_total: Number(item.downloads_total || 0),
      is_new_today: Boolean(item.is_new_today),
      adjustments: item.adjustments ?? null,
    },
    style_summary: summarizeStyle(item),
    required_fonts: reqFonts,
    assets: cleanAssets,
    ...(envelope.engine_version ? { engine_version: envelope.engine_version } : {}),
    ...(envelope.engine_seq != null ? { engine_seq: Number(envelope.engine_seq) } : {}),
    ...(envelope.skills_version ? { skills_version: envelope.skills_version } : {}),
  };

  await applyPostResponseUpdates(out, baseUrl, envelope, opts, isKm);
  process.stdout.write(JSON.stringify(out) + '\n');
}

async function cmdPreset(baseUrl, opts) {
  if (!opts.baseId) throw new Error('--base-id is required for `preset`');
  const baseId = String(opts.baseId).trim().toUpperCase();
  const overrides = collectOverridesFromOpts(opts);
  const resp = await postJsonFresh(
    `${baseUrl}/api/v1/presets`,
    { base_id: baseId, overrides },
    { ...opts, timeoutMs: 8000 }
  );
  if (!resp || resp.ok === false || !resp.code) {
    throw new Error(`Failed to create preset for ${baseId}: ${JSON.stringify(resp)}`);
  }

  const out = {
    ok: true,
    code: resp.code,
    base_id: resp.base_id || baseId,
  };
  await applyPostResponseUpdates(out, baseUrl, resp, opts, detectIsKm(baseUrl, baseId, opts));
  process.stdout.write(JSON.stringify(out) + '\n');
}

async function cmdFetch(baseUrl, opts) {
  if (!opts.code && Array.isArray(opts._) && opts._[0]) opts.code = opts._[0];
  if (!opts.code) throw new Error('--code is required for `fetch`');
  const code = String(opts.code).trim().toUpperCase();
  const isKm = detectIsKm(baseUrl, code, opts);

  const envelope = await fetchJsonFresh(`${baseUrl}/api/v1/items/${encodeURIComponent(code)}`, {
    ...opts,
    timeoutMs: 6000,
    cacheBust: true,
  });
  const item = envelope?.item && typeof envelope.item === 'object' ? envelope.item : envelope;
  if (
    item?.usage_mode === 'srt_render_template' ||
    item?.requires_srt ||
    item?.style?.engine === 'maria19' ||
    item?.style?.sub_engine === 'maria19'
  ) {
    throw new Error(
      `[BLOCKED] ${code} is a live Maria19 SRT template (usage_mode=srt_render_template, requires_srt=true). ` +
      `Do NOT fetch the preview .webm (it has baked sample text). Run:\n` +
      `  node bin/sub-cloud.mjs render --code ${code} --video <in.mp4> --srt <sub.srt> --out <out.mp4>`
    );
  }
  let webmUrl = String(item?.assets?.webm_alpha_url || '').trim();
  if (!webmUrl && item?.webm_key) {
    webmUrl = `${baseUrl}/${encodeURI(String(item.webm_key).replace(/^\/+/, ''))}`;
  }
  if (!webmUrl) {
    throw new Error(
      `Item ${code} (kind=${item?.kind}) does not have a direct transparent .webm asset. For subtitles/overlays (S-*/O-*/C-*), use \`sub-cloud render\` instead.`
    );
  }
  if (webmUrl.startsWith('/')) webmUrl = `${baseUrl}${webmUrl}`;
  assertSafeDownloadUrl(webmUrl);

  const outPath = opts.out ? path.resolve(String(opts.out)) : path.resolve(`./${code}.webm`);
  const baseId = String(item.base_id || item.id || code).toUpperCase();

  let downloadedBytes = null;
  for (const candUrl of [webmUrl, `${baseUrl}/r2/webm/${encodeURI(baseId)}.webm`]) {
    try {
      downloadedBytes = await fetchBufferFresh(candUrl, { ...opts, timeoutMs: 20000, cacheBust: true });
      if (downloadedBytes.length > 0) break;
    } catch {}
  }
  if (!downloadedBytes || downloadedBytes.length === 0) {
    throw new Error(`Failed to download transparent .webm for ${code} from ${webmUrl}`);
  }

  writeFileAtomic(outPath, downloadedBytes);

  await postJsonFresh(
    `${baseUrl}/api/v1/items/${encodeURIComponent(baseId)}/track-use`,
    { event: 'fetch_element', client: 'subtitle-cloud-engine' },
    { ...opts, timeoutMs: 2500 }
  ).catch(() => {});

  const out = {
    ok: true,
    code: item.id || code,
    title: item.title || '',
    kind: item.kind || 'element',
    usage_mode: 'direct_alpha_asset',
    alpha_format: item.alpha_format || 'webm_vp9_yuva420p',
    file: outPath,
    bytes: downloadedBytes.length,
    ffmpeg_decode_hint: `ffmpeg -c:v libvpx-vp9 -stream_loop -1 -i "${outPath}" ...`,
  };
  await applyPostResponseUpdates(out, baseUrl, envelope, opts, isKm);
  process.stdout.write(JSON.stringify(out) + '\n');
}

function buildRenderFlags(baseUrl, opts) {
  const flags = ['--base-url', baseUrl, '--code', String(opts.code).trim(), '--video', path.resolve(String(opts.video))];
  if (opts.out) {
    const outMp4 = path.resolve(String(opts.out));
    fs.mkdirSync(path.dirname(outMp4), { recursive: true });
    flags.push('--out', outMp4);
  }
  if (opts.srt) {
    flags.push('--srt', path.resolve(String(opts.srt)));
  }
  if (opts.probeFrame !== undefined && opts.probeFrame !== '') {
    flags.push('--probe-frame', String(opts.probeFrame));
  }
  if (opts.probeOut) {
    const probePng = path.resolve(String(opts.probeOut));
    fs.mkdirSync(path.dirname(probePng), { recursive: true });
    flags.push('--probe-out', probePng);
  }
  if (opts.elements) flags.push('--elements', String(opts.elements));
  if (opts.workers) flags.push('--workers', String(opts.workers));
  if (opts.locale) flags.push('--locale', String(opts.locale));
  else if (process.env.VN_SUB_LOCALE) flags.push('--locale', String(process.env.VN_SUB_LOCALE));
  if (opts.token) flags.push('--token', String(opts.token));

  for (const [key, cliFlag] of Object.entries(OVERRIDE_KEY_TO_FLAG)) {
    const val = opts[key];
    if (val !== undefined && val !== null && String(val) !== '') {
      if (key === 'override_json') {
        const strVal = String(val).trim();
        if (fs.existsSync(strVal) && fs.statSync(strVal).isFile()) {
          flags.push(cliFlag, path.resolve(strVal));
        } else {
          flags.push(cliFlag, strVal);
        }
      } else {
        flags.push(cliFlag, String(val));
      }
    }
  }
  return flags;
}

async function executeRenderWithKernel(kernel, renderFlags, { noDaemon = false, idleMs = undefined } = {}) {
  if (!noDaemon) {
    const daemonState = await ensureWarmDaemon(kernel, { idleMs });
    if (daemonState.warm) {
      try {
        const resp = await callDaemonRender(renderFlags);
        if (resp?.statusCode >= 200 && resp?.statusCode < 300 && resp?.data?.ok) {
          return resp.data.result || resp.data;
        }
        if (resp?.data && resp.data.ok === false && resp.data.error) {
          const renderErr = new Error(resp.data.error);
          renderErr.isRenderFailure = true;
          throw renderErr;
        }
      } catch (err) {
        if (err?.isRenderFailure) throw err;
        // IPC transport failure: clean fallback to direct spawn
      }
    }
  }
  return await spawnRendererDirect(kernel.renderScript, renderFlags);
}

const PRE_RENDER_CHECK_INTERVAL_MS = 30000;

function getEngineCheckPath() {
  return path.join(getCacheRoot(), 'engine-check.json');
}

function readEngineCheckState(baseUrl) {
  try {
    const p = getEngineCheckPath();
    if (!fs.existsSync(p)) return { ts: 0, lastRemoteSeq: 0 };
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    const entry = data?.checks?.[baseUrl];
    if (entry && typeof entry === 'object') {
      return {
        ts: Number.isFinite(Number(entry.ts)) ? Number(entry.ts) : 0,
        lastRemoteSeq: Number.isFinite(Number(entry.lastRemoteSeq)) ? Number(entry.lastRemoteSeq) : 0,
      };
    }
    const ts = Number(entry || 0);
    return { ts: Number.isFinite(ts) ? ts : 0, lastRemoteSeq: 0 };
  } catch {
    return { ts: 0, lastRemoteSeq: 0 };
  }
}

function recordEngineCheckTimestamp(baseUrl, ts = Date.now(), lastRemoteSeq = 0) {
  try {
    const p = getEngineCheckPath();
    let checks = {};
    if (fs.existsSync(p)) {
      const prev = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (prev?.checks && typeof prev.checks === 'object' && !Array.isArray(prev.checks)) {
        checks = { ...prev.checks };
      }
    }
    const prevEntry = checks[baseUrl];
    const prevSeq = (prevEntry && typeof prevEntry === 'object') ? Number(prevEntry.lastRemoteSeq || 0) : 0;
    checks[baseUrl] = { ts, lastRemoteSeq: Math.max(prevSeq, Number(lastRemoteSeq || 0)) };
    writeFileAtomic(p, JSON.stringify({ checks }, null, 2) + '\n', 0o600);
  } catch {}
}

async function preRenderHotUpgrade(baseUrl, initialKernel, opts) {
  let activeKernel = initialKernel;
  if (opts.noAutoUpdate || process.env.VN_SUB_NO_AUTO_UPDATE === '1') {
    return { activeKernel, kernelUpdated: null, kernelUpdateRejected: '' };
  }

  const checkState = readEngineCheckState(baseUrl);
  const bypassThrottle = checkState.lastRemoteSeq > activeKernel.engine_seq;
  if (!bypassThrottle && checkState.ts > 0 && (Date.now() - checkState.ts) < PRE_RENDER_CHECK_INTERVAL_MS) {
    return { activeKernel, kernelUpdated: null, kernelUpdateRejected: '' };
  }

  let latest;
  try {
    latest = await fetchJsonFresh(`${baseUrl}/api/v1/engine/latest?preview=1`, {
      ...opts,
      timeoutMs: Number(opts.preCheckTimeoutMs || 2500),
      cacheBust: true,
    });
  } catch {
    recordEngineCheckTimestamp(baseUrl);
    return { activeKernel, kernelUpdated: null, kernelUpdateRejected: '' };
  }

  const remoteSeq = Number(latest?.engine_seq);
  if (!Number.isFinite(remoteSeq) || remoteSeq <= activeKernel.engine_seq) {
    recordEngineCheckTimestamp(baseUrl, Date.now(), Number.isFinite(remoteSeq) ? remoteSeq : 0);
    return { activeKernel, kernelUpdated: null, kernelUpdateRejected: '' };
  }
  recordEngineCheckTimestamp(baseUrl, Date.now(), remoteSeq);

  try {
    const upd = await maybeAutoUpdateKernel(baseUrl, remoteSeq, opts);
    if (upd?.updated && upd.active) {
      const fromVersion = upd.from_version || activeKernel.engine_version;
      activeKernel = upd.active;
      await shutdownDaemon();
      if (!opts.noDaemon) {
        await ensureWarmDaemon(activeKernel, { idleMs: opts.idleMs });
      }
      recordEngineCheckTimestamp(baseUrl);
      return {
        activeKernel,
        kernelUpdated: {
          from_version: fromVersion,
          to_version: activeKernel.engine_version,
          engine_seq: activeKernel.engine_seq,
        },
        kernelUpdateRejected: '',
      };
    }
    recordEngineCheckTimestamp(baseUrl);
    return { activeKernel, kernelUpdated: null, kernelUpdateRejected: '' };
  } catch (err) {
    return {
      activeKernel,
      kernelUpdated: null,
      kernelUpdateRejected: err?.message || String(err),
    };
  }
}

async function cmdRender(baseUrl, opts) {
  if (!opts.code) throw new Error('--code is required for `render`');
  const codeUpper = String(opts.code).trim().toUpperCase();
  if (/^(?:E-|KE-)/.test(codeUpper)) {
    let isMaria19Template = false;
    try {
      const envItem = await fetchJsonFresh(`${baseUrl}/api/v1/items/${encodeURIComponent(codeUpper)}`, {
        ...opts,
        timeoutMs: 6000,
        cacheBust: true,
      });
      const it = envItem?.item && typeof envItem.item === 'object' ? envItem.item : envItem;
      isMaria19Template = Boolean(
        it?.usage_mode === 'srt_render_template' ||
        it?.requires_srt ||
        it?.style?.engine === 'maria19' ||
        it?.style?.sub_engine === 'maria19'
      );
    } catch {}
    if (!isMaria19Template) {
      throw new Error(
        `${codeUpper} 是纯透明通道动画小元素（无预设微调设置），请改用 \`fetch\` 直接下载 .webm 透明素材，或通过 \`--elements ${codeUpper}\` 挂载到字幕渲染：\n` +
        `  node bin/sub-cloud.mjs fetch --code ${codeUpper} --out ./${codeUpper}.webm`
      );
    }
  }
  if (!opts.video) throw new Error('--video is required for `render`');
  const isProbe = opts.probeFrame !== undefined && String(opts.probeFrame) !== '';
  if (!opts.out && !isProbe) {
    throw new Error('Error: --out is required unless --probe-frame is specified.');
  }

  const initialKernel = resolveActiveKernel();
  const preUpdate = await preRenderHotUpgrade(baseUrl, initialKernel, opts);
  let activeKernel = preUpdate.activeKernel;
  const renderFlags = buildRenderFlags(baseUrl, opts);
  let outObj = await executeRenderWithKernel(activeKernel, renderFlags, {
    noDaemon: Boolean(opts.noDaemon),
    idleMs: opts.idleMs,
  });

  if (outObj && typeof outObj === 'object') {
    if (preUpdate.kernelUpdated) {
      outObj.kernel_updated = preUpdate.kernelUpdated;
    } else if (preUpdate.kernelUpdateRejected) {
      outObj.kernel_update_rejected = preUpdate.kernelUpdateRejected;
    } else {
      const remoteSeq = Number(outObj.remote_engine_seq || outObj.server_engine_seq || outObj.engine_seq || 0);
      if (!opts.noAutoUpdate && Number.isFinite(remoteSeq) && remoteSeq > activeKernel.engine_seq) {
        try {
          const upd = await maybeAutoUpdateKernel(baseUrl, remoteSeq, opts);
          if (upd?.updated) {
            const prevVer = activeKernel.engine_version;
            activeKernel = upd.active;
            recordEngineCheckTimestamp(baseUrl);
            const reRendered = await executeRenderWithKernel(activeKernel, renderFlags, {
              noDaemon: Boolean(opts.noDaemon),
              idleMs: opts.idleMs,
            });
            if (reRendered && typeof reRendered === 'object') {
              outObj = reRendered;
            }
            outObj.kernel_updated = {
              from_version: prevVer,
              to_version: activeKernel.engine_version,
              engine_seq: activeKernel.engine_seq,
            };
          }
        } catch (err) {
          outObj.kernel_update_rejected = err?.message || String(err);
        }
      }
    }

    if (!outObj.engine_version) outObj.engine_version = activeKernel.engine_version;
    const postRemoteSeq = Number(outObj.remote_engine_seq || outObj.server_engine_seq || outObj.engine_seq || 0);
    if (Number.isFinite(postRemoteSeq) && postRemoteSeq > activeKernel.engine_seq) {
      recordEngineCheckTimestamp(baseUrl, Date.now(), postRemoteSeq);
      outObj.engine_outdated_warning = `Local kernel ${activeKernel.engine_version} (${activeKernel.engine_seq}) is behind server seq ${postRemoteSeq}. Run 'node bin/sub-cloud.mjs update' or check network.`;
    }
    if (outObj.skills_version) {
      await maybeAutoSyncSkills(outObj, baseUrl, outObj.skills_version, {
        ...opts,
        isKm: detectIsKm(baseUrl, codeUpper, opts),
      });
    }
  }

  process.stdout.write(JSON.stringify(outObj) + '\n');
}

async function cmdDaemon(args, opts) {
  const action = String(args[0] || 'status').trim().toLowerCase();
  if (action === 'start') {
    const activeKernel = resolveActiveKernel();
    const res = await ensureWarmDaemon(activeKernel, { idleMs: opts.idleMs });
    if (!res.warm) {
      throw new Error(`Failed to start Warm Render Daemon: ${res.error || 'unknown error'}`);
    }
    process.stdout.write(JSON.stringify({
      ok: true,
      action: 'start',
      status: 'warm',
      spawned: res.spawned,
      ...res.health,
    }) + '\n');
    return;
  }
  if (action === 'stop') {
    const res = await shutdownDaemon();
    process.stdout.write(JSON.stringify({ ok: true, action: 'stop', ...res }) + '\n');
    return;
  }
  if (action === 'status') {
    const health = await getDaemonHealth();
    process.stdout.write(JSON.stringify({
      ok: true,
      action: 'status',
      running: Boolean(health),
      ...(health || { status: 'stopped' }),
    }) + '\n');
    return;
  }
  throw new Error(`Unknown daemon action '${action}'. Use: start | stop | status`);
}

async function cmdUpdate(baseUrl, opts) {
  let activeKernel = resolveActiveKernel();
  let kernelUpdate = { updated: false, skipped: true, reason: 'disabled' };

  if (!opts.noAutoUpdate) {
    try {
      kernelUpdate = await maybeAutoUpdateKernel(baseUrl, null, { ...opts, checkAlways: true });
      if (kernelUpdate?.updated && kernelUpdate.active) {
        activeKernel = kernelUpdate.active;
      }
    } catch (err) {
      process.stdout.write(JSON.stringify({
        ok: false,
        rejected: true,
        error: err?.message || String(err),
        active_engine_version: activeKernel.engine_version,
        active_engine_seq: activeKernel.engine_seq,
      }) + '\n');
      process.exit(1);
    }
  }

  const skillsSync = await syncSkillsFromWebsite(baseUrl, {
    ...opts,
    listOnly: false,
    fetchUsageGuide: true,
  });

  const clientPaths = resolveClientPaths();
  const gitBin = findBinary(['git']);
  const isGitRepo = fs.existsSync(path.join(clientPaths.clientRoot, '.git'));
  const gitInfo = { git_repo: isGitRepo, git_updated: false };

  if (isGitRepo && gitBin) {
    const beforeSha = spawnSync(gitBin, ['-C', clientPaths.clientRoot, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
    const pull = spawnSync(gitBin, ['-C', clientPaths.clientRoot, 'pull', '--ff-only'], { encoding: 'utf8' });
    const afterSha = spawnSync(gitBin, ['-C', clientPaths.clientRoot, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
    Object.assign(gitInfo, {
      git_status: pull.status === 0 ? 'ok' : 'error',
      git_updated: Boolean(pull.status === 0 && beforeSha && afterSha && beforeSha !== afterSha),
      before_commit: beforeSha,
      after_commit: afterSha,
      git_output: (pull.stdout || pull.stderr || '').trim(),
    });
  } else {
    gitInfo.git_status = isGitRepo ? 'git_binary_not_found' : 'not_a_git_checkout';
  }

  process.stdout.write(JSON.stringify({
    ok: true,
    client_name: 'subtitle-cloud-engine',
    engine_version: activeKernel.engine_version,
    engine_seq: activeKernel.engine_seq,
    client_root: clientPaths.clientRoot,
    kernel_update: kernelUpdate,
    skills_sync: skillsSync,
    ...gitInfo,
  }) + '\n');
}

function printHelp() {
  process.stdout.write(
`字幕云引擎 (subtitle-cloud-engine v${CLIENT_ENGINE_VERSION})

Usage:
  node bin/sub-cloud.mjs <command> [options]

Commands:
  init      [--server <url>] [--force] [--no-daemon] [--no-auto-update]
  setup     [--force]
  skills    [--list-only] [--read <id>] [--skills-dir <dir>]
  search    [--cat <cat>] [--theme <tag>] [--holiday] [--q <kw>] [--sort default|hot|latest|random] [--limit 15] [--offset 0]
  info      --code <CODE>
  preset    --base-id <ID> [--scale ...] [--pos-y ...] [--tc ...] [...]
  render    --code <CODE> --video <mp4> [--srt <srt>] [--out <mp4>] [--probe-frame <sec> --probe-out <png>] [--elements E-*] [--workers auto|N] [--no-daemon] [--no-auto-update]
  fetch     --code <E-*> [--out <webm>]
  daemon    <start|stop|status>
  update    [--server <url>] [--skills-dir <dir>]

Global Options:
  --server, --base-url <url>   Server origin (default: ${DEFAULT_VN_BASE_URL}, KM: ${DEFAULT_KM_BASE_URL})
  --token <token>              Optional X-Team-Token (or env VN_SUB_TOKEN)
  --no-auto-update             Skip signed kernel auto-update check
  --no-daemon                  Bypass Warm Render Daemon and spawn directly
  -v, --version                Print client engine version
  -h, --help                   Show this help message
`);
}

export async function runCli(argv = process.argv.slice(2), { defaultBaseUrl = '' } = {}) {
  const { cmd, args, opts } = parseCliArgs(argv);

  if (opts.version && !cmd) {
    process.stdout.write(`${CLIENT_ENGINE_VERSION}\n`);
    return;
  }
  if (opts.help || !cmd) {
    printHelp();
    if (!cmd && !opts.help) process.exitCode = 1;
    return;
  }

  const baseUrl = resolveDefaultServer(opts, defaultBaseUrl);

  switch (cmd) {
    case 'init':
      await cmdInit(baseUrl, opts);
      break;
    case 'setup':
      await cmdSetup(opts);
      break;
    case 'skills':
      await cmdSkills(baseUrl, opts);
      break;
    case 'search':
      await cmdSearch(baseUrl, opts);
      break;
    case 'info':
      await cmdInfo(baseUrl, opts);
      break;
    case 'preset':
      await cmdPreset(baseUrl, opts);
      break;
    case 'fetch':
      await cmdFetch(baseUrl, opts);
      break;
    case 'render':
      await cmdRender(baseUrl, opts);
      break;
    case 'daemon':
      await cmdDaemon(args, opts);
      break;
    case 'update':
      await cmdUpdate(baseUrl, opts);
      break;
    default:
      throw new Error(`Unknown command '${cmd}'. Run with --help to see available subcommands.`);
  }
}

const isDirectEntry = (() => {
  try {
    return path.resolve(process.argv[1] || '') === path.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();

if (isDirectEntry) {
  runCli().catch((err) => {
    process.stderr.write(`${err?.message || String(err)}\n`);
    process.exit(1);
  });
}

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ED25519_PUBLIC_KEY_PEM,
  CLIENT_ENGINE_VERSION,
  CLIENT_ENGINE_SEQ,
} from './public-key.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_VN_BASE_URL = 'https://vn.vnsubvault.com';
export const DEFAULT_KM_BASE_URL = 'https://km.vnsubvault.com';
export const SKILL_ID_RE = /^[a-z0-9][a-z0-9_-]{1,63}$/;
const SAFE_VERSION_RE = /^[0-9A-Za-z][0-9A-Za-z._-]{0,31}$/;

export function getPrimaryCacheRoot() {
  const envDir = String(process.env.SUB_CLOUD_CACHE_DIR || process.env.VN_SUB_CACHE_DIR || '').trim();
  return envDir ? path.resolve(envDir) : path.join(os.homedir(), '.cache', 'subtitle-cloud-engine');
}

export function getLegacyCacheRoot() {
  return path.join(os.homedir(), '.cache', 'vn-subtitle-cloud');
}

export function getCacheRoot() {
  return getPrimaryCacheRoot();
}

export function readClientConfig() {
  const cfgPath = path.join(getCacheRoot(), 'config.json');
  try {
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  return {};
}

export function saveDefaultServerIfRemote(baseUrl) {
  try {
    const u = new URL(assertSafeBaseUrl(baseUrl));
    const isLoopback = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname);
    if (isLoopback) return;
    const cfgPath = path.join(getCacheRoot(), 'config.json');
    const prev = readClientConfig();
    writeFileAtomic(cfgPath, JSON.stringify({
      ...prev,
      default_server: u.origin,
      updated_at: new Date().toISOString(),
    }, null, 2) + '\n', 0o600);
  } catch {}
}

export function resolveClientPaths() {
  const oneUp = path.resolve(__dirname, '..');
  const twoUp = path.resolve(__dirname, '..', '..');
  const packagedScripts = path.join(oneUp, 'scripts');
  const devPublic = path.join(twoUp, 'public');

  const hasPackagedScripts = fs.existsSync(path.join(packagedScripts, 'vn_sub_render.mjs'));
  const hasPackagedPkg = fs.existsSync(path.join(oneUp, 'package.json'));
  const isPackagedClient = hasPackagedScripts || hasPackagedPkg;

  let bundledScriptsDir = packagedScripts;
  if (!hasPackagedScripts && fs.existsSync(path.join(devPublic, 'vn_sub_render.mjs'))) {
    bundledScriptsDir = devPublic;
  }

  let clientRoot = oneUp;
  const envClientRoot = String(process.env.VN_SUB_CLIENT_ROOT || '').trim();
  if (envClientRoot) {
    clientRoot = path.resolve(envClientRoot);
  }

  const packageRoot = hasPackagedPkg
    ? oneUp
    : (fs.existsSync(path.join(twoUp, 'package.json')) ? twoUp : oneUp);

  return {
    libDir: __dirname,
    clientRoot,
    packageRoot,
    bundledScriptsDir,
    isPackagedClient,
  };
}

export function assertSafeBaseUrl(rawUrl) {
  let u;
  try {
    u = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  const isLoopback = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isLoopback)) {
    throw new Error(`Unsafe URL protocol (${u.protocol}): HTTPS is required for non-local hosts.`);
  }
  return u.origin;
}

export function assertSafeDownloadUrl(rawUrl) {
  let u;
  try {
    u = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  const isLoopback = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isLoopback)) {
    throw new Error(`Unsafe URL protocol (${u.protocol}): HTTPS is required for non-local hosts.`);
  }
  return u;
}

export function getPublicKeyPem() {
  const override = String(process.env.VN_SUB_TEST_PUBKEY_PEM || '').trim();
  if (override) {
    return override.includes('\\n') ? override.replace(/\\n/g, '\n') : override;
  }
  return ED25519_PUBLIC_KEY_PEM;
}

export function getRequestToken(opts = {}) {
  const tok = String(opts.token || process.env.VN_SUB_TOKEN || '').trim();
  return tok;
}

export function buildHeaders(opts = {}, extra = {}) {
  const headers = {
    'User-Agent': `subtitle-cloud-engine/7.0`,
    ...extra,
  };
  const token = getRequestToken(opts);
  if (token) {
    headers['X-Team-Token'] = token;
  }
  return headers;
}

export async function fetchBufferFresh(url, opts = {}) {
  const timeoutMs = Number(opts.timeoutMs || 15000);
  const maxAttempts = Math.max(1, Number(opts.retries || 3));
  const cacheBust = Boolean(opts.cacheBust);
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let finalUrl = String(url);
    if (cacheBust) {
      const sep = finalUrl.includes('?') ? '&' : '?';
      finalUrl = `${finalUrl}${sep}_t=${Date.now()}`;
    }
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(new Error(`Timeout after ${timeoutMs}ms fetching ${url}`)), timeoutMs);
    try {
      const resp = await fetch(finalUrl, {
        headers: buildHeaders(opts, {
          'Cache-Control': 'no-store, no-cache',
          'Pragma': 'no-cache',
          'Accept-Encoding': 'gzip, br',
        }),
        signal: ac.signal,
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => '');
        throw new Error(`HTTP ${resp.status} from ${url}${txt ? `: ${txt.slice(0, 200)}` : ''}`);
      }
      return Buffer.from(await resp.arrayBuffer());
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

export async function fetchJsonFresh(url, opts = {}) {
  const timeoutMs = Number(opts.timeoutMs || 6000);
  const cacheBust = opts.cacheBust !== false;
  let finalUrl = String(url);
  if (cacheBust) {
    const sep = finalUrl.includes('?') ? '&' : '?';
    finalUrl = `${finalUrl}${sep}_t=${Date.now()}`;
  }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error(`Timeout after ${timeoutMs}ms fetching ${url}`)), timeoutMs);
  try {
    const resp = await fetch(finalUrl, {
      headers: buildHeaders(opts, {
        'Cache-Control': 'no-store, no-cache',
        'Pragma': 'no-cache',
      }),
      signal: ac.signal,
    });
    const text = await resp.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid JSON from ${url} (HTTP ${resp.status}): ${text.slice(0, 200)}`);
    }
    if (!resp.ok || data?.ok === false) {
      throw new Error(`HTTP ${resp.status} from ${url}: ${JSON.stringify(data)}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export async function postJsonFresh(url, body, opts = {}) {
  const timeoutMs = Number(opts.timeoutMs || 8000);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error(`Timeout after ${timeoutMs}ms posting ${url}`)), timeoutMs);
  try {
    const resp = await fetch(String(url), {
      method: 'POST',
      headers: buildHeaders(opts, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      }),
      body: JSON.stringify(body ?? {}),
      signal: ac.signal,
    });
    const text = await resp.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      if (!resp.ok) throw new Error(`HTTP ${resp.status} from ${url}: ${text.slice(0, 200)}`);
      throw new Error(`Invalid JSON from ${url}: ${text.slice(0, 200)}`);
    }
    if (!resp.ok && data?.ok !== false) {
      throw new Error(`HTTP ${resp.status} from ${url}: ${JSON.stringify(data)}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export function writeFileAtomic(destPath, data, mode = undefined) {
  const dir = path.dirname(destPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${destPath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const writeOpts = mode !== undefined ? { mode } : undefined;
  fs.writeFileSync(tmpPath, data, writeOpts);
  try {
    fs.renameSync(tmpPath, destPath);
  } catch {
    fs.writeFileSync(destPath, data, writeOpts);
    try { fs.unlinkSync(tmpPath); } catch {}
  }
  if (mode !== undefined && process.platform !== 'win32') {
    try { fs.chmodSync(destPath, mode); } catch {}
  }
}

export function resolveActiveKernel() {
  const primaryRoot = getCacheRoot();
  const legacyRoot = getLegacyCacheRoot();
  const clientPaths = resolveClientPaths();

  const rootsToCheck = [primaryRoot];
  if (!process.env.SUB_CLOUD_CACHE_DIR && !process.env.VN_SUB_CACHE_DIR && path.resolve(legacyRoot) !== path.resolve(primaryRoot)) {
    rootsToCheck.push(legacyRoot);
  }

  let best = null;
  for (const root of rootsToCheck) {
    const kernelsDir = path.join(root, 'kernels');
    const activeJsonPath = path.join(kernelsDir, 'active.json');
    if (!fs.existsSync(activeJsonPath)) continue;
    try {
      const active = JSON.parse(fs.readFileSync(activeJsonPath, 'utf8'));
      const seq = Number(active?.engine_seq);
      const rawDir = String(active?.dir || '').trim();
      if (active && Number.isFinite(seq) && seq > CLIENT_ENGINE_SEQ && rawDir) {
        const resolvedDir = path.resolve(rawDir);
        const absKernelsRoot = path.resolve(kernelsDir) + path.sep;
        const renderScript = path.join(resolvedDir, 'vn_sub_render.mjs');
        if (resolvedDir.startsWith(absKernelsRoot) && fs.existsSync(renderScript)) {
          if (!best || seq > best.engine_seq) {
            best = {
              engine_version: String(active.engine_version || CLIENT_ENGINE_VERSION),
              engine_seq: seq,
              dir: resolvedDir,
              renderScript,
              sha256: String(active.sha256 || ''),
              source: 'cached_kernel',
            };
          }
        }
      }
    } catch {}
  }

  if (best) return best;

  return {
    engine_version: CLIENT_ENGINE_VERSION,
    engine_seq: CLIENT_ENGINE_SEQ,
    dir: clientPaths.bundledScriptsDir,
    renderScript: path.join(clientPaths.bundledScriptsDir, 'vn_sub_render.mjs'),
    sha256: '',
    source: 'bundled',
  };
}

// ── Warm Render Daemon IPC Client ─────────────────────────────────────────────

export function getDaemonPaths() {
  const cacheRoot = getCacheRoot();
  const sockPath = path.join(cacheRoot, 'daemon-v7.sock');
  const infoPath = path.join(cacheRoot, 'daemon-v7.json');
  const endpoint = process.platform === 'win32' ? infoPath : sockPath;
  return { cacheRoot, sockPath, infoPath, endpoint };
}

function readDaemonInfo(infoPath) {
  try {
    if (!fs.existsSync(infoPath)) return null;
    const raw = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
    if (raw && typeof raw === 'object') return raw;
  } catch {}
  return null;
}

function isPidAlive(pid) {
  const num = Number(pid);
  if (!Number.isInteger(num) || num <= 0) return false;
  try {
    process.kill(num, 0);
    return true;
  } catch {
    return false;
  }
}

function daemonHttpRequest({ method = 'GET', reqPath = '/health', body = null, timeoutMs = 1500 }) {
  const { sockPath, infoPath } = getDaemonPaths();
  const info = readDaemonInfo(infoPath);

  const reqOpts = {
    path: reqPath,
    method,
    headers: {},
  };

  if (process.platform === 'win32') {
    if (!info || !Number.isFinite(Number(info.port))) {
      return Promise.reject(new Error('Daemon info file missing or invalid on Windows.'));
    }
    reqOpts.host = '127.0.0.1';
    reqOpts.port = Number(info.port);
  } else {
    if (!fs.existsSync(sockPath)) {
      return Promise.reject(new Error('Daemon unix socket not found.'));
    }
    reqOpts.socketPath = sockPath;
  }

  if (info?.token) {
    reqOpts.headers['X-Daemon-Token'] = String(info.token);
  }

  let payload = null;
  if (body !== null && body !== undefined) {
    payload = Buffer.from(JSON.stringify(body), 'utf8');
    reqOpts.headers['Content-Type'] = 'application/json; charset=utf-8';
    reqOpts.headers['Content-Length'] = String(payload.length);
  }

  return new Promise((resolve, reject) => {
    const req = http.request(reqOpts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let data;
        try {
          data = JSON.parse(text || '{}');
        } catch {
          reject(new Error(`Invalid JSON from daemon (${res.statusCode}): ${text.slice(0, 200)}`));
          return;
        }
        resolve({ statusCode: res.statusCode || 200, data });
      });
    });
    if (timeoutMs > 0) {
      req.setTimeout(timeoutMs, () => {
        req.destroy(new Error(`Daemon IPC timeout after ${timeoutMs}ms (${method} ${reqPath})`));
      });
    }
    req.on('error', (err) => reject(err));
    if (payload) req.write(payload);
    req.end();
  });
}

export async function getDaemonHealth() {
  try {
    const { statusCode, data } = await daemonHttpRequest({
      method: 'GET',
      reqPath: '/health',
      timeoutMs: 800,
    });
    if (statusCode === 200 && data?.ok) return data;
  } catch {}
  return null;
}

export async function shutdownDaemon() {
  const { sockPath, infoPath } = getDaemonPaths();
  const info = readDaemonInfo(infoPath);
  const pid = info?.pid;
  let stopped = false;

  try {
    const resp = await daemonHttpRequest({
      method: 'POST',
      reqPath: '/shutdown',
      body: {},
      timeoutMs: 1500,
    });
    if (resp?.statusCode === 200) stopped = true;
  } catch {}

  if (pid && isPidAlive(pid)) {
    const deadline = Date.now() + 1200;
    while (Date.now() < deadline && isPidAlive(pid)) {
      await new Promise((r) => setTimeout(r, 40));
    }
    if (isPidAlive(pid)) {
      try {
        process.kill(pid, 'SIGTERM');
        stopped = true;
      } catch {}
    }
  }

  if (!pid || !isPidAlive(pid)) {
    if (process.platform !== 'win32') {
      try { if (fs.existsSync(sockPath)) fs.unlinkSync(sockPath); } catch {}
    }
    try { if (fs.existsSync(infoPath)) fs.unlinkSync(infoPath); } catch {}
  }

  return { ok: true, stopped };
}

export async function ensureWarmDaemon(activeKernel = resolveActiveKernel(), opts = {}) {
  const { cacheRoot, sockPath, infoPath, endpoint } = getDaemonPaths();
  const existing = await getDaemonHealth();
  if (existing && existing.ok) {
    const sameVer = !existing.engine_version || existing.engine_version === activeKernel.engine_version;
    const sameSeq = existing.engine_seq == null || Number(existing.engine_seq) === Number(activeKernel.engine_seq);
    if (sameVer && sameSeq) {
      return { warm: true, spawned: false, health: existing };
    }
    await shutdownDaemon();
  }

  if (!fs.existsSync(activeKernel.renderScript)) {
    return { warm: false, error: `Missing renderer script: ${activeKernel.renderScript}` };
  }

  try {
    fs.mkdirSync(cacheRoot, { recursive: true, mode: 0o700 });
  } catch {}

  if (process.platform !== 'win32') {
    try { if (fs.existsSync(sockPath)) fs.unlinkSync(sockPath); } catch {}
  }
  try {
    const stale = readDaemonInfo(infoPath);
    if (stale?.pid && !isPidAlive(stale.pid)) {
      fs.unlinkSync(infoPath);
    }
  } catch {}

  const idleMs = Number(opts.idleMs || 600000);
  const clientPaths = resolveClientPaths();
  const spawnCwd = fs.existsSync(path.join(clientPaths.packageRoot, 'node_modules', '@napi-rs', 'canvas'))
    ? clientPaths.packageRoot
    : process.cwd();

  let exitedEarly = false;
  let exitCode = null;
  let child;
  try {
    const childEnv = { ...process.env };
    if (!childEnv.SUB_CLOUD_CACHE_DIR) childEnv.SUB_CLOUD_CACHE_DIR = cacheRoot;
    if (!childEnv.VN_SUB_CACHE_DIR) childEnv.VN_SUB_CACHE_DIR = cacheRoot;
    child = spawn(
      process.execPath,
      [
        activeKernel.renderScript,
        '--daemon-serve',
        '--endpoint',
        endpoint,
        '--idle-ms',
        String(idleMs),
      ],
      {
        cwd: spawnCwd,
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        env: childEnv,
      }
    );
    child.once('exit', (code) => {
      exitedEarly = true;
      exitCode = code;
    });
    child.once('error', () => {
      exitedEarly = true;
    });
    child.unref();
  } catch (err) {
    return { warm: false, error: err?.message || String(err) };
  }

  const deadline = Date.now() + Number(opts.startTimeoutMs || 6000);
  while (Date.now() < deadline) {
    if (exitedEarly) {
      return { warm: false, error: `Daemon exited early with code ${exitCode}` };
    }
    const health = await getDaemonHealth();
    if (health && health.ok) {
      child.removeAllListeners('exit');
      child.removeAllListeners('error');
      return { warm: true, spawned: true, health };
    }
    await new Promise((r) => setTimeout(r, 25));
  }

  return { warm: false, error: 'Daemon did not become ready within timeout' };
}

export async function callDaemonRender(argvFlags, opts = {}) {
  const timeoutMs = Number(opts.timeoutMs || 180000);
  const argv = ['node', 'vn_sub_render.mjs', ...argvFlags];
  const resp = await daemonHttpRequest({
    method: 'POST',
    reqPath: '/render',
    body: { argv },
    timeoutMs,
  });
  return resp;
}

// ── Ed25519 Signed + TUF Anti-Rollback Kernel Auto-Updater ────────────────────

export async function maybeAutoUpdateKernel(baseUrl, remoteEngineSeq, opts = {}) {
  if (opts.noAutoUpdate || process.env.VN_SUB_NO_AUTO_UPDATE === '1') {
    return { updated: false, skipped: true, reason: 'disabled', active: resolveActiveKernel() };
  }

  const active = resolveActiveKernel();
  const currentActiveSeq = active.engine_seq;
  const checkAlways = Boolean(opts.checkAlways);

  if (!checkAlways) {
    const seqNum = Number(remoteEngineSeq);
    if (!Number.isFinite(seqNum) || seqNum <= currentActiveSeq) {
      return { updated: false, skipped: true, reason: 'up_to_date', active };
    }
  }

  const safeBase = assertSafeBaseUrl(baseUrl);
  const manifest = await fetchJsonFresh(`${safeBase}/api/v1/engine/latest`, {
    ...opts,
    timeoutMs: Number(opts.timeoutMs || 8000),
    cacheBust: true,
  });

  const version = String(manifest?.engine_version || '').trim();
  const manifestSeq = Number(manifest?.engine_seq);
  const shaHex = String(manifest?.sha256 || '').trim().toLowerCase();
  const sigB64 = String(manifest?.ed25519_sig || '').trim();

  if (!SAFE_VERSION_RE.test(version)) {
    throw new Error(`Invalid engine_version in update manifest: ${version}`);
  }
  if (!Number.isFinite(manifestSeq) || !Number.isInteger(manifestSeq)) {
    throw new Error(`Invalid engine_seq in update manifest: ${manifest?.engine_seq}`);
  }

  // TUF Rollback Protection
  if (manifestSeq < currentActiveSeq) {
    throw new Error(
      `TUF rollback rejected: remote engine_seq (${manifestSeq}) < current active (${currentActiveSeq})`
    );
  }
  if (manifestSeq === currentActiveSeq) {
    if (checkAlways) {
      return { updated: false, skipped: true, reason: 'up_to_date', active };
    }
    throw new Error(
      `TUF rollback rejected: remote engine_seq (${manifestSeq}) <= current active (${currentActiveSeq})`
    );
  }

  if (!/^[a-f0-9]{64}$/.test(shaHex)) {
    throw new Error(`Invalid sha256 in engine update manifest: ${shaHex}`);
  }
  if (!sigB64) {
    throw new Error('Missing ed25519_sig in engine update manifest');
  }

  // Ed25519 Signature Verification: `${engine_version}|${engine_seq}|${sha256}`
  const signedPayload = Buffer.from(`${version}|${manifestSeq}|${shaHex}`, 'utf8');
  const pubKeyPem = getPublicKeyPem();
  let sigOk = false;
  try {
    sigOk = crypto.verify(null, signedPayload, pubKeyPem, Buffer.from(sigB64, 'base64'));
  } catch (err) {
    throw new Error(`Ed25519 signature verification error: ${err?.message || err}`);
  }
  if (!sigOk) {
    throw new Error('Ed25519 signature verification failed for engine update manifest.');
  }

  // Fetch Bundle & Verify SHA-256
  const rawBundleRef = String(manifest.bundle_url || manifest.bundle_path || '/releases/kernel-bundle.json').trim();
  let resolvedBundleUrl;
  try {
    resolvedBundleUrl = new URL(rawBundleRef, safeBase).toString();
  } catch {
    throw new Error(`Invalid bundle_url in manifest: ${rawBundleRef}`);
  }
  assertSafeDownloadUrl(resolvedBundleUrl);

  const bundleBytes = await fetchBufferFresh(resolvedBundleUrl, {
    ...opts,
    timeoutMs: Number(opts.bundleTimeoutMs || 45000),
    retries: 4,
    cacheBust: false,
  });
  const actualSha = crypto.createHash('sha256').update(bundleBytes).digest('hex').toLowerCase();
  if (actualSha !== shaHex) {
    throw new Error(`Engine bundle SHA-256 mismatch: expected ${shaHex}, got ${actualSha}`);
  }

  let bundle;
  try {
    bundle = JSON.parse(bundleBytes.toString('utf8'));
  } catch (err) {
    throw new Error(`Engine bundle is not valid UTF-8 JSON: ${err?.message || err}`);
  }

  if (String(bundle?.engine_version || '').trim() !== version || Number(bundle?.engine_seq) !== manifestSeq) {
    throw new Error('Engine bundle metadata mismatch against signed manifest.');
  }
  if (!bundle?.files || typeof bundle.files !== 'object' || Array.isArray(bundle.files)) {
    throw new Error('Engine bundle missing files map.');
  }
  if (typeof bundle.files['vn_sub_render.mjs'] !== 'string') {
    throw new Error('Engine bundle missing vn_sub_render.mjs.');
  }

  // Unpack into isolated staging directory with strict path-containment validation
  const cacheRoot = getCacheRoot();
  const kernelsDir = path.join(cacheRoot, 'kernels');
  fs.mkdirSync(kernelsDir, { recursive: true, mode: 0o700 });
  const stagingDir = path.join(kernelsDir, `staging-${crypto.randomUUID()}`);
  fs.mkdirSync(stagingDir, { recursive: true, mode: 0o700 });

  try {
    const absStaging = path.resolve(stagingDir) + path.sep;
    for (const [relRaw, content] of Object.entries(bundle.files)) {
      if (
        typeof relRaw !== 'string' ||
        !relRaw ||
        relRaw.includes('\\') ||
        relRaw.includes('..') ||
        relRaw.includes('\0') ||
        relRaw.startsWith('/') ||
        /^[A-Za-z]:/.test(relRaw)
      ) {
        throw new Error(`Unsafe relative path in kernel bundle: ${relRaw}`);
      }
      if (typeof content !== 'string') {
        throw new Error(`Invalid file content type for ${relRaw} in kernel bundle`);
      }
      const dest = path.resolve(stagingDir, ...relRaw.split('/').filter(Boolean));
      if (!dest.startsWith(absStaging)) {
        throw new Error(`Path traversal blocked in kernel bundle: ${relRaw}`);
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true, mode: 0o700 });
      fs.writeFileSync(dest, content, 'utf8');
    }

    // 30ms Canary Self-Test
    const clientPaths = resolveClientPaths();
    const stagingRender = path.join(stagingDir, 'vn_sub_render.mjs');
    const selfTestCwd = fs.existsSync(path.join(clientPaths.packageRoot, 'node_modules', '@napi-rs', 'canvas'))
      ? clientPaths.packageRoot
      : process.cwd();

    const canary = spawnSync(process.execPath, [stagingRender, '--self-test'], {
      cwd: selfTestCwd,
      env: { ...process.env },
      encoding: 'utf8',
      timeout: 8000,
    });

    let canaryJson = null;
    const lines = String(canary.stdout || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      try {
        canaryJson = JSON.parse(lines[lines.length - 1]);
      } catch {}
    }
    if (canary.error || canary.status !== 0 || canaryJson?.ok !== true) {
      const detail = canary.error?.message || canary.stderr || canary.stdout || `exit ${canary.status}`;
      throw new Error(`Canary --self-test failed for v${version} (${manifestSeq}); keeping stable kernel: ${String(detail).slice(0, 300)}`);
    }

    // Gracefully stop any running older daemon before atomic switch
    await shutdownDaemon();

    let targetDir = path.join(kernelsDir, `v${version}`);
    if (fs.existsSync(targetDir)) {
      if (active.source === 'cached_kernel' && path.resolve(targetDir) === path.resolve(active.dir)) {
        targetDir = path.join(kernelsDir, `v${version}-${manifestSeq}`);
      } else {
        fs.rmSync(targetDir, { recursive: true, force: true });
      }
    }

    fs.renameSync(stagingDir, targetDir);

    const activeJsonPath = path.join(kernelsDir, 'active.json');
    const nextActiveRecord = {
      engine_version: version,
      engine_seq: manifestSeq,
      dir: targetDir,
      sha256: shaHex,
      updated_at: new Date().toISOString(),
      previous: active.source === 'cached_kernel' ? {
        engine_version: active.engine_version,
        engine_seq: active.engine_seq,
        dir: active.dir,
        sha256: active.sha256,
      } : null,
    };
    writeFileAtomic(activeJsonPath, JSON.stringify(nextActiveRecord, null, 2) + '\n', 0o600);

    return {
      updated: true,
      from_version: active.engine_version,
      from_seq: active.engine_seq,
      active: {
        engine_version: version,
        engine_seq: manifestSeq,
        dir: targetDir,
        renderScript: path.join(targetDir, 'vn_sub_render.mjs'),
        sha256: shaHex,
        source: 'cached_kernel',
      },
    };
  } catch (err) {
    try { fs.rmSync(stagingDir, { recursive: true, force: true }); } catch {}
    throw err;
  }
}

// ── Live Website Production Skills Sync & Cache Manager ───────────────────────

export function computeSkillsVersion(skillsList) {
  const pairs = [];
  for (const s of [...(skillsList || [])].sort((a, b) => String(a?.id || '').localeCompare(String(b?.id || '')))) {
    const sid = String(s?.id || '').trim();
    const sha = String(s?.sha256 || '').trim().toLowerCase();
    if (sid && sha) pairs.push(`${sid}:${sha}`);
  }
  const digest = crypto.createHash('sha256').update(pairs.join('\n'), 'utf8').digest('hex').slice(0, 12);
  return `sk-${digest}`;
}

export function getHostKey(baseUrl) {
  const u = new URL(assertSafeBaseUrl(baseUrl));
  return u.host.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function getSkillsCacheDir(baseUrl) {
  return path.join(getCacheRoot(), 'skills', getHostKey(baseUrl));
}

export function readLocalSkillsManifest(skillsDir) {
  if (!skillsDir) return null;
  const mf = path.join(skillsDir, 'manifest.json');
  if (!fs.existsSync(mf)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(mf, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function getLocalSkillsVersion(skillsDir) {
  const m = readLocalSkillsManifest(skillsDir);
  if (!m) return '';
  const direct = String(m.skills_version || '').trim();
  if (direct) return direct;
  if (Array.isArray(m.skills)) return computeSkillsVersion(m.skills);
  return '';
}

function decodeStrictUtf8(buf) {
  if (buf.includes(0)) {
    throw new Error('Binary null byte detected in markdown file');
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(buf);
}

function isProtectedAgentGlobalDir(dirPath) {
  const resolved = path.resolve(dirPath);
  const home = path.resolve(os.homedir());
  for (const forbidden of [path.join(home, '.gemini'), path.join(home, '.codex')]) {
    const absForb = path.resolve(forbidden);
    if (resolved === absForb || resolved.startsWith(absForb + path.sep)) {
      return true;
    }
  }
  return false;
}

export async function syncSkillsFromWebsite(baseUrl, opts = {}) {
  const safeBase = assertSafeBaseUrl(baseUrl);
  const cacheSkillsDir = getSkillsCacheDir(safeBase);
  const clientPaths = resolveClientPaths();

  const explicitSkillsDir = opts.skillsDir ? path.resolve(String(opts.skillsDir)) : '';
  if (explicitSkillsDir && isProtectedAgentGlobalDir(explicitSkillsDir)) {
    throw new Error(`Refusing to write skills into protected global directory: ${explicitSkillsDir}`);
  }

  const clientSkillsDir = path.join(clientPaths.clientRoot, 'skills');
  const shouldMirrorClient = Boolean(
    !explicitSkillsDir &&
    (opts.mirrorToClientRoot || clientPaths.isPackagedClient)
  );
  const primaryDisplayDir = explicitSkillsDir || (shouldMirrorClient ? clientSkillsDir : cacheSkillsDir);

  let manifest = null;
  let source = 'worker';
  try {
    manifest = await fetchJsonFresh(`${safeBase}/api/v1/skills`, {
      ...opts,
      timeoutMs: Number(opts.timeoutMs || 6000),
      cacheBust: true,
    });
  } catch (err) {
    if (opts.strictWorkerOnly) throw err;
    const cachedMf = readLocalSkillsManifest(explicitSkillsDir || cacheSkillsDir);
    if (cachedMf && Array.isArray(cachedMf.skills)) {
      manifest = cachedMf;
      source = 'local_cache';
    } else {
      throw new Error(`Unable to fetch skills from ${safeBase}/api/v1/skills: ${err?.message || err}`);
    }
  }

  const rawSkills = Array.isArray(manifest?.skills) ? manifest.skills : [];
  const listOnly = Boolean(opts.listOnly);
  const targetSkillId = String(opts.targetSkillId || '').trim();
  const writeDirs = [];
  if (!listOnly && source === 'worker') {
    if (explicitSkillsDir) {
      writeDirs.push(explicitSkillsDir);
      if (path.resolve(explicitSkillsDir) !== path.resolve(cacheSkillsDir)) {
        writeDirs.push(cacheSkillsDir);
      }
    } else {
      writeDirs.push(cacheSkillsDir);
      if (shouldMirrorClient) {
        try {
          fs.mkdirSync(clientSkillsDir, { recursive: true });
          writeDirs.push(clientSkillsDir);
        } catch {}
      }
    }
    for (const d of writeDirs) {
      fs.mkdirSync(d, { recursive: true });
    }
  }

  // Optionally fetch USAGE_GUIDE.md in parallel with skill validation/downloads
  let usageGuidePromise = null;
  let usageGuidePath = '';
  if (!listOnly && source === 'worker' && opts.fetchUsageGuide) {
    usageGuidePromise = fetchBufferFresh(`${safeBase}/USAGE_GUIDE.md`, {
      ...opts,
      timeoutMs: Number(opts.timeoutMs || 8000),
      cacheBust: true,
    }).then((buf) => {
      decodeStrictUtf8(buf);
      return buf;
    });
  }

  const added = [];
  const updated = [];
  let unchangedCount = 0;
  const rejected = [];
  const validEntries = [];

  // Phase 1: Validate every entry BEFORE downloading anything
  const candidates = [];
  for (const entry of rawSkills) {
    if (!entry || typeof entry !== 'object') continue;
    const sid = String(entry.id || '').trim();
    if (!SKILL_ID_RE.test(sid)) {
      rejected.push({ id: sid, reason: 'invalid_skill_id' });
      continue;
    }

    const relPath = String(entry.path || `/skills/${sid}/SKILL.md`).trim();
    const relNoQ = relPath.split('?')[0].split('#')[0];
    if (relNoQ.includes('\\') || relNoQ.includes('..') || relNoQ.includes('\0') || !relNoQ.toLowerCase().endsWith('.md')) {
      rejected.push({ id: sid, reason: 'non_markdown_or_unsafe_path' });
      continue;
    }

    let dlUrl = '';
    const rawDl = String(entry.download_url || '').trim();
    if (rawDl) {
      try {
        const parsedDl = assertSafeDownloadUrl(rawDl);
        if (!parsedDl.pathname.toLowerCase().endsWith('.md')) {
          rejected.push({ id: sid, reason: 'non_markdown_download_url' });
          continue;
        }
        dlUrl = rawDl;
      } catch (err) {
        rejected.push({ id: sid, reason: `unsafe_download_url:${err?.message || err}` });
        continue;
      }
    } else {
      dlUrl = `${safeBase}/${relNoQ.replace(/^\/+/, '')}`;
    }

    try {
      const checkDir = path.resolve(primaryDisplayDir);
      const checkFile = path.resolve(checkDir, sid, 'SKILL.md');
      if (!checkFile.startsWith(checkDir + path.sep)) {
        throw new Error('path_traversal');
      }
    } catch {
      rejected.push({ id: sid, reason: 'path_traversal' });
      continue;
    }

    candidates.push({ entry, sid, dlUrl });
  }

  // Phase 2: Concurrently check local hashes & fetch changed skills
  const resultsPerCandidate = await Promise.all(
    candidates.map(async ({ entry, sid, dlUrl }) => {
      const cleanEntry = { ...entry };
      const remoteSha = String(entry.sha256 || '').trim().toLowerCase();
      const primaryTarget = path.join(primaryDisplayDir, sid, 'SKILL.md');
      const shouldProcess = !listOnly && source === 'worker' && (!targetSkillId || sid === targetSkillId);

      if (!shouldProcess) {
        return { cleanEntry, status: fs.existsSync(primaryTarget) ? 'unchanged' : 'listed', sid, primaryTarget };
      }

      const localExists = fs.existsSync(primaryTarget);
      const localBytes = localExists ? fs.readFileSync(primaryTarget) : null;
      const localSha = localBytes ? crypto.createHash('sha256').update(localBytes).digest('hex').toLowerCase() : '';
      const needDownload = !localExists || !remoteSha || localSha !== remoteSha;

      if (!needDownload) {
        // Ensure all writeDirs (e.g. both cache & clientRoot) have the file
        for (const d of writeDirs) {
          const dest = path.join(d, sid, 'SKILL.md');
          if (!fs.existsSync(dest)) {
            writeFileAtomic(dest, localBytes);
          }
        }
        return { cleanEntry, status: 'unchanged', sid, primaryTarget };
      }

      let dlBytes;
      try {
        dlBytes = await fetchBufferFresh(dlUrl, {
          ...opts,
          timeoutMs: Number(opts.timeoutMs || 15000),
          cacheBust: true,
        });
        decodeStrictUtf8(dlBytes);
      } catch (err) {
        return { rejected: { id: sid, reason: `download_or_utf8_error:${err?.message || err}` } };
      }

      const actualSha = crypto.createHash('sha256').update(dlBytes).digest('hex').toLowerCase();
      if (remoteSha && actualSha !== remoteSha) {
        return { rejected: { id: sid, reason: 'sha256_mismatch' } };
      }

      for (const d of writeDirs) {
        const absBase = path.resolve(d) + path.sep;
        const dest = path.resolve(d, sid, 'SKILL.md');
        if (!dest.startsWith(absBase)) {
          return { rejected: { id: sid, reason: 'path_traversal' } };
        }
        writeFileAtomic(dest, dlBytes);
      }

      cleanEntry.size_bytes = dlBytes.length;
      cleanEntry.sha256 = actualSha;

      if (!localExists) {
        return { cleanEntry, status: 'added', sid, primaryTarget };
      }
      if (!localBytes.equals(dlBytes)) {
        return { cleanEntry, status: 'updated', sid, primaryTarget };
      }
      return { cleanEntry, status: 'unchanged', sid, primaryTarget };
    })
  );

  const resultSkills = [];
  for (const res of resultsPerCandidate) {
    if (res.rejected) {
      rejected.push(res.rejected);
      continue;
    }
    const { cleanEntry, status, sid, primaryTarget } = res;
    if (status === 'added') added.push(sid);
    else if (status === 'updated') updated.push(sid);
    else if (status === 'unchanged') unchangedCount++;
    validEntries.push(cleanEntry);
    resultSkills.push({
      id: sid,
      zh_name: String(cleanEntry.zh_name || sid),
      category: String(cleanEntry.category || ''),
      version: String(cleanEntry.version || ''),
      local_path: primaryTarget,
    });
  }

  const skillsVer = String(manifest?.skills_version || '').trim() || computeSkillsVersion(validEntries);

  if (!listOnly && source === 'worker' && !targetSkillId) {
    const manifestOut = {
      ok: true,
      site_name: manifest?.site_name || '字幕云引擎',
      engine_version: manifest?.engine_version || CLIENT_ENGINE_VERSION,
      skills_version: skillsVer,
      updated_at: manifest?.updated_at || new Date().toISOString(),
      count: validEntries.length,
      sdk_repo_url: manifest?.sdk_repo_url || 'https://github.com/chiqi51386-afk/subtitle-cloud-engine',
      skills: validEntries.map((item) => {
        const copy = { ...item };
        delete copy.download_url;
        return copy;
      }),
    };
    const manifestText = JSON.stringify(manifestOut, null, 2) + '\n';
    for (const d of writeDirs) {
      writeFileAtomic(path.join(d, 'manifest.json'), manifestText);
    }
  }

  if (usageGuidePromise) {
    try {
      const guideBuf = await usageGuidePromise;
      const cacheGuidePath = path.join(cacheSkillsDir, 'USAGE_GUIDE.md');
      writeFileAtomic(cacheGuidePath, guideBuf);
      usageGuidePath = cacheGuidePath;
      if (shouldMirrorClient && writeDirs.includes(clientSkillsDir)) {
        const clientGuidePath = path.join(clientPaths.clientRoot, 'USAGE_GUIDE.md');
        writeFileAtomic(clientGuidePath, guideBuf);
        usageGuidePath = clientGuidePath;
      }
    } catch (err) {
      if (opts.requireUsageGuide) throw err;
    }
  }

  const out = {
    ok: true,
    source,
    skills_version: skillsVer,
    skills_dir: primaryDisplayDir,
    cache_skills_dir: cacheSkillsDir,
    ...(usageGuidePath ? { usage_guide_path: usageGuidePath } : {}),
    ...(manifest?.engine_version ? { engine_version: manifest.engine_version } : {}),
    ...(manifest?.engine_seq != null ? { engine_seq: Number(manifest.engine_seq) } : {}),
    total: resultSkills.length,
    added,
    updated,
    unchanged_count: unchangedCount,
    rejected,
    skills: resultSkills,
  };
  if (added.length > 0 || updated.length > 0) {
    out.notice = '检测到生产技能更新，请先阅读对应 SKILL.md';
  }
  return out;
}

export async function maybeAutoSyncSkills(outObj, baseUrl, remoteSkillsVersion, opts = {}) {
  const remoteVer = String(remoteSkillsVersion || '').trim();
  if (!remoteVer) return outObj;

  const safeBase = assertSafeBaseUrl(baseUrl);
  const cacheSkillsDir = getSkillsCacheDir(safeBase);
  const clientPaths = resolveClientPaths();
  const explicitSkillsDir = opts.skillsDir ? path.resolve(String(opts.skillsDir)) : '';
  const clientSkillsDir = path.join(clientPaths.clientRoot, 'skills');

  const checkDir = explicitSkillsDir || (
    (clientPaths.isPackagedClient && fs.existsSync(path.join(clientSkillsDir, 'manifest.json')))
      ? clientSkillsDir
      : cacheSkillsDir
  );
  const localVer = getLocalSkillsVersion(checkDir);
  if (localVer && localVer === remoteVer) {
    return outObj;
  }

  try {
    const synced = await syncSkillsFromWebsite(safeBase, {
      ...opts,
      strictWorkerOnly: true,
      listOnly: false,
    });
    outObj.skills_synced_now = {
      local_before: localVer || 'none',
      remote: remoteVer,
      skills_version: synced.skills_version || remoteVer,
      added: synced.added || [],
      updated: synced.updated || [],
      unchanged_count: synced.unchanged_count || 0,
      rejected: synced.rejected || [],
      skills_dir: synced.skills_dir || checkDir,
    };
    if ((synced.added?.length || 0) > 0 || (synced.updated?.length || 0) > 0) {
      outObj.notice = '检测到生产技能更新，请先阅读对应 SKILL.md';
    }
  } catch {
    outObj.skills_update_available = {
      local: localVer || 'none',
      remote: remoteVer,
      sync_cmd: 'node bin/sub-cloud.mjs skills',
    };
  }
  return outObj;
}

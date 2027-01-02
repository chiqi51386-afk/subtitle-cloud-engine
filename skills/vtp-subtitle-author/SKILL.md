---
name: vtp-subtitle-author
description: "字幕制作、多环境验收与安全发布唯一硬门禁 Skill（VTP v1.0 / v8.2.18）：强制执行 G1–G7 七道发布门禁（接口注册、前端 ?v= 单源同步与防 Cloudflare immutable 缓存污染、Windows 单测、Linux Docker Skia 双语/金丝雀实压、版本化发布与 2 秒回退、线上递归模块图校验、真实浏览器生产 E2E 交互实测）。凡新建/改造字幕 JS、修复主站预览、或发布字幕云版本前强制激活；任一门禁未过严禁汇报完成。"
---

# VTP 字幕制作与 G1–G7 硬门禁验收总控（v8.2.18）

> **零容忍铁律（任一条违背即判定验收失败，严禁向用户宣称已上线/已完成）**：
> 1. **严禁复用已部署过的 `?v=` 版本号**：Cloudflare 静态 JS 返回 `Cache-Control: public, max-age=31536000, immutable`。只要改动前端代码，必须递增一个全新语义版本号并运行 `npm run sync:ver`，绝不允许在同一 `?v=` 下二次覆写部署。
> 2. **严禁用 HTTP 200 文本扫描替代真实浏览器验收**：上线后必须用真实浏览器打开生产域名点开新上架卡片，实测 Canvas 可见、参数控件可见、拖动参数画面实时变化、网络 0 旧版本 JS 加载。
> 3. **VTP 字幕弹窗必须走实时 Canvas**：`public/app.js` 必须对 `Boolean(item.style?.vtpEffect)` 强制启用 `useCanvas = true`，严禁降级播放静态 `.webm` 导致调色/调字号/换字体无反应。
> 4. **授权红线**：未得用户当次对话明确说「推云端」，严禁部署 Cloudflare Worker、上传 R2 或推送 GitHub。

---

## 一、字幕 JS 统一开发契约

1. **目录与注册**：新字幕放于 `vtp-effects/<effect-id>.mjs`（仅小写字母/数字/短横线），公共模块放 `vtp-effects/lib/`；改动后必须执行 `node scripts/vtp-register.mjs` 生成 `public/vtp-extensions.mjs`。目录 JSON 只存 `vtpEffect` 名称与初始 `params`。
2. **强制导出契约**：
   - `export const meta = Object.freeze({ id, srtMode: 'exact', designSize: { width: 1080, height: 1920 }, params: [...] })`（支持独立字号的模板声明 `'fs'` 而非 `'scale'`，由 `meta.params` 控制反转决定网页与 CLI 显示哪些控件）。
   - `export default function draw({ ctx, width, height, time, state, params, locale, cues, kit, easeOut })`：纯同步无状态函数，严禁 `async`、`Date.now()`、`Math.random()` 或帧间累加状态；严禁重复应用宿主已处理的 `dx/dy/scale`。
   - 统一通过 `kit.resolveStyle(...)` + `kit.drawCaption(...)` 接管排版、越语声调与高棉语 `Coeng (U+17D2)` 保护（`ls=0`、`lh>=1.54`、`Kantumruy Pro`）。
3. **参数与排版红线**：
   - **稀疏合并**：顺序固定 `模板默认 → 保存预设 → 本次显式改动`（`normalizeSparseOverrides` + `resolveEffectiveVtpParams`），未改字段缺席继承，显式 `0`/`1`/`false` 无损保留。
   - **完整字体**：严禁依赖残缺演示矢量子集（`IMPACT_FONTS`），必须绑定完整越/高棉语 TTF，浏览器加载必须遍历 `info.all_ttfs` 声明字重/斜体。
   - **独立字号 `fs`（16–240px）**：只改字号并在 `wrap_w` 内自动折行，严禁用 `ctx.scale` 拉变形装饰框；容器高度必须按折行后真实高度撑开（`textH + padY * 2`），多句同屏按真实高度动态避让防撞字；数字默认值必须用 `Number.isFinite(...)` 防 `NaN`。
   - **时间轴**：整数微秒 `[start, end)` 左闭右开；尾部 0 时长标点随末字进入 `revealedText` 并在精确 `end` 退出。

---

## 二、G1–G7 强制发布与验收门禁（全部 PASS 才可放行）

| 门禁 | 检查内容 | 执行命令 / 方法 | 一票否决红线 |
|---|---|---|---|
| **G1 接口与注册** | 重新注册全部 VTP 脚本 + 校验 `export const meta` 与 `draw` + `app.js` 语法检查 | `node scripts/vtp-register.mjs && node --check public/app.js` | 任一脚本缺 `meta`/`draw` 或语法报错 |
| **G2 前端缓存版本与 Canvas 契约** | 校验 `package.json`、`public-key.mjs`、`vn_sub_render.mjs` 及 6 个前端核心文件的 `?v=` 100% 统一；校验 `app.js` 对 `vtpEffect` 强制 `useCanvas` | `node scripts/sync-frontend-version.mjs --check` | 任一文件残留旧 `?v=`（如 `8.2.7`/`8.2.14`）或漏判 `isVtpEffect` |
| **G3 Windows 单测** | 稀疏覆盖反例、微秒时间轴、三端一致计划、越/高棉引擎单测 | `node --test tests/*.test.mjs` | 任一用例 `fail > 0` |
| **G4 Linux Docker Skia 实压** | 全部新 VTP 越/高棉双语 + 参数像素差 + 4 款旧引擎金丝雀（`S-1024`/`S-1055`/`O-396`/`T-0004`）+ 真实长 SRT（180–200 词/分）+ MP4 实压 | `npm run qa:vtp`（落盘 `local_storage/vtp-qa-gate-report.json`） | 退出码非 `0`、跳字/豆腐块/溢框/撞字/零像素差 |
| **G5 安全发布与 2 秒回退锚点** | *仅在用户明确授权「推云端」后执行*：升全新版本号 → `npm run sync:ver` → `npm run qa:vtp` → 签名上传版本化 `kernel-bundle-<seq>.json`（绝不删旧包）→ 同步脱敏本 Skill 并推送 GitHub（打 `v<old>-rollback` 标签）→ `node scripts/deploy_target.mjs vn` → 校验 `rollback_cloud.mjs --dry-run` | 见第三节标准发布流水线 | 复用已发版本号、未保留回退标签或 `rollback --dry-run` 非 `0` |
| **G6 线上递归模块图反缓存门禁** | 递归抓取线上 `vn.vnsubvault.com` 与 `km.vnsubvault.com` 真实返回的 HTML → `app.js` → 全部静态子模块，校验 `engine-manifest.json`、样本 API 与模块内容 | `npm run qa:live -- --version <ver> --url https://vn.vnsubvault.com --url https://km.vnsubvault.com` | 线上任一模块仍指向旧 `?v=`、非 200、缺 `isVtpEffect`/`caps.fs` 或 manifest 版本不符 |
| **G7 真实浏览器生产 E2E 终审** | 真实浏览器打开 `https://vn.vnsubvault.com/` 并点开最新 VTP 字幕卡片（如 `S-1148`）实测交互与网络面板 | 浏览器实测 + 截图/DOM 证据 | 出现任一：JS 报错 / HTTP >=400 / 请求中出现旧版本 JS / `#inspector-live-canvas` 隐藏或空白 / `#fs-field` 隐藏 / 改字号或改主色后 Canvas 无视觉变化 |

---

## 三、标准推云端流水线与 2 秒一键回退

获得用户当次对话明确授权后，严格按以下顺序执行，**禁止跳步**：

```powershell
# 1. 递增全新版本号（package.json、client/lib/public-key.mjs、public/vn_sub_render.mjs）
# 2. 同步所有前端 ?v= 缓存版本号（严禁复用已部署版本！）
npm run sync:ver

# 3. 跑通 G1–G4 全量本地 + Linux Docker 门禁（必须退出码 0）
npm run qa:vtp

# 4. 签名内核包并上传版本化 R2 资源（绝不覆盖/删除旧 seq 包）
node scripts/release_engine.mjs
# （将新生成的 kernel-bundle-<seq>.json 与 engine-manifest.json 上传 R2）

# 5. 同步脱敏版 skills/vtp-subtitle-author/SKILL.md，构建并推送 GitHub（旧稳定版打 v<old>-rollback 标签）
node scripts/build_sdk_packages.mjs

# 6. 发布统一 Cloudflare Worker（覆盖 vn.vnsubvault.com 与 km.vnsubvault.com）
node scripts/deploy_target.mjs vn

# 7. 验证 2 秒回退锚点 + G6 线上递归模块图门禁
node scripts/rollback_cloud.mjs --dry-run
npm run qa:live -- --version <new-version> --url https://vn.vnsubvault.com --url https://km.vnsubvault.com

# 8. 执行 G7 真实浏览器生产 E2E 终审（打开 vn.vnsubvault.com 点开最新 VTP 卡片，
#    验证 Canvas 可见、#fs-field 可见、改字号与颜色实时生效、网络无旧 ?v= JS，截图取证）
```

- **2 秒一键回退**：双击 `一键回退云端.bat` 或运行 `npm run cf:rollback`（加 `--with-github` 同步回退 GitHub SDK）。

---

## 四、向用户汇报完成的硬性格式

只有在 **G1–G7 全部实测 PASS** 后，方可向用户汇报，且必须逐项列出实测证据（严禁只写「已部署请刷新」）：
- **新版本号与 Worker Version ID**（确认非复用旧号）；
- **G1–G4 本地与 Docker 门禁结果**（单测通过数 + VTP/金丝雀数量）；
- **G6 线上递归模块图结果**（`qa:live` 退出码 `0`）；
- **G7 真实浏览器实测结果**（点开的卡片编号、`#inspector-live-canvas` 可见性、`#fs-field` 可见性、修改字号/主色后的画面变化确认、网络中无旧 `?v=` JS 请求）。

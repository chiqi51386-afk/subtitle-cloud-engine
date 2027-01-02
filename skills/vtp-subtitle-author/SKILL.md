---
name: vtp-subtitle-author
description: "字幕制作与多环境验收唯一统一 Skill（VTP v1.0 / v8.2.16）：制定动态字幕/滚动字幕 JS 开发统一接口标准（export const meta + VtpKit + prepareProjectPlan + 稀疏参数合并 + Skia 默认主通道）、三端一致性验收（网站预览 / AI 审片台 / Linux Skia CLI）、多字幕批量参数矩阵测试、Windows+Linux Docker+瘦客户端多环境校验，以及安全推云端与 2 秒一键回退门禁。凡新建/改造字幕 JS、批量验收多款字幕或发布字幕云版本前强制激活。"
---

# VTP 统一字幕制作、三端测试与多环境验收总控 Skill（v8.2.16）

> **核心原则**：同一份字幕 JS，经由同一套公共运行接口（`prepareProjectPlan` + `resolveEffectiveVtpParams` + `VtpKit`），在 **网站预览 Canvas / AI 审片台 Canvas / Linux 无头 Skia Canvas** 三端直接执行。保留 **Linux Skia (`@napi-rs/canvas`) 为默认主渲染器**（免浏览器、高帧率、兼容老素材；`VTP_RENDERER=chromium` 仅按需开启）。

---

## 一、统一接口标准（新字幕 JS 唯一写法）

### 1. 文件位置与自动注册
- 所有新字幕 JS 放于 `vtp-effects/<effect-id>.mjs`（文件名仅允许小写字母、数字和短横线，如 `word-rise.mjs`）。
- 公共复用函数放于 `vtp-effects/lib/`，通过标准 ES `import` 复用。
- 写完或修改后必须在项目根目录执行打包注册（零修改引擎分发代码）：
  ```powershell
  node scripts/vtp-register.mjs
  ```
  自动生成 `public/vtp-extensions.mjs`（同时导出可执行函数表 `default` 与能力声明表 `effectMetas`）。目录 JSON 中**只放 `vtpEffect` 名称与初始 `params`**，严禁动态拉取执行远程 JS。

### 2. 强制导出契约（`export const meta` + 同步 `draw`）
每个字幕 JS **必须**同时导出：
1. **`export const meta`**（控制反转：界面显示哪些滑块、CLI 允许哪些参数、SRT 如何切分，全部由模板自声明，严禁去平台层手改 `if/else` 猜表）：
   ```js
   export const meta = Object.freeze({
     id: 'word-rise',
     srtMode: 'exact', // 'exact' = 严格按 SRT 句段，绝不触发旧版 smartSegmentation 跨句合并
     designSize: Object.freeze({ width: 1080, height: 1920 }),
     params: Object.freeze([
       'font', 'bold', 'italic', 'scale', 'dx', 'dy',
       'lh', 'ls', 'tc', 'hc', 'stroke', 'box', 'wrap_w', 'text',
     ]),
   });
   ```
2. **同步默认函数 `export default function draw({ ctx, width, height, time, state, params, locale, cues, kit, easeOut })`**：
   - `draw` 必须是**纯同步无状态函数**（禁止 `async`、禁止 `Date.now()` / `Math.random()` / 帧间累加坐标，随机性必须基于固定种子与 `time`）。
   - `width` 固定 `1080`，`height` 随画幅等比计算；宿主已完成清屏、`dx/dy` 平移与 `scale` 居中缩放，脚本内**严禁重复应用 `dx/dy/scale`**。
   - **默认使用公共排版底座 `kit`（`VtpKit`）**：通过 `kit.resolveStyle(params, defaults, { width, locale, text })` + `kit.drawCaption(ctx, state, style, { x, y })` 自动接管字体、粗体、斜体、行高、字距、主色、高亮色、描边、底框、换行、越语双层声调与高棉语 `Coeng` 连字保护（`ls=0`、`lh>=1.54`、`Kantumruy Pro`）。作者只需专注写 15~30 行纯动效/视觉创意代码。

### 3. 稀疏参数合并与时间轴铁律
1. **稀疏覆盖红线（严禁默认填充覆盖模板默认值）**：
   - 合并顺序固定为：**`模板默认 style.params` → `保存的预设` → `本次显式改动`**，全链路统一调用 `normalizeSparseOverrides()`（`public/vn-style-merge.js`）+ `resolveEffectiveVtpParams()`（`public/vtp-runtime.mjs`）。
   - 未编辑字段保持缺席以继承模板默认值（如模板自带 `Lora / scale=0.92 / dy=4`，只改 `dx=3` 时其余三项 0 丢失）；显式传入 `0`、`1`、`false` 必须无损保留。
2. **微秒级逐字时间轴（`[start, end)` 左闭右开）**：
   - 全部时间按整数微秒（`frameTimeUs` / `secToUs`）求值，杜绝浮点漂移。
   - 严格保护越语 NFC 组合重音与高棉语 `Coeng (U+17D2)` 叠字（绝不在字素末尾断开）。
   - 紧贴句尾 `cueEndUs` 的 0 时长尾部标点（如 `Xin ơn!` 末尾的 `!`）自动随最后一个可见字进入 `revealedText`，并在精确 `end` 时刻准时退出句段。
3. **单字重静态字体防误点**：
   - `getParamCapabilities(item, { activeFont, respectSingleWeightFont: true })` 会识别 `STATIC_SINGLE_WEIGHT_MAP` 单字重静态字体并自动灰掉 `bold` 提示切换可变字体（如 `League Spartan`）；验证 `bold` 能力时必须用多字重/可变字体对照 `--bold 0` 与 `--bold 1`。

### 4. 实战避坑与排版铁律（28 款 VTP 移植验收沉淀）
1. **禁止使用残缺演示矢量子集（`IMPACT_FONTS` 陷阱）& 浏览器多字重 `FontFace`**：
   - 严禁依赖仅覆盖演示句的局部矢量字库（如 `IMPACT_FONTS`），必须绑定完整越/高棉语 TTF（`Rowdies` / `Montserrat` / `Yeseva One` / `Be Vietnam Pro` / `Kantumruy Pro`），避免真实长 SRT 遇到子集外声调字（`ử/ữ/ộ/đ`）时随机跳回细字；
   - 审片台与网页端加载 `FontFace` 时必须遍历 `info.all_ttfs`（回退 `web_ttf`），按文件名声明 `{ weight: '100 900' }`（`VariableFont`）或映射 `Black/ExtraBold/Bold/SemiBold/Medium/Light` 与 `Italic`。
2. **区分「整体缩放 `scale`」与「独立字体大小 `fs`（16–240px）」+ 封顶字号陷阱**：
   - 原版 HTML 演示中的 `size=110~151` 是单字封顶值，绝不能直接当固定正文字号；须校准到 720 基准 `54~64px`（短句与正常句字号统一、超 `wrap_w` 自动折行不缩字）；
   - `fs`（16–240px）只改文字字号并在 `wrap_w` 内重新折行，严禁用 `ctx.scale` 粗暴拉伸装饰框、底框圆角或描边粗细。
3. **文字容器高度自适应 + 多句堆叠动态避让 + 紧耦合特效联动**：
   - 牌匾、色条、卡片、纸条、底框高度必须按实际折行后的文字块高度撑开（`textH + padY * 2`），严禁文字溢出容器；
   - 多句同屏堆叠必须按实际容器高度动态计算 Y 间距（`prevH / 2 + nextH / 2 + gap`），严禁大字号折行后上下句撞字；
   - 与文字强绑定的视觉特效（如 `V15` 水花/波纹/水滴）必须随文字宽高与 `fsFactor` 联动放大。
4. **`VtpKit.resolveStyle` `NaN` 兜底**：
   - 数字参数默认值必须使用 `Number.isFinite(Number(...))` 守卫（严禁 `Number(undefined) ?? 18` 产出 `NaN` 导致 `roundRect` 静默失效、底框不可见）。
5. **真实长 SRT 与大字号压测红线**：
   - 上线前必须使用 180–200 词/分真实越语长 SRT（含 `ử/ữ/ộ/đ` 及 10/20/36 字符三档句长）与 `fs=116/150` 大字号抽帧复核，确认零跳字、零溢框、零撞字后方可放行。

---

## 二、三端一致性测试标准（网站 + 审片台 + Linux Skia CLI）

任何新字幕上架或核心引擎变更，**必须**核对以下 5 项三端一致指标：
1. **同一前处理计划**：三端均走 `prepareProjectPlan(item, rawCues, overrides, { locale, duration })`，输入相同 SRT + 参数 + 字体时，产出的 `cues`、起止时间、当前句 `activeText`、请求字体名（越语原字 / 高棉语统一 `Kantumruy Pro`）100% 一致。
2. **稀疏单参数反例校验（强制必跑）**：构造带非默认参数（`font: 'Lora'`, `scale: 0.92`, `dy: 4`）的模板，仅修改 `dx=3` 经 `formatItemRow` → `resolveEffectiveVtpParams` → Linux CLI，断言 `font === 'Lora'`、`scale === 0.92`、`dx === 3`、`dy === 4` 无一被重置；再测显式归零/还原（`scale=1, dy=0, dx=0, bold=false`）确认全部生效。
3. **时间边界校验**：验证相邻句精确切换时刻（如 `t=1.399s` 属第 1 句、`t=1.400s` 属第 2 句）、静音空窗清空、以及 `Xin ơn!` 最后一帧 `revealedText` 包含 `!`。
4. **网页控件闭环校验**：确认能力不支持的控件（如 `T-0004` `O01` 弧形分支的 `box`）父子均锁死且 `buildOverridesPayload` 自动过滤；确认重置与载入预设后 `bold` 按钮状态随最终字体实时刷新。
5. **跨平台细差口径**：三端保证参数、时间轴、文案、断行与坐标矩阵一致；浏览器 Canvas 与 Linux Skia 的原生抗锯齿存在极微小亚像素差属正常物理现象，全片视觉验收以 Linux Skia 真实 MP4 抽帧为准。

---

## 三、多字幕批量测试标准（新脚本 + 老引擎金丝雀）

每次批量验收必须同时覆盖两类样本：
1. **全部已注册新 VTP 扩展脚本（`vtp-effects/*.mjs`）**：
   - 越语 + 高棉语双语探针与完整 4.0s MP4 实压（非空像素 + 帧数 + 无高棉语豆腐块）；
   - 按各自 `meta.params` 逐项验证像素响应（`tc`、`hc`、`stroke`、`box`、`lh`、`ls`、`wrap_w`、`dx`、`dy`、`scale`、`italic`、`font`，以及 `League Spartan` 下的 `bold=0` vs `bold=1`）。
2. **关键旧引擎金丝雀回归样本**（防新改破坏老库 2,160 款）：
   - `S-1024` & `S-1023`（`scrolling_mode + dynamic_box`）：28s 长句 SRT 压 5s 底片，断言无 12 行文字墙且高亮块居中嵌在胶囊内；
   - `S-1055`（带 `ph_line_colors`）：`--tc 00FFAA` 必须覆盖逐行色板产生 >500 差异像素；
   - `O-396`（带渐变 `scroll` 覆层）：`--tc` 与 `--hc` 均必须突破渐变/高亮原色产生真实像素变化；
   - `T-0004`（Maria19 `O01` 弧形）：能力声明 `box === false`，而 `H01` 为 `box === true`。

---

## 四、多环境一键验收门禁（Windows + Linux Docker + 瘦客户端）

直接运行项目内置的统一门禁脚本 `scripts/vtp-qa-gate.mjs`（已绑定 `npm run qa:vtp`）：

```powershell
# 1) 全量多环境门禁（接口注册 + Windows 45项单测 + Linux Docker 多字幕/双语/稀疏参数/MP4 实压）
npm run qa:vtp

# 2) 追加远端 GitHub 瘦客户端 (sub-cloud.mjs) 端到端实测
node scripts/vtp-qa-gate.mjs --with-thin-client

# 3) 无 Docker 时的快速本地逻辑门禁（仅作开发期快检，上线前必跑全量 Docker 版）
node scripts/vtp-qa-gate.mjs --skip-docker
```

报告自动落盘：`local_storage/vtp-qa-gate-report.json`，全部门禁为 `PASS`（退出码 `0`）才允许进入云端发布。

---

## 五、安全推云端与 2 秒一键回退铁律

> **未得用户当次对话明确说「推云端」，严禁执行任何线上部署！**

获得明确授权后的标准发布顺序（确保旧内核包永不被覆盖、随时 2 秒原子回退）：
1. 递增版本号（`client/lib/public-key.mjs`、`public/vn_sub_render.mjs`、`package.json`）；
2. 运行 `npm run qa:vtp` 全绿；
3. 运行 `node scripts/release_engine.mjs` 签名内核包，并上传版本化文件 `releases/kernel-bundle-<seq>.json` 到 R2（**绝不删除旧 `<seq>` 包**）；
4. **本 Skill（`skills/vtp-subtitle-author/SKILL.md`）也是 GitHub 更新的一部分** —— 每次执行 `build_sdk_packages.mjs` 与推送 GitHub `subtitle-cloud-engine` 时，必须先清理本地绝对路径并同步打包进 `skills/vtp-subtitle-author/SKILL.md` 一并提交推送：
   运行 `node scripts/build_sdk_packages.mjs` 并推送 GitHub `subtitle-cloud-engine`（同时给上一稳定 commit 打 `v<old>-rollback` 标签）；
5. 运行 `node scripts/deploy_target.mjs vn` 发布统一 Cloudflare Worker（同时覆盖 `vn.vnsubvault.com` 与 `km.vnsubvault.com`）；
6. 更新 `local_storage/rollback-anchor.json` 并执行 `node scripts/rollback_cloud.mjs --dry-run` 与双站 HTTP 200 冒烟验证。
7. **随时 2 秒一键回退**：双击 `一键回退云端.bat` 或运行 `npm run cf:rollback`（加 `--with-github` 同步回退 GitHub SDK）。

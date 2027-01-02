---
name: vtp-subtitle-author
description: "字幕制作、按改动分层快检与真实看图验收 Skill（VTP v1.0）：只保留真正抓 Bug、不浪费时间的 3 条硬门禁（静态单测快检 + 真实看图视觉验收 + 生产浏览器真机收口），按改动范围精准触发，彻底杜绝盲跑全量 Docker 与假验收。凡新建/改造字幕 JS、改主站预览或发布字幕云版本时激活。"
---

# VTP 字幕开发与极简实战验收（v1.0）

> **核心原则**：门禁不是越多越好，而是**快、准、真抓 Bug**。禁止为了改一行前端代码盲跑 3 分钟全量 Docker，也禁止只凭 HTTP 200 / `pixelDiff > 0` 不看渲染图就宣布通过。

---

## 一、开发红线（写代码时一次写对）

1. **文件与接口**：新字幕放 `vtp-effects/<id>.mjs`（小写/数字/短横线），改动后跑 `node scripts/vtp-register.mjs` 生成 `public/vtp-extensions.mjs`。必须导出：
   - `export const meta = Object.freeze({ id, srtMode: 'exact', designSize: { width: 1080, height: 1920 }, params: [...] })`（支持独立字号写 `'fs'`，由 `meta.params` 自动控制网页控件显隐）；
   - 纯同步无状态 `export default function draw({ ctx, width, height, time, state, params, locale, cues, kit, easeOut })`，通过 `kit.resolveStyle` / `kit.drawCaption` 统一处理字体、越语声调与高棉语 `Coeng` 保护。
2. **排版防翻车 4 条硬规范**：
   - **独立字号 `fs`（16–240px）**：只改文字字号并在 `wrap_w` 内自动换行，严禁用 `ctx.scale` 拉变形装饰框。
   - **容器必须按折行真实高度撑开**：牌匾/色条/卡片/纸条/拱门框必须先测文字总高再算框高（如 `viet-v18` 对称增高），多句同屏按真实高度算 Y 间距，杜绝文字溢框、撞徽章、撞行。
   - **完整 TTF 字体**：禁用残缺演示矢量子集；数字参数默认值用 `Number.isFinite(...)` 防 `NaN`。
   - **全站实时 Canvas**：首页卡片与微调弹窗对 `item.style?.vtpEffect` 均走实时 Canvas（不播旧 `.webm`），默认演示文案固定 **20 字符/行**。

---

## 二、按改动分层门禁（改什么测什么，绝不空转）

| 本次改了什么 | 必须跑的最小门禁 | 预计耗时 | 禁止做的无效动作 |
|---|---|---|---|
| **只改前端 UI**（`public/app.js` / `index.html` / `styles.css`） | `node --check public/app.js` + `npm run sync:ver` | **< 2 秒** | 严禁跑 3 分钟全量 Docker 压 29 款字幕 |
| **改 1~3 款字幕 JS**（`vtp-effects/<id>.mjs`） | `node scripts/vtp-qa-gate.mjs --only <id1,id2>` + **`read_file` 亲眼看 `local_storage/qa-frames/<id>_base.png`** | **~15 秒** | 严禁重压未改动的另外 28 款字幕 |
| **改共享字号/排版库**（`vtp-effects/lib/*.mjs`） | `node scripts/vtp-qa-gate.mjs --only viet-v18,viet-v27,viet-v38,viet-v44,jan-j07a` + **逐张 `read_file` 看这 5 张高危带框图** | **~35 秒** | 禁止只看 1 张图就放行全部款式 |
| **改核心引擎**（`vtp-runtime`/`vn-style-merge`/`vn_sub_render`）或**批量新上架** | 全量 `npm run qa:vtp` + 抽查高危带框图 | ~3 分钟 | — |

---

## 三、唯一有效的视觉验收标准（看不到图绝不算过）

凡涉及视觉/字号/布局/UI 改动，**必须用 `read_file` 亲眼看图**（本地 `qa-frames/*.png` 或线上浏览器截图），肉眼核对 4 项，**任一项不达标直接打回**：
1. **不溢框 / 不截断**：文字上下左右完整在画幅和牌匾/卡片/纸条边界内。
2. **不撞装饰 / 不撞行**：不压徽章、不压花纹边框、多行/多句不重叠。
3. **字体与字符正确**：越语声调（`ử/ữ/ộ/đ`）无随机跳细字，高棉语无豆腐块。
4. **默认字号舒展**：20 字符/行默认句居中协调，既不撑爆也不缩成小蚂蚁。

---

## 四、推云端与生产收口（未得当次明确授权「推云端」严禁执行）

1. **绝不复用旧 `?v=`**：Cloudflare 静态 JS 响应 `Cache-Control: public, max-age=31536000, immutable`。只要改前端，必须递增全新版本号（`package.json`、`client/lib/public-key.mjs`、`public/vn_sub_render.mjs`）并运行 `npm run sync:ver`。
2. **最小发布流**：
   ```powershell
   npm run sync:ver
   node scripts/release_engine.mjs && node scripts/build_sdk_packages.mjs
   # 上传 R2 releases/kernel-bundle-<seq>.json 与 engine-manifest.json（不删旧包）
   node scripts/deploy_target.mjs vn
   # 同步本 Skill 并推 GitHub（旧稳定版打 v<old>-rollback 标签）
   ```
3. **2 步生产终审（< 30 秒）**：
   - `npm run qa:live -- --version <ver>`：确认双站（`vn`/`km`）0 旧 `?v=` 残留、manifest 匹配；
   - **真实浏览器打开生产页并看截图**：确认 0 报错 / 0 旧版本 JS、首页 VTP 卡片为实时 Canvas、点开**本次改动的具体卡片**确认视觉 4 项达标且拖 1 个参数画面真变化。
4. **2 秒一键回退**：双击 `一键回退云端.bat` 或运行 `npm run cf:rollback`（加 `--with-github` 同步回退 SDK）。

# Atelier DS 0.6.0

一套基于 Smartisan OS 功能官网、R2 系统组件和 Launcher 视觉结构对照的 **独立** Agent Design System。不是「加点暖色和投影」，也不声称是官方完整主题。组件、字体回退、社会化图卡与工具桌面按照不同参考分层；没有分发原厂 APK、图标、字体或其他内容。

## 开始用，不用先画 Demo

> 在当前项目执行 `npx --yes --package=https://designtime-products.longbonus2.chatgpt.site/downloads/atelier-ds-0.6.0.tgz -- atelier-ds init`，读 `.agents/skills/atelier-ds/SKILL.md`。用我的真实材料写一份 brief，经 check 后 compose，按同类官方页面做视觉验收。

这是公开 npm 格式归档的一句话安装，不代表 npm Registry 已发布。Node 20+，无第三方运行依赖。在项目内安装，不改用户全局配置；已装旧版时可用 `init --dir .agents/skills/atelier-ds-v4` 指定空目录。也可下载发布包离线运行。

```bash
# 使用已拿到的包时
npx --yes --package=./atelier-ds-0.6.0.tgz -- atelier-ds scaffold social --out my-brief
# 编辑 my-brief/brief.json，换上真实文案、链接和有权使用的配图
npx --yes --package=./atelier-ds-0.6.0.tgz -- atelier-ds check my-brief/brief.json
npx --yes --package=./atelier-ds-0.6.0.tgz -- atelier-ds compose my-brief/brief.json --out out
```

直接打开 `out/index.html` 或用自己的静态托管。发布卡和小红书稿输出可编辑 `artwork.svg`，页面里可导出 PNG；运营清单支持浏览器本地存储和打印。Web 产物没有联网依赖，普通导航链接明确指向你给出的 HTTPS 地址。

## 七类载体

- **mobile**：48px 居中标题栏、60px 分组偏好行、可还原的设置。
- **launcher**：九／十六宫格、原创分格图标，经典／白雾／石墨三材质，点击打开真实项目入口。
- **desktop**：TNT 工作空间的职责组织，导航、状态筛选和资料入口。
- **site**：OS 浅色功能页的短标题和实物焦点，不复制原厂画面。
- **launch**：1600×900 产品亮相或观点宣言。
- **social**：1080×1440 中文编辑图卡或观点宣言；允许自有或取得许可的 PNG/JPEG，必须附署名。
- **operations**：可持久化的经营清单、打印和原文入口。

`render all` 仅作低成本浏览。真正项目使用 `scaffold → check → compose` 或直接消费 `src/tokens.json`、`styles/atelier.css` 及分场景 profile，保留已有功能。 [品牌与传播](skill/references/brand.md) · [来源对照](skill/references/source-map.md) · [验收清单](skill/references/qa.md) · [授权边界](NOTICE.md)。

`npm test` 可重试全部构建检查。0.6.0 ：目录与七类场景共享中性深浅色、双段外观控件与材质规范，新增三枚原创物件图标，不保证旧颜色、字级和 CSS 边界在不改动的情况下像素一致；原生 iOS/Android 仅消费设计变量，不包含原厂运行时。

## 深浅配色

Web 默认跟随系统。用根元素 `data-at-mode="light"` 或 `"dark"` 可以锁定；删掉属性恢复自动。导出物料独立，用 brief 的 `artMode` 固定为 `light` 或 `dark`，浏览器切主题不会改变已交付的 SVG/PNG。用于长文、正文与导航的 `link` 不等于用于实心按钮的 `accent`。

## 产品二级页面

`atelier-ds scaffold product-detail --out product-brief` 拿一份真实项目示例，编辑后运行 `atelier-ds product product-brief/brief.json --out product-detail --catalog /`。生成独立、可分享的 URL，不依靠弹窗。模板、规范与真实页面共用配色和切换控件。详见 [二级页规范](skill/references/product-detail.md)。

## 组件手册

[在线组件手册](https://designtime-products.longbonus2.chatgpt.site/system/components/) · [组件规格](skill/references/components.md)。运行 `atelier-ds kit --out atelier-kit` 生成离线手册。34 项组件与范式有状态、用法、键盘说明和可复制 HTML。可单独使用 `components.css` 与 `components.js`；样式复用现有设计变量，脚本不含第三方运行依赖。Web 界面及七类视觉场景已覆盖；Figma、Flutter 原生组件库不在此版本。

---
name: atelier-ds
description: 为移动设置、应用桌面、PC 工具、产品网站、发布与社媒、OPC 运营应用经过 Smartisan OS 功能官网、R2 与 Launcher 资料对照的设计系统。适用于用真实内容产出可操作界面或可编辑物料。
---

# Atelier DS

1. 读 [来源映射](references/source-map.md)、[基础规则](references/foundations.md) 与 [场景](references/surfaces.md)。再读[材质与配色](references/material.md)及[品牌与传播](references/brand.md)，按媒介选择作品、动作或事实作为主角。先区分系统设置、工具桌面和发布官网。以同类造型核对，而不是把一套主题色涂给所有场景。
2. 在已有产品中保留用户的功能、信息和链接。使用 `tokens.json` 映射到实际平台；Web 导入 `atelier.css` 与它相邻的 `tokens.css`、`profiles.css`，在根元素设置 `data-at-profile`。
3. 组件先读 [组件手册](references/components.md)，从 `components.json` 查用法、状态和键盘说明；不要凭空造同类组件。
4. 新内容先用 CLI `scaffold <场景>` 取 brief，替换成真实标题、说明、条目与资料。可选的 PNG/JPEG 只从项目内读取，必须记录署名和许可来源。用 `check <brief.json>` 检查，再 `compose <brief.json>` 生成可部署的静态页面或物料。不要把原项目的模板展示样本当成交付。
5. 产品目录的二级页用 [产品详情页规范](references/product-detail.md) 与 `product` CLI；不要把它实现为覆盖首页的弹窗。
6. 复核视觉、真实入口、键盘、窄屏、文字对比度和空态。确认至少一个生产样例跑通，发布/外联只依当次授权。
7. [验收](references/qa.md) 失败则修复再出稿。提供真实的可打开路径与规格，而不是只提供视觉 Demo。保留未做的原生平台或环境限制。

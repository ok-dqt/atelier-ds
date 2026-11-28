---
name: atelier-ds
description: 为移动端、桌面工具、网站、营销发布、社媒图卡与 OPC 运营文档应用 Atelier 的触感式浅色设计语言。用户要求 Atelier 风格、统一跨媒介视觉或用设计系统交付可操作示例时使用。
---

# Atelier DS

先确认实际任务和输出介质，不把同一张网页卡片套给六种渠道。选择一个场景，保持信息关系和行为不变，然后应用这一套共同的语义变量与材质规则。

1. 读 [基础规则](references/foundations.md) 和 [场景映射](references/surfaces.md)。只取当次所需场景。
2. Web 可以直接引入同目录的 `tokens.css` 和 `atelier.css`。原生 App、Figma 或非 Web 产物读 `tokens.json`，映射到平台的 semantic colors / spacing / typography；不要假装已生成原生组件。
3. 在空闲的项目子目录用 npm CLI 生成草图，例如 `npx --yes @designtime.baihe/atelier-ds@0.1.0 render social --out atelier-output`。示例生成器不会登录、发布或下载素材；用户给的来源和发布许可要另行核对。
4. 加上真实文案、授权图片和实际交互。不要把示意数据当生产数据，也不要留假按钮。继承已有路由、入口、分享范围和无障碍能力。
5. 按 [验收清单](references/qa.md) 检查。至少给一个能打开、能操作的成品；区分本地检查、浏览器检查和线上验收。

视觉承诺：瓷白与暖灰为底，墨色文字承担层级，朱红只强调任务主线；触感来自边线、内高光、按压反馈，而不是堆叠阴影。Smartisan 是参考，不复制其标志、图标、字体、截图或产品命名，不暗示官方背书。

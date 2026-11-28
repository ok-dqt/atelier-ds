# Atelier DS

**给 Agent，也给一个人经营工作室时会做的各种视觉交付。**

Atelier DS 是 DesignTime Studio 的独立设计系统。它从 Smartisan 的材料感、字级和实物控制反馈获得启发，但不复刻某款系统皮肤。共享同一组瓷白、暖灰、墨色、朱红与语义变量；移动端、桌面工具、网站、发布视觉、社媒和经营文档采用不同的信息结构。

## 一句话给 Agent

> 用 Atelier DS 改造当前项目：先运行 `npx --yes @designtime.baihe/atelier-ds@0.1.0 init`，读 `.agents/skills/atelier-ds/SKILL.md` 和本次场景的参考；先做一个我能打开的示例，保留原有功能，再按清单验收。

需要 Node.js 20+ 以及能执行命令的 Agent。安装只写当前项目，不改全局设置；Agent 不自动发现时，要求其直接读取上述文件。不会覆盖非空 Skill 目录。

```bash
npx --yes @designtime.baihe/atelier-ds@0.1.0 doctor
npx --yes @designtime.baihe/atelier-ds@0.1.0 list
npx --yes @designtime.baihe/atelier-ds@0.1.0 render all --out atelier-demo
npx --yes @designtime.baihe/atelier-ds@0.1.0 render social --out atelier-social --title '一条流程跑两遍' --subtitle '先梳理，再独立验收。'
```

打开示例目录里的 `index.html`。桌面、移动、网站可交互，发布卡和社媒卡为离线 HTML 画布，经营清单可用浏览器打印。社媒原图要自行换成有权使用的图片，导出 PNG/JPG 需浏览器或设计工具；CLI 不上传、不发布、不做全局安装。示例含虚构内容，非产品实测数据。

## 设计系统内容

- **Foundation**：[`tokens.json`](src/tokens.json) 是唯一语义变量源；`npm run build` 生成 CSS。
- **Web primitives**：`@designtime.baihe/atelier-ds/tokens.css` 和 `@designtime.baihe/atelier-ds/atelier.css`，在支持 CSS 导入的打包器中引用，或复制二者到同一目录作为独立样式。
- **场景与验收**：[基础规则](skill/references/foundations.md)、[六类场景](skill/references/surfaces.md)、[验收清单](skill/references/qa.md)、[项目路线图](docs/ROADMAP.md)。
- **运行方式**：无第三方运行依赖；CLI 禁止越出工作目录，也不覆盖已有文件。也可将 Skill 目录作为普通文档使用。
- **兼容范围**：首版交付 Web 模板、CSS 和可跨平台映射的 token，不包含原生 SwiftUI/Flutter/Figma 插件或自动社媒发布。

开发验证：`npm run build && npm test`。授权与来源见 [NOTICE](NOTICE.md)；原创代码和文档采用 [MIT](LICENSE)。

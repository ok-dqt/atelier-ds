# 产品详情页

- 产品卡片是普通链接，提供可独立分享的 URL。详情是一页，不套首页的弹窗，也不要求 JavaScript 才能打开。独立页面保留面包屑、底部返回与浅／深切换，和目录共用同一套 tokens。
- 顺序：类别与名称、用户能得到什么、一个明确的主操作、能力说明、开始步骤。主操作用钴蓝；第二入口和边线保持中性。实际条件写清，例如演示只用样例数据。
- 展示区只放一件与产品含义相符的物件：一层材料光、一道接触阴影。底色为纯白或中性石墨，不用厚阴影、整片彩色或复制第三方品牌素材。
- 窄屏按阅读顺序堆叠，主操作先于物件；对 320px 的长命令与按钮换行做测试。
- `atelier-ds scaffold product-detail --out product-brief` 后编辑 `brief.json`；`atelier-ds product product-brief/brief.json --out output --catalog /`。链接须为 HTTPS 或明确的站内绝对路径。生成物包含本地 CSS、SVG 和外观脚本。

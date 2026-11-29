# 陈列、物件图标与深浅色

## 三种职责不混用
- 框架是陈列台：纯白或中性石墨；大面积底色、常态边线、前景正文不能含蓝灰底色。用留白、对齐和一道接缝组织内容；不要把各产品颜色铺满卡片。
- 控件是行为：主操作才用强调色；物件上的蓝色只用于一个较小的功能细节。品牌主操作与交互强调统一为钴蓝（`button-studio`、`accent`、`link` 各有语义）。危险语义才使用红色，不将红色用作品牌主色。深浅切换统一使用 `appearance.css`、`appearance.js` 和带文字的双按钮组，`aria-pressed` 同步。首次明确显示浅色，选择在同一浏览器保存；键盘 Tab 和 Enter 可用，触控目标至少 44px。
- 产品图标是实物：玻璃、纸、钢各自用不同的边缘、厚度与反光。不用同一块圆角底加白色符号来假装是整套拟物图标。导航与功能图标保持简单。

## 物件验收
- 共用 112 单位画板、左上光、轻微中性接触阴影；形状轮廓优先，细节不跨越物件层级。同一物件最多一个高饱和视觉焦点。实际尺寸先看 62、66、88px，再看放大图。
- 雷达：区别外圈金属、玻璃内圈和工作区，扫掠不过曝。简历：纸与夹板边界明确，金属夹真的压住纸，不堆假文字。圆规：图纸线退到背景，支臂、轴、针尖组成轮廓，只给转轴一小块蓝色。
- `objects/` 是三件原创 SVG 示例，而非可互换的通用装饰。
- 物料外观与工具界面分开：图卡输出外观由 brief 的 `artMode` 确定，查看界面的深浅切换不应该改变已生成的 PNG/SVG 内容。

## 现代轻拟物补充
- [Cultured Code 的 Things for Big Sur](https://culturedcode.com/things/blog/2020/11/new-things-for-macos-big-sur/)：借鉴蓝色承托白色物件和单一阴影，去掉皮革缝线和多重暗边。
- [Apple 图标规范](https://developer.apple.com/design/human-interface-guidelines/app-icons/)：借鉴突出轮廓、避免过细线条；不模仿系统自动生成的高光。
- [Sebastiaan de With 的 Halide 图标](https://dribbble.com/shots/5066013-Halide-Icon)：用光圈结构说明相机本身。雷达借鉴一个读数层和一圈金属边的分工，不做蓝色外壳。
- [Lux 的 Orion 设计记录](https://www.lux.camera/orion-from-idea-to-launch-in-45-days/)：从真实物件提取少量具识别度的结构；此处不采用其 CRT 质感作为页面底色。
- [Iconfactory 的 xScope](https://apps.apple.com/ro/app/xscope-4/id889428659)：测量工具以功能轮廓为主；Atelier 的制图网格和转轴只辅助识别。

## Smartisan 证据
- [Paco 的 Smartisan Clock](https://dribbble.com/shots/1544960-Smartisan-Clock)：白色载体保持安静，黑表盘集中对比，红针只提示计时。取表面层级，不照画表盘。
- [Chou Chen 的 Smartisan Service Icon](https://dribbble.com/shots/3161875-Smartisan-Service-Icon)：中性色衬单一集中色，细节服从小尺寸辨识。
- [HAN HAN 的 Smartisan OS 图标重绘](https://www.behance.net/gallery/100723205/icon-for-Smartisan-OS)：对照新旧图，先认轮廓，再认物件色。其活泼的高饱和不像目录需要的秩序，因此不取其配色。
- [Tom Tang 的官网重设计](https://www.behance.net/gallery/58140645/Smartisan-Website-Redesign-2)：社区练习而非官方原稿，用来对照产品陈列，不作系统色依据。
- [Paix Chan 的 Smartisan OS UI Kit](https://www.figma.com/community/file/1419385240874679870) 原文件网页无法读取，用 [UI Skill 的公开映射和真机说明](https://github.com/lemonteaau/smartisan-ui-skill)交叉核对分段控件状态；不声称测量了 Figma 原稿。

页面和示例均原创实现，无第三方原图拷入。

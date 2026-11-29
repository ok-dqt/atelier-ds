# 产品目录：Smartisan 方向云端验证
基线：已上线目录对应源码 8c2fe93。未合入 Mac 的未发布候选分支，也未对线上执行部署。

## 先区分两种参考
- [Smartisan T2 官网的设计原稿](https://dribbble.com/shots/2465197-Smartisan-T2-Website)：全页只承担陈列与阅读；从深色的大色块到高反差文案，色彩不跟着每个功能换。白色方向另参考[坚果 Pro 2 官方规格中的纯白、碳黑与酒红](https://www.smartisan.com/jianguopro2/specs)，不是从手机外壳截取网页色值。
- [Smartisan OS 桌面，设计师 Paco 原稿](https://dribbble.com/shots/1006434-Smartisan-OS)：规则分格负责秩序，格内物件才有自己的轮廓和局部色彩。保留同一光向与视重，不给物件套同一个发光色块。
- [Calculator](https://dribbble.com/shots/1009776-Calculator-for-Smartisan-OS)、[Search](https://dribbble.com/shots/2705426-Smartisan-OS-Search-icon)、[Bamboo Paper](https://dribbble.com/shots/2700370-Bamboo-Paper-icon-for-Smartisan-OS)：金属、玻璃、纸要分别用边缘厚度、内反光和折痕表达。三种不同材质不共用一条大渐变。二级控件不是产品图标。
- [方迟谈 T1](https://itgonglun.com/episodes/66)、[R1 的 OS 功能](https://www.smartisan.com/r1/os)：细节服务于功能，而非让页面充满装饰。
- [Smartisan UI skill](https://github.com/lemonteaau/smartisan-ui-skill) 的组件状态和真机对照方法用来查漏；[非官方 Launcher](https://github.com/rianlu/smartisan-launcher-maintained) 是桌面方向参考。目录不嵌第三方素材，不照搬 Android 外壳。

## 目录里的落点
- 三枚原创 SVG：金属外圈与凹进的墨绿雷达玻璃；酒红夹板、冷白纸与金属夹；蓝灰制图床、钢制圆规与黄铜转轴。统一左上入光、正视图与接地阴影，形体区分；再用 62/66/88px 实际尺寸读图。
- 大面积只用纯白、灰白、石墨。酒红集中到详情主操作和键盘反馈，不用来染卡片。暗色单独给底面、接缝、强调、遮罩和按压态。正文与控件不套用浅色值。
- 首页保留独立站的留白、分格和三个原链接。小屏改整行触控；详情是同套主题，关闭回到触发项。目录规则独立于已发布的全域指南，先不扩散。

## 云端验证
Chrome 1363 CSS px：三项详情的打开、关闭、焦点返回；Escape；浅色与深色切换；图标加载。390 px 浅色、320 px 深色：验证窄屏布局和最长 JobRadar 详情，无横向溢出；分别观察主操作、次操作、命令换行和弹层背景。窄屏为 Chrome 模拟宽度，未进行实体 iPhone/Safari 测试。

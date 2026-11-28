# 视觉基线与来源

本项目不是 Smartisan 的官方设计系统。以下均作参考，产物用自己的构图、图标和产品素材。

| 层 | 对照来源 | 来自观察的规律 | 实际落地 |
|---|---|---|---|
| L1 官网功能页 | [OS 6.x](https://www.smartisan.com/os/#/6-x)、[闪念胶囊](https://www.smartisan.com/os/#/ideapills)、[大爆炸](https://www.smartisan.com/os/#/bigbang)、[一步](https://www.smartisan.com/os/#/onestep)、[好看](https://www.smartisan.com/os/#/beauty) | 在 1363px 复核：功能页 48px 居中标题、双层浅色头和细分隔；中性灰光场、局部钴蓝工程图、精细物件。6.6 主宣传则单独采用深靛暗场。 | site 使用浅色功能页构图；launch 单独使用暗场；社媒继承物件、标题、主视觉层级，而不是复制网页导航。 |
| L2 手机系统组件 | [smartisan-ui-skill 固定提交](https://github.com/lemonteaau/smartisan-ui-skill/tree/3472aac44a30f150b078a3d007f1d09d7865ba87)、[R2 真机记录](https://github.com/lemonteaau/smartisan-ui-skill/blob/3472aac44a30f150b078a3d007f1d09d7865ba87/references/device-behavior.md) | 6dp 节奏、48dp 居中标题栏、60dp 分组设置行、凹陷型分段、按下反馈和细灰条纹。 | 6px / 48px / 60px 映射到 Web；10px 分组、陷下分段和带内阴影开关。弱对比原参考提升到可读标准；这是有意差异。 |
| L3 桌面组织 | [TNT 工作站](https://www.smartisan.com/tnt/os)、[R1 操作系统](https://www.smartisan.com/r1/os) | 工具主导，窗口和任务不挤在营销风格的卡片墙。 | 冷灰工作台、轻窗口边缘、左导航右工作区。非 TNT 像素规格。 |
| L4 Launcher | [Android 维护版](https://github.com/rianlu/smartisan-launcher-maintained)、[资源样式](https://github.com/rianlu/smartisan-launcher-maintained/blob/main/res/values/colors.xml)、[尺寸](https://github.com/rianlu/smartisan-launcher-maintained/blob/main/res/values/dimens.xml)、[主题说明](https://github.com/rianlu/smartisan-launcher-maintained/tree/main/themes) | 原 APK 派生：九／十六宫格、独立格槽、图标与材质分层、白雾、透明主题。Android XML 混有 AppCompat 默认，不全是 Smartisan 独有规格。 | 原创珐琅图标、经典／白雾／石墨三材质、两种网格密度和真实 HTTPS 入口。白雾是原创半透明外观，不是原主题复刻文件。 |
| L5 其他项目 | [SmartisanOS 项目索引](https://github.com/CashewTeam/awesome-smartisanOS) | 音乐、天气、时钟等复刻用于交互交叉参照，不证明第三方有官源资产再授权。 | 不依赖这些源码和原始素材。 |

验收时将差异分成可变项（品牌、文案、权利限制、对比度）与视觉错误（暖奶油底、普通大圆角卡、全局红色、装饰机箱、没有主次）。出现后者则修稿，不用自动测试替代设计审查。

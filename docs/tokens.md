# 设计 token 与证据索引

> 历史档案：本文对应早期组件或静态研究，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

凝光参数请先看[复刻手册参数表](material-replication.md#5-参数表调参顺序与复刻误差)，实验默认值全部为 D 原创近似；APK 的创建菜单模糊进度乘数30（送入 RenderEffect 的局部像素尺度）、饱和1.8（无量纲）、工具栏 blur builder 默认30的定义/调用与条件在[专项证据](material-evidence.md#41-创建菜单模糊和饱和是真实调用不是形容词)。不能将 Android 半径直接当 CSS sigma，也不能作为系统全局 token。

S1=资源定义；S2=业务引用/静态调用；D=演示自定。S1/S2 的高置信度只对静态事实，运行效果未验证。以下路径均相对于原 APK 解码根目录，不是本仓库中的厂商文件。

| Token | 值 | 作用域、来源与链路 | 等级 / 置信度 |
|---|---|---|---|
| card.radius | 20dp | `res/layout/item_note_card.xml:2` 与 `item_search_note_card.xml:2` → `res/values/dimens.xml:1366 coui_round_corner_xl`；NoteCardView 读取属性 | S2 / 高；曲率未知 |
| card.padding.x/y | 16dp / 14dp | 普通卡片 `item_note_card.xml:4` → dimens dp_16/dp_14 | S2 / 高 |
| card.gap.bottom | 12dp | 两种卡片根 layout_marginBottom → dp_12 | S2 / 高 |
| search.card.padding | 14dp | `item_search_note_card.xml:4` | S2 / 高 |
| card.title | 16sp，weight 600，最多2行 | 普通卡片 `:6`，搜索卡片 `:5`；sans-serif-semibold | S2 / 高；字形未知 |
| card.summary | 13sp，lineSpacingMultiplier 1.1，最多3行 | 普通卡片 `:7` → `styles.xml:13479–13481 couiTextBodyS` → `dimens.xml:1728 coui_spacing_multiplier_body_s` | S2 / 高 |
| search.summary | 12sp，倍数1.33，最多3行 | 搜索卡片 `:6` | S2 / 高 |
| card.time | 12sp / 400 | 两种卡片 tvUpdateTime；普通卡片上间距8dp，搜索4dp | S2 / 高 |
| home.fab.size | 56dp × 56dp | `res/layout/activity_home.xml` fab_container / fabButton → dimens dp_56 | S2 / 高 |
| editor.body | 16sp、左右24dp、底12dp | `res/layout/item_rich_note_text.xml:4` → common_margin；includeFontPadding=false | S2 / 高（条目级） |
| background.default | #fff0f1f2 | `res/values/colors.xml:1601`；activity_home → couiColorBackgroundWithCard → Theme.COUI 映射 | S2 / 高；主题覆盖未知 |
| card.default | #ffffffff | `res/drawable/bg_home_note_card.xml` → couiColorCard → `colors.xml:1614` | S2 / 高 |
| label.primary | #e6000000 | `colors.xml:1791`，Theme.COUI label mapping，卡片引用 | S2 / 高 |
| label.secondary | #8a000000 | `colors.xml:1800`，卡片引用 | S2 / 高 |
| background.dark.candidate | #ff000000 | Theme.COUI.Dark `styles.xml:8461` → `colors.xml:1602` | S1 / 高；实际采用未知 |
| card.dark.candidate | #1affffff | Theme.COUI.Dark `styles.xml:8465` → coui_color_card_dark | S1 / 高；实际叠色未知 |
| label.dark.candidate | #e6ffffff / #8affffff | colors 的 primary_dark / secondary_dark 与 values-night 对应条目 | S1 / 高 |
| sheet.radius.generic | 28dp | dimens:420–421 → coui_round_corner_xxxl:1381 | S1 / 高；Notes具体sheet未知 |
| search.height.generic | 52dp | dimens:1451 coui_search_view_height；另有 wrapper 40dp，不是同一个量 | S1 / 高；不能充当所有搜索栏高度 |
| navigation.alpha | 200ms，cubic(0.33,0,0.67,1) | HomeBottomNavigationLayout `<clinit>` 与 `e`，见研究报告 | S2 / 高 |
| history.buttons.alpha | 200ms，曲线未知 | home/search/manager/m `F()`，setDuration 后 start；无该局部 interpolator 设置 | S2 / 高 |
| slide.enter.generic | 350ms，X:100%→0%，cubic(0.3,0.1,0.3,1) | res/anim/coui_open_slide_enter.xml + 对应 translate_interpolator | S1 / 高；业务实际触发未知 |
| card.shadow | 未知 | 背景 shape 无阴影；未完成 COUI 阴影运行链追踪 | 未知 |
| font.actual | 未知 | family 名不等于实际设备字体文件及中文 fallback | 未知 |

颜色使用 Android `#AARRGGBB` 记法，不能直接把八位字符串作为 CSS `#RRGGBBAA` 复制。例如 `#e6000000` 应映射 `rgb(0 0 0 / 90.2%)`。

## 演示中自定的参数（不是原版规范）

- 页面限宽 640px、页边距20px、页标题32px；桌面外部衬底和宽屏间距。
- 强调色 #a84313 / 暗色 #ffc39e；正文 #191a1c / #f2f2f2、次文字 #666970 / #b6b8bd。为可读性而选，不宣称等于原主题色。
- 搜索触区48px（高于原组件内部某些尺寸）；工具按钮48px；底部导航胶囊与阴影。
- 编辑器标题24px、正文16px、工具栏布局；菜单及编辑层的进入场景映射。
- 卡片20px圆弧不是 COUI 连续曲率；普通摘要 CSS line-height 1.35 为可读性调整，不是假称原 Android 的1.1视觉等价。
- 删除确认和本地收藏是原创交互；不冒称恢复原产品的所有功能。

## 原版一致性复核

对以下13个文件与从原 APK 新解码出的文件做字节比较：Manifest、apktool.yml、activity_home、item_note_card、item_search_note_card、item_rich_note_text、activity_note_editor、values/dimens、values/colors、values-night/colors、values/styles、coui_open_slide_enter、其 translate_interpolator。均一致。

另对完整新解码中的四个 Smali 做字节比较：NoteCardView、HomeBottomNavigationLayout、home/search/manager/m、AINoteHomeActivity。均一致。其他文件为原目录静态辅助查看，没有把所有文件都称为独立复核通过。

供后续拥有合法样本的人重做：使用 Apktool 2.12.1 解码 APK；核对[档案目录](archive/README.md)的 SHA-256 与版本；按本页符号检索；逐层解析 @dimen / @style / ?attr，优先业务调用链，单独记录限定符。不要为了复现本报告而上传 APK、完整资源或 Smali。

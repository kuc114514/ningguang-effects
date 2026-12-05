# 研究报告

> 历史档案：本文对应早期组件或静态研究，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

本页保留 Notes 基础设计研究；材料实现参考 [凝光详细复刻手册](material-replication.md)，其依据集中在[凝光材料证据专项](material-evidence.md)。已核实 ColorOS 17 官方页面对“凝光视效”的明确称谓，但尚未取得官方底层算法规范。下文“未验证官方设计规范”指像素/算法规范，而非否认已核实的术语与产品归属。

## 1. 方法与可信度

研究对象是单个 Notes APK 样本，不是系统镜像或跨版本组件规范。Manifest 包名、apktool.yml 版本信息、APK 摘要用于绑定样本；七个 DEX 的存在不表示全部类都已审计。

步骤：
1. 以 SHA-256 绑定样本，使用 Apktool 独立解码后核对关键文件。
2. 从 `activity_home.xml`、普通/搜索卡片、富文本条目读取布局属性，再解析 dimen、style、theme、color 引用。
3. 区分应用布局与 `coui_*` 通用库定义；查看 Smali 是否构造/设置参数，记录方法与行区间。
4. 用新解码结果逐字节复核关键文件；公开归纳和短定位，不发布完整反编译文件。
5. 按抽取的参数独立编写 Web 实现，用明确标记的自选参数补全未知部分。

分级：**S1** = 资源静态定义（高置信度确认“存在”，不保证被用）；**S2** = 业务布局引用或 Smali 设置调用（高置信度确认静态连接，运行效果未验证）；**R** = 真机运行验证（未验证）；**D** = 演示自定（不是原版证据）。同一个数值的静态存在置信度可以很高，而实际屏幕效果置信度仍未知。

行号来自 Apktool 2.12.1 的格式化输出，重新解码版本不同可移动；应优先用文件名、符号和方法定位。基准是默认 `res/values` / `res/layout`；资源限定符、设备密度、字体比例、系统主题、运行时覆盖可改变结果。不是全面枚举所有横屏、折叠屏、平板、语言或 API 分支。

## 2. 组件与信息结构

| 区域 | 已验证静态结构 | 独立复刻取舍 |
|---|---|---|
| 首页 | `activity_home.xml` 根 HomeRootLayout、COUISidePaneLayout、ViewPager2、COUIToolbar、NoteSearchPanelView | 单列列表；宽屏限宽；不模拟系统侧栏和多窗 |
| 底部导航 | COUIBottomFloatingNavigationBar；`menu_home_tab_navigation.xml` 为 notes / notebooks 两项 | 演示为“全部 / 收藏”，是本地过滤功能，不冒充原版 notebook |
| 新建 | HomeCreateFabContainer + COUIFloatingButton；56dp；关闭 FAB 自身 expand animation 的 XML 标记 | 56 CSS px 新建按钮，直接打开编辑器，无 AI 创建菜单 |
| 普通卡片 | NoteCardView；标题、摘要、时间、更多入口、选择框和条件标签容器 | 保留文字层级和留白；用独立菜单编辑收藏/删除 |
| 搜索 | 首页工具栏 COUISearchBar；搜索覆盖层与独立搜索卡片；Smali 可定位历史按钮动画 | 当前浏览器纯文本即时过滤，无历史上传、语义检索 |
| 菜单 | `menu_home_toolbar.xml` 搜索、选择、最近删除、设置；编辑菜单族另存资源 | 仅演示本地主题、说明；不声称完整复刻原菜单 |
| 编辑 | `item_rich_note_text.xml` RichEditText；手机 Web 编辑相关 fragment 也存在 | 原生 textarea；不复用私有 richtext SDK、HTML 编辑资源 |
| 多选/底栏 | HomeBottomNavigationLayout 包含隐藏的 COUIBottomFloatingEditToolbar | 演示不实现批量操作 |

`AINoteHomeActivity.smali:1298–1304` 把绑定对象里的 HomeRootLayout 交给 `setContentView`，提供业务主页面静态连接。`item_search_note_card` 在 DataBinderMapper 相关类中出现只能证明绑定注册，不能据此证明用户曾实际走过搜索结果路径。

特别注意：原 APK 中确实还存在 `activity_note_editor.xml` 的简化编辑布局，独立复解码证明不是修改版混入。但仅有文件并不能确定它就是主要编辑界面，所以不以其 24sp 标题等值推断全应用编辑规范。

## 3. 圆角、留白与阴影

卡片 20dp token 通过 `coui_round_corner_xl` 与 `noteCardCornerRadius` 连接。`NoteCardView.smali:185–193` 读取此属性，默认 `dp_20`；`:92` 调用 `RoundCornerUtil.isSmoothRoundRectOn()`，`:568–582` 涉及 OutlineProvider。说明圆角存在实现和设备条件，不能仅凭半径重建完整曲率。

普通卡片的 16/14dp 内边距、12dp 下间距形成宽松阅读节奏。搜索卡片摘要更紧凑，必须分别建 token，不应让搜索结果与普通卡片共用所有文字参数。

`bg_home_note_card.xml` 的填充来自 `?couiColorCard`，本身没有声明阴影。COUI 通用 `coui_shadow_*` 中存在光源/elevation 等定义，但没有完成该卡片到特定阴影参数的运行链追踪。**卡片精确阴影未知**。Web 卡片不加阴影，底部悬浮控件的阴影是演示自定，不是厂商测量值。

## 4. 动效：哪些参数可以复用，哪些不能

- **应用导航透明度**：`smali_classes3/com/oplus/aipaper/feature/home/widget/HomeBottomNavigationLayout.smali`，`<clinit>:91–103` 构造 `(0.33,0,0.67,1)` PathInterpolator；`e(...):463–479` 对 ViewPropertyAnimator 设置 alpha、`0xc8=200ms` 和该插值器。确认有调用点，不确认所有显示/隐藏分支或是否总执行。
- **搜索历史控件**：`.../home/search/manager/m.smali` 的 `F():470–529`，分别对删除历史、删除全部、完成按钮设置 alpha，时长均 200ms。这个局部片段没有显式设置 interpolator，不能补写为导航曲线，也不是整个搜索页面进入时长。
- **通用 COUI 滑动**：`res/anim/coui_open_slide_enter.xml` translate 从 X=100% 到 0%，350ms，引用 `coui_open_slide_enter_translate_interpolator.xml`，曲线 `(0.3,0.1,0.3,1)`；同一 set 的 alpha 为 1→1，不是淡入。这里只确认资源定义，未确证 Notes 当前跳转执行该资源。
- `coui_ease_out.xml` 定义 `(0.3,0,1,1)`；不能因名称像“ease-out”而替换成 CSS 默认 ease-out。它也不等于上面的 slide translate 曲线。

演示用 200ms 导航/弹层淡入以及 350ms 编辑器平移来展示两类节奏，**场景映射是设计选择**。菜单弹簧参数、手势跟手、刷新率适配、系统返回转场、键盘同步动画、系统缩放系数：未知或未验证。尊重 prefers-reduced-motion，比机械复用动效优先。

## 5. 字体与系统依赖

普通卡片标题引用 `sans-serif-semibold` / weight 600，搜索摘要与时间引用 `sans-serif-regular` / 400，富文本条目引用 regular。这些是系统 family 名而非可分发字体许可证，也不能据此认定字形就是某款 OPPO Sans。中文 fallback、系统主题字体、字重合成和字体缩放由设备决定。

演示使用 `system-ui, sans-serif`，不嵌入字体；Compose 使用 `FontFamily.SansSerif`。行距倍数从 Android 排版迁移为 CSS `line-height` 或 Compose 显式行高不是数学上完全等价，因为基线、字体 padding、字形度量和文本引擎不同。`RichEditText` 的 `includeFontPadding=false` 不能保证 Web textarea 得到相同排版。

COUI、Oplus richtext、设备圆角能力及系统主题属于实际依赖。独立实现不链接这些库，不声称能复用其私有 API、签名权限或系统能力。

## 6. 暗色不是简单反色

应用 Manifest 指向 AppTheme；首页 Activity 指向 AINoteHomeTheme → HomeAppTheme → Theme.COUI.Orange。AppTheme 则继承 Theme.COUI.Yellow；不能将两者主色混为一谈。

基础 Theme.COUI 把背景/卡片/文字映射到 COUI 颜色资源；显式 Theme.COUI.Dark 中 `couiColorBackgroundWithCard` 指向 `_dark=#ff000000`，卡片指向 `_dark=#1affffff`。但 `values-night/colors.xml` 的不带后缀背景仍为 `#ffffffff`。这说明必须解析实际选用的主题和运行时策略。本研究没有完成运行时主题切换追踪，因此**原版深色最终像素未知**，只列候选定义。

演示选用黑底与不透明 `#1a1a1a` 卡片近似 10% 白叠加黑底，正文颜色为高对比自选值。不是截屏采样；不将任意背景上的 alpha 色压平为固定等价值。

## 7. 无障碍与改进

原版布局具有部分 contentDescription、importantForAccessibility=no（装饰视图）、start/end 和 locale 对齐；也有局部空描述，不能仅凭静态属性评定 TalkBack 全流程合格。原版文字对比度取决于实际叠色与主题，未做合规认证。

演示所有按钮至少 48px 触区，FAB 56px；保留缩放；表单显式 label；可见焦点；dialog 使用浏览器原生焦点约束；ESC/取消、焦点返回、保存状态 live region；仅按钮禁文本选择，正文可选择。输入不少于16px，支持安全区、dvh、减少动效、系统暗色初始值。语义按钮负责整张卡片入口；标题两行、摘要三行是默认视觉近似，完整内容在编辑器可读。

仍需真机 TalkBack、软键盘遮挡、200% 字号、RTL、低视力对比度、折叠屏和系统返回测试。不要把浏览器窄屏截图等同于真机触摸体验认证。

## 8. 未覆盖范围

没有官方设计规范验证，没有证明 APK 发布渠道/签名证书真实性，没有运行原应用或修改它；没有手写/录音/AI/同步/联网服务/数据格式兼容性结论。没有穷尽所有资源限定符和混淆代码分支。版本标记不能证明这是整个 ColorOS17 的稳定通用规范。研究目标是可追溯的样本设计提炼，而不是品牌仿冒或完整产品克隆。

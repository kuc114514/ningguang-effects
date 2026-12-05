# 独立复刻步骤与平台映射

> 历史档案：本文对应早期组件或静态研究，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

**凝光视效详细复刻优先看 [专项手册](material-replication.md)**：完整可运行实验室、逐层合成、公式/参数、触点弹簧、配置复制、Android背景采样路径与降级。[对应原包与官方证据](material-evidence.md)用于确定可准确映射的边界。本页保留原有笔记业务演示与基础 Compose 接入。

## A. Web：本仓库可直接运行

1. 复制 `demo/` 的三份文件，保持相对路径。运行方式见 README；无构建步骤、包管理器或远程依赖。
2. 先把 `style.css` 顶部语义颜色替换成你自己的产品色。已证实的尺寸与字体事实见 tokens；不要把所有 CSS 数值都当作原版规范。
3. 卡片采用 `20px` 圆角、普通态 `14px 16px` padding、`12px` gap。Android dp 到 CSS px 仅作为逻辑尺寸近似，不能按屏幕物理像素一比一。
4. 标题 16px/600，普通摘要为13px但行高自定1.35；搜索态改为12px/1.33、四边14px。系统字体保证独立分发，不复制厂商字体。
5. 状态集中在 `notes/filter/current/dark`；DOM 文本通过 textContent 写入，用户输入不作为 HTML 执行。持久化 namespace 与任何真实产品隔离；解析失败回退，写入失败提示。
6. 编辑层 350ms 的进入曲线来自通用资源定义，但应用到独立编辑器是自定；菜单200ms淡入亦仅展示节奏，不能声称原版菜单正是此参数。
7. safe-area、dvh、overscroll-behavior 处理手机视口；按钮 active 反馈，hover 仅在精细指针设备启用；不禁止缩放。prefers-reduced-motion 覆盖动画。
8. 本地数据敏感性由使用者负责：本演示不是加密笔记软件；浏览器同源脚本、开发者工具可以访问 localStorage。不要输入真实敏感信息，清除网站存储即可删除演示数据。

### 手工验收

新增标题/正文 → 保存 → 搜索关键词 → 进入编辑修改 → 收藏 → 切到收藏过滤 → 刷新确认持久化 → 菜单切暗色 → 删除时先取消再确认 → 空结果提示。用键盘 Tab/Enter/ESC 操作；检查对话框焦点返回。离线打开复制出的目录；网络面板应无第三方请求。移动真机另查输入法、滚动边界和安全区。

## B. Android Compose：原创最小组件与实施路径

`examples/StudyCard.kt` 是独立原创组件示例，不是反编译代码的翻译，也不是完整 APK 工程。它依赖 AndroidX Compose Foundation / Material3 / UI；尚未安装完整 Android SDK 构建，因此不得称为编译验收通过。

1. Android Studio 新建 Empty Activity（Compose），选择你自己的包名和项目主题。此独立方案可按项目需要设最低版本，不必照搬原 APK 的 minSdk33。
2. 保留模板的 Compose BOM 与编译插件版本，避免混搭；加入 `StudyCard.kt` 到相同包路径，调用 `StudyCard(title, summary, time, onClick={...})`。
3. 外层 `LazyColumn(contentPadding=PaddingValues(20.dp), verticalArrangement=Arrangement.spacedBy(12.dp))`；卡片已含内部padding，不要再给 item 下边距造成双倍间隔。
4. 首页 `Box` 叠放列表、底部胶囊分段按钮和 56dp 新建按钮。`WindowInsets.safeDrawing` 处理状态栏与导航区域，编辑页用 `imePadding()`；不要把系统导航栏高度写死。
5. `ViewModel + StateFlow` 管理 notes/query/filter/editor，使用 Room 持久化，不用 `remember` 当持久存储。编辑器先写草稿，保存后事务提交；系统返回处理未保存草稿，菜单删除带确认。设置窗口尺寸类后再扩展双栏，不从单个手机布局推断平板布局。
6. `MaterialTheme` 映射语义色：background/surface/onSurface/onSurfaceVariant。复刻评估阶段固定 palette，避免 dynamicColor 改写结果；产品化可提供动态色作为用户选项并标明与样本不同。
7. 局部透明度 `animateFloatAsState(animationSpec=tween(200,easing=CubicBezierEasing(.33f,0f,.67f,1f)))`。编辑页面滑入可使用 `slideInHorizontally(tween(350,easing=CubicBezierEasing(.3f,.1f,.3f,1f))) { it }`，但这是通用候选的独立场景映射，不是已验证原业务调用。
8. 最小触区48dp，不用16dp视觉图标尺寸当点击区域。文字使用sp，开大字体预览；图标必须原创或来自明确可用的开源库并附其许可。为图标添加描述，装饰图案描述为空；TalkBack 与键盘/D-pad 单独验收。

| 原样本语义 | Web | Compose | 精确度限制 |
|---|---|---|---|
| 20dp卡片圆角 | border-radius:20px | RoundedCornerShape(20.dp) | 普通圆弧不等于厂商smooth curve |
| 文本sp与family | rem/px + system-ui | sp + SansSerif | 字形、基线、系统字体替换不同 |
| Android ARGB | rgb(r g b / alpha) | Color(0xAARRGGBB) | 叠色底层必须相同 |
| PathInterpolator | cubic-bezier | CubicBezierEasing | 时长可能受系统动画比例影响 |
| ViewPropertyAnimator alpha | opacity | graphicsLayer alpha | 不等同布局尺寸/可点击性变化 |
| COUI浮动导航 | 原创pill buttons | 自建Row/Surface | 不复用COUI光照材质/系统阴影 |
| theme attribute | CSS语义变量 | MaterialTheme语义色 | 实际主题运行链尚不完整 |
| rich editor | textarea | BasicTextField | 不含手写、富文本、协作能力 |

## C. 无法精确复刻的边界

原厂连续圆角的完整几何、光源投影、字体和字形、系统级模糊/材质、刷新率与触控时序、动画中断/反向、IME同步、系统返回转场以及设备主题动态行为均未完成运行证据验证。正确方法是建立拥有授权设备上的同场景录屏、帧采样、配置记录和可访问性测试，而不是根据资源名臆造参数。

独立实现只能复现已确认的设计关系与候选参数。不得导入 APK 中的布局、Smali、图片、字体或商标以“提高还原度”；不要声称二进制兼容或提供原产品服务接入。

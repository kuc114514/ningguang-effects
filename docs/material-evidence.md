# 凝光视效：证据、机制与不可见边界

> 历史档案：本文对应早期组件或静态研究，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

核验日期：2026-12-05。先看[可执行复刻手册](material-replication.md)，再用本页判断哪些可以映射、哪些只能近似。研究对象为[档案目录](archive/README.md)所列 SHA-256 样本，依据独立七 DEX 解码结果。

## 1. 官方名称与 ColorOS 17 归属：这次已获得明确证据

官方入口 https://www.coloros.com/ 当日实际跳转至 https://www.coloros.com/version/coloros17/ ，标题为“ColorOS 17 超流畅 更懂你”。页面“流体设计”说明设计覆盖视效、动效、触控反馈，并称极光引擎采用“融合渲染架构”。**这确认官方产品归属，但不是底层渲染算法公开说明。**

页面随附的第一方脚本 https://www.coloros.com/version/coloros17/assets/index-DwJwDitI.js 中，桌面、手机和平板产品介绍均存在标题“凝光视效，自然通透”；短引文：“凝光跟随手指自然流动，并以不同形态指引你状态与进程。”同一模块还描述点按与拖动中的拉伸、受力挤压、回弹。动态轮播内容在首次 DOM 文本提取时未显示；通过页面实际加载脚本补核，而不是将首屏缺字判作不存在。

上述 URL 的**查阅日期**为 2026-12-05；页面未提供可确认的单篇发布日期，不将版权年份、构建戳或资源哈希当发布日期。官网说明各功能分属不同版本、不同机型可能有差异。官方称谓“凝光视效”已核实；但不能由 Notes 17.10.50 推导系统版本或宣称每个材质类就是凝光的唯一实现。尝试 OPPO 的 `/cn/coloros16/`、`/cn/coloros/` 未取得相同术语证据；最后以 ColorOS 官方真实入口及其对应资源为准。

## 2. 证据阅读规则

沿用 S1=静态定义、S2=引用/调用、R=真机（未验证）、D=原创演示。新增标注 **S2-L** 表示库内部调用，**S2-A** 表示业务到库的连接；都不能替代运行验证。下列文件相对独立原 APK 解码根，路径只用于合法持有样本者复查，不公开厂商完整文件。数字的“高”置信度仅对静态事实。

## 3. 存在 / 未发现 / 系统不可见矩阵

| 机制 | 已确认范围 | 边界与复刻选择 |
|---|---|---|
| 背景模糊 | S2-A：创建菜单的 `PhoneCreateNoteMenuLayout`、`CreateNoteMenuLayout` → `BackdropBlurView.c(Float)` → RenderEffect → Oplus 背景接口 | 系统背景采样实现不可见；Web 用 backdrop-filter，不能改成 filter 模糊文字 |
| 饱和与透明叠色 | S2-A：上述 View 构造饱和矩阵、叠色绘制；能力不满足时透明度背景色回退 | alpha、主题及支持条件影响最终像素；不是一个通用白色蒙层 |
| 随触点移动的光 | S2-L，连接到首页所用导航组件：`BaseBottomFloatingMenuView` 转发触摸给 `COUISpotLightEffectDrawable`，再到 `SpotLightShader` | 已有 RuntimeShader 和坐标更新，不只是资源名称；不是折射 |
| 高光边缘 | S2-L：浮动工具栏 `MaterialEffectManager` → `GradientStroke` → RuntimeShader / Paint / drawPath；导航另用 StrokeEffect | 不把不同组件材质合并成一个官方 shader；CSS 渐变环是视觉近似 |
| 镜面反射 | **未证实**此 Spotlight 分支具有有效镜面项 | `setShininess`、`setSpecularStrength` 方法实际直接返回，已弃用；名字不能证明 Blinn–Phong 镜面高光 |
| 折射 / RGB 色散 | 定向扫描未找到可归属于上述界面材质的背景 UV 偏移或三通道分离链 | 某些绘画 shader / 代码高亮资源有相关单词，不能当 UI 证据；系统隐藏实现仍未知 |
| 内阴影 | S2-L：工具栏两层 shadow paint，在描边之后 drawPath | 与外投影、焦散阴影分开；Web inset box-shadow 只是近似 |
| 焦散阴影 | S2-L：导航条件判断 → COUICausticShadowEffect → OplusMaterialUtil 接口 | 调用存在；光线汇聚算法与实际图像不可见，不等于证明物理焦散追踪 |
| 平滑轮廓 | 原 NoteCardView smooth-round-rect / Outline 路径；库材质有 corner 参数接口 | 普通圆弧、超椭圆均不得标官方精确轮廓 |
| 弹簧与形变 | 浮动导航 `initExpansionViewScaleAnim`、`initExpansionViewTranslationXAnim` → COUISpringForce / COUISpringAnimation | 展开动画不等于所有触摸按压都用同一组参数；演示另设可中断弹簧 |
| 融球连接 | 浮动导航 `setMeltBallParams` → MetaBallParams / setMetaBallChain | 系统实现不可见，实验室不假装实现融球或真实液体 |
| native / 系统 | APK 有绘画、笔迹、AI、VFX 本地库；Oplus 背景与材质类引用存在、未找到对应类体 | 未完整反汇编所有 .so；未建立 native 到上述材质的唯一调用链，不能凭库名归因 |

## 4. 三条可复查的调用链

### 4.1 创建菜单：模糊和饱和是真实调用，不是形容词

业务 `smali_classes3/.../home/createmenu/PhoneCreateNoteMenuLayout.smali:296` 与 `CreateNoteMenuLayout.smali:560` 调用 `smali_classes6/.../home/createmenu/BackdropBlurView.c(Float)`。

该方法将进度夹到 [0,1]。能力条件分支一侧按进度调背景色 alpha 并清理背景效果；另一侧将进度乘以 30，传入 `setBlurRadius`；半径正值时把 ColorMatrixColorFilter 包在 blur effect 外，再提交 `OplusViewBackgroundRenderEffect.setBackgroundRenderEffect`。`onDraw` 另外叠加 overlay color。**不能把 ColorMatrix 与 overlay color 合成顺序颠倒。** 该系统接口和标准 `View.setRenderEffect` 不是同一个采样对象。

| 值 | 来源、性质、单位、条件 | 置信度 |
|---|---|---|
| 30 | `BackdropBlurView.c` :225–229 为进度乘数，`setBlurRadius` :306–355 做整数取整、上限处理；送入 RenderEffect 的局部像素尺度半径，未见 dp 换算；能力允许且进度正值时应用 | S2-A 高；不是 CSS sigma 等价标定 |
| 1.8 | 构造初值字段 b，初始化 `b(Context)` → `setSaturation` → ColorMatrix.setSaturation；无量纲饱和因子 | S2-A 高；其他构造/后续 setter 仍可能改值 |
| 0…1 | `c(Float)` min/max 限定的动画进度，无量纲，不是秒 | S2-A 高 |
| MIRROR | createBlurEffect 的边界 TileMode，枚举不是半径 | S2-A 高；系统背景取样域仍未知 |
| 30 | `MaterialEffectConfig$BlurConfig$Builder.<init>` 默认 mBlurRadius；工具栏管理器读取并传 RenderEffect；局部像素尺度 | S1 / S2-L 高；不同组件同值不表示系统统一规范 |

创建菜单日志里出现“30.0”不单独作为依据；上表依据真实算术与 API 调用。渐变颜色从资源上下文读取，未完整解析全部主题和限定符，不提供虚假的全局颜色常量。

### 4.2 光场：触点更新、漫反射风格，而非镜面/折射万能解释

首页布局用 COUIBottomFloatingNavigationBar；其菜单体系的 `BaseBottomFloatingMenuView` 有 `dispatchDraw` 附近的光场绘制、触摸转发、`initSpotLightEffect`、`isSpotLightEffectEnable` 等条件。`:1028` 选择 `TYPE_OPAQUE_MEDIUM_2`，这说明**透明不是所有状态的前提**。

`COUISpotLightEffectDrawable.setLightPositionByPointerIndex` 取 MotionEvent 坐标；`onBoundsChange` 更新分辨率；`onTouchEvent` 更新位置及 glow/extinguish。`SpotLightShader.flushIfDirty` 将位置/高度、光色/环境项、照明参数、分辨率组写入 RuntimeShader。检查实际内嵌程序后确认：使用平面法线、光源方向点积的漫反射风格项和径向衰减，并有抖动/后处理；未在此程序看到背景纹理 sampler 的折射采样。只公开数学类别，不发布其 shader 正文或翻译复制实现。

重要反例：`SpotLightShader.setShininess` 与 `setSpecularStrength` 仅返回对象，没有设置 uniform。它们有弃用注解；即便接口列表有“specular”，也不能宣称本分支具备可调镜面反射。实验室的 radial-gradient 是另外设计的光场近似，非厂商模型重写。

### 4.3 工具栏：顺序、主题与阴影必须拆开

`smali_classes2/com/coui/appcompat/bottomfloatingtoolbar/MaterialEffectManager.createBackgroundRenderEffect`：

- 两个方向同半径 blur，边界 MIRROR。
- Dark/Night 分支：blur → background_color0 的 **OVERLAY** → background_color1 的 **LUMINOSITY**。
- 非 Dark/Night：blur → color0 的 **LUMINOSITY** → color1 的 **COLOR_DODGE**。
- `applyMaterialBackground` 经 `canApplyBackgroundRenderEffect` 判断后提交；不支持时走普通背景色路径。
- `initStrokeParams` 配置 GradientStroke RuntimeShader 到 Paint；`drawMaterialEffects` :951–970 先画描边，再画两层内阴影。不能把这些混合模式误记为全部 source-over。

`COUIMaterialEffect.canApplyBackgroundRenderEffect` 检查 Oplus 子 SDK 能力和低动画等级。`setBaseParams / setCornerParams / setMetaBallParams` 等最终委托 `com.oplus.view.material.OplusMaterialUtil`。七 DEX 内没有发现对应系统类体，因此不能从 APK 还原系统合成器、真实背景采样缓存或焦散算法。

## 5. 扫描范围与可重复性

对独立七 DEX、assets 作 RuntimeShader、RenderEffect、createBlurEffect、setBackgroundRenderEffect、refraction/refract、dispersion/chromatic、spotlight、shadow、smooth、spring 等定向检索，排除仅 R 常量重复和文本搜索高亮假阳性，再追踪上述方法。原 APK 摘要复核与 README 一致。另核对原目录与独立复解码所选关键材质文件字节一致，见验证记录。

合法持有同样样本者可使用（不应上传输出）：

```sh
rg -l 'RuntimeShader|RenderEffect|OplusMaterialUtil' smali* -g '*.smali'
rg -n 'setLightPosition|setFloatUniform|setSpecularStrength' smali_classes2/com/coui/appcompat/spotlight/SpotLightShader.smali
rg -n 'BackdropBlurView;->c' smali* -g '*.smali'
rg -l -i 'refraction|refract|dispersion|chromatic' smali* assets
```

“未发现”只指这次文本和调用链范围，不能排除混淆、动态代码、native 或设备框架。没有真机截图/视频、RenderDoc/系统 tracing、HDR/色彩空间测量。官网不是像素规格；样本的独立解码也不等于官方签名真实性认证。

## 6. 后续真机验证协议

记录机型、系统完整构建号、Notes 版本、主题、密度、刷新率、动画等级与省电状态；固定相同内容，使用纯色/黑白网格/彩色/文字背景，对按下、移动、抬起、快速反向和取消分帧。网格直线若出现局部弯曲且随轮廓变化，才继续验证折射；彩边必须排除视频压缩、子像素文字、色差与普通渐变。用静态相机和固定曝光比较移动光源与背景运动；检查 reduced motion / 高对比替代。独立近似不等于已经完成原机还原。

返回：[复刻手册](material-replication.md) · [tokens](tokens.md) · [总体研究](research.md)

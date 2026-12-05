# 凝光视效复刻手册：从零搭建可运行材料实验室

> 历史档案：本文对应早期组件或静态研究，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

本手册说明早期材料实验室的实现方式。成品：[独立材料实验室源码](../demo/material-lab.html)。下载后可直接打开；GitHub 的 HTML 文件页不是在线网站。已有[笔记演示](../demo/index.html)保持独立，不替换其业务交互。

这里复刻的是“通透底材 + 有方向的亮边 + 随触点变化的光场 + 有惯性的形变”这一设计关系。官方确实将其称为 ColorOS 17 的“凝光视效”，见[一手资料及 APK 证据](material-evidence.md)。**本实验室全部视觉参数、CSS 和 JS 都是原创近似，不是提取、翻译或精确重建厂商 shader。没有真实背景折射、色散或焦散模拟。**

## 1. 三档目标，先选对工程范围

| 档位 | 可以做什么 | 不能承诺什么 |
|---|---|---|
| 证据准确映射 | 将模糊、饱和/叠色、独立描边、内阴影、触点光场、弹簧分别建层；不模糊前景文字；能力判断后降级 | 不把不同组件参数强拼成官方统一材质 |
| 本仓库原创视觉近似 | 原生 CSS backdrop-filter + 遮罩渐变环 + 光场 + 自写弹簧；零依赖可运行 | CSS blur 与 Android radius 没有已测等价关系；普通圆弧不是厂商 smooth path |
| 系统/真机确认后再做 | 背景取样域、逐像素折射、真实光学色散、Oplus 焦散/融球、系统跨窗口模糊、HDR | 仅凭此 APK 不能还原设备合成器；不得拿半透明渐变冒充折射 |

## 2. 从下载到运行

所需文件只有 `demo/material-lab.html`、`demo/lab.css`、`demo/lab.js`。它们均完整原创，可独立复制到同一目录；文档/笔记链接若要保留则复制整个仓库。没有 npm、构建工具、远程字体、CDN、图片或厂商资源。

```sh
# 在仓库根目录
python3 -m http.server 8080 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8080/demo/material-lab.html
node --check demo/lab.js
python3 tools/check.py
```

直接 file:// 打开也可实验；剪贴板权限可能不可用，文本框允许手动选择复制。页面不保存配置、不联网；关闭页面即丢失，需先导出 JSON。导入只接受版本 1、白名单参数、有限数值及合法范围，不执行字符串代码。

**第一次验收：**点“关闭全部层”，看清背景；依次开背景模糊、叠色、光场、亮边、内/外阴影；最后开形变。开启背景运动，确认只有卡片区域的背景被模糊、前景文字仍锐利。按住卡片移动，观察光源位置和整体位移；松手后回正。用“生成/复制配置”保存当前状态，再重置并导入重做。

## 3. 层次结构与合成次序

完整 DOM 在 HTML，样式在 lab.css，参数、弹簧与配置在 lab.js。各层显式独立，便于改造，而不是全塞入一个伪元素。

```text
stage（隔离舞台，裁切外部场景）
 ├ scene（实际背景：纯色 / 彩色 / 网格 / 文字，可运动）
 └ anchor（不形变的坐标参考）
    └ material（统一 translate / scale，避免边框与阴影脱节）
       ├ shadow（外投影，不能放入会裁切它的 surface）
       └ surface（统一圆角裁切）
          ├ sample   背景滤镜：blur → saturate
          ├ tint     source-over 透明叠色
          ├ light    随触点定位的径向光场
          ├ rim      遮罩挖空的渐变亮边
          ├ inner    两个内阴影，紧贴轮廓
          └ button   不过滤、不降透明度的真实前景文字
```

这是一套**原创合成顺序**，借鉴了证据中拆分材质/描边/阴影/光场的事实，不宣称等于任何一个原组件完整顺序。原工具栏深浅主题确有不同 BlendMode 链，见证据页；本实验室选择更易控制、可移植的 source-over，未仿造其 LUMINOSITY / COLOR_DODGE 视觉结果。

不要对整个 `.material` 使用 `opacity:.5`：文字、边缘与阴影都会一起变淡，可能另建 backdrop root，采样也随之改变。要改变通透度，只改 tint 的 alpha。不要对父容器 `filter:blur(...)`：那会模糊按钮本身，不是背景。

## 4. 逐层实现与公式

### 4.1 背景采样：CSS 负责真实背景模糊，但不能折射 DOM

核心是 `.sample { backdrop-filter: blur(var(--blur)) saturate(var(--sat)); }`，另带 `-webkit-` 前缀。采样的是该元素背后的合成图像，由浏览器定义 backdrop root 与裁切边界。必须让 sample 背景透明，后画 tint；否则背景滤镜即使执行也看不出来。

抽象计算：`B = Gσ * I`，`Gσ(x,y) ∝ exp(-(x²+y²)/(2σ²))`。CSS blur 长度按 CSS 标准是高斯标准差概念；浏览器实现可以优化近似。实验室变量名 blur 是 CSS px，不等于 APK 中 Android RenderEffect 的像素半径，也不是 dp。不能把 APK 的 30 原样写成 CSS 30px 就标精确复刻。

`saturate(s)` 将颜色相对亮度轴放大/收缩，概念上 `C' = Y + s(C-Y)`；具体亮度矩阵及颜色空间以 API 规范为准。filter 函数顺序按书写先后，blur → saturate；不要先给文字和整个 scene 加滤镜。滤镜外缘要考虑采样范围，截图背景路线应留足模糊 halo；本 CSS 由浏览器处理，缩放/裁切在各浏览器仍需复查。

**限制：**backdrop-filter 不提供 JS 可读的背景纹理，也没有任意 `uv + displacement` 接口。CSS 渐变高光不移动背景网格，不能称折射。iframe、跨源图像、视频/受保护表面、嵌套 backdrop root 和浏览器合成限制可能改变结果。

### 4.2 透明叠色：颜色与 alpha 是两个独立旋钮

对不透明背景，source-over 为 `Cout = a·Ctint + (1-a)·Cbackdrop`。一般预乘 alpha 则为 `Co = Cs + Cd(1-as)`，`ao = as + ad(1-as)`。这只是 alpha 合成公式，不代表浏览器一定在线性光空间做所有混合。

浅色用白 tint，暗色用独立深蓝灰 tint；不是把整页反相。alpha 太高会失去背景，太低会压不住文字背景噪声。先固定背景调 tint，再调文字对比，不要同时改所有参数。实验室“低透明/高可读”把 tint 改成不透明并保留文字、边缘，便于产品化降级；正式产品应将此偏好写入自身设置。

### 4.3 亮边：挖空中心，绝不能用一块白渐变遮住内容

`.rim` 用两个完全不透明 mask：外矩形与 `content-box` 内矩形，通过 `mask-composite:exclude`（WebKit xor 对应路径）相减为环。padding=width 决定环厚；background 是方向性线性渐变。该层继承 radius，随整体变换，且装饰层不会接管指针。

概念：`Mrim = Mouter · (1-Minner)`；`H = Mrim · mix(h0,h1,t)`，其中 t 为渐变方向投影。它模拟不同方位的亮边，**不是菲涅耳反射测量**。若需要更物理的受控纹理方案，可用法线 n 与视线 v 的 Schlick 近似 `F=F0+(1-F0)(1-max(n·v,0))^5`，但必须自己定义轮廓高度场与法线；本 CSS 没有使用此公式，不把它写成已实现功能。

支持 mask 时先检查背景网格在中心仍清楚；如果整个面板泛白，检查两个 mask 的盒模型和 composite。不支持时降级为普通细边框，停止声称是渐变环。

### 4.4 随触点光场：空间变化与时间响应分开

光场层用 `radial-gradient(ellipse at lx ly, white/strength, transparent 68%)`。68% 是本实现的原创渐变终点，不是原机光半径。坐标通过不形变的 anchor 中心计算，归一化夹到 [-1,1]，再映射到 [5%,95%]；不使用正在形变的按钮矩形反求坐标，避免按压导致光源反馈抖动。

光源位置直接跟随触点，位移/压缩用弹簧跟随目标，两者并非一个动画；松手光场保留最后位置，几何回正。若产品需要松手光场淡出，可添加强度状态而非整体 opacity；这是后续原创选择。当前实验室不模拟原包 glow/extinguish 的所有状态机。

证据中 Spotlight 是一个具有环境/漫反射风格和衰减的程序，未证明背景折射，且镜面 setter 是空实现。因而这里优先做可解释的空间光场，不贴“PBR”标签。

### 4.5 内阴影、外投影和连续轮廓不是同一种效果

外投影用 `0 18px 36px alpha` 加 `0 3px 8px .1`，位于 surface 外；内阴影用顶部亮线与底部暗线，放在裁切内。它们提供深度分离，但不模拟真实焦散光斑。关闭 shadow 只关闭外投影，inner 保持独立；这便于防止“没有阴影就看不出高光”的混淆。

默认轮廓为 40px 普通圆弧，调到较大半径可获得胶囊感。厂商平滑圆角存在静态证据，但完整曲率未标定。若要研究更连续的曲率，可用超椭圆 `|x/a|^n + |y/b|^n = 1` 生成 SVG/Canvas path（n>2），内外边缘需沿法线偏移而非简单缩放，否则角上厚度不均。**实验室未把超椭圆当已实现或官方几何**；先用统一 border-radius 保证裁切、描边、触区一致，比没有证据地伪造控制点更可靠。

### 4.6 弹簧：能打断、能反向、按时间积分

使用归一化状态 `x,y,p`（p=按压量），目标为手指位置及 p=1；释放/取消 p=0、x=y=0。每个分量遵循：

`q'' + 2ζω q' + ω²(q-target) = 0`，`ω = 2π / response`。

response 单位秒，是本模拟的自然周期参数，**不是动画完成时长**；damping 为阻尼比，无量纲。半隐式 Euler：先 `v += a·dt` 再 `q += v·dt`。lab.js 将每帧 dt 夹到 32ms，并分成 4 个子步以提高在 UI 采样下的稳定性；这意味着卡顿期间放慢模拟而不是追赶真实丢失时间。无厂商弹簧数值被移植。

变换：`tx=x·travel`，`ty=y·travel`，`sx=1-p·press`，`sy=1-0.7p·press`。0.7 是原创纵向压缩比例，不是体积守恒。按钮、底材、边缘及投影一起变换；背景不随面板移动。换目标不重置速度，因此可反向和中断；pointer capture 保证移出按钮也收到释放；处理 cancel/lostpointercapture/blur；页面隐藏清理帧与速度。低能量后停止 requestAnimationFrame，不空转。

用户开启减少动态时：停用形变和背景自动运动，仍保留静态材料；键盘空格/Enter 能触发按压目标，功能不依赖手势。实验室默认不播放背景动画。

## 5. 参数表、调参顺序与复刻误差

以下**全部 D / 原创默认值与实验范围**，单位为 CSS 逻辑像素、秒或无量纲；并非 APK 数值。源码 `specs` 是唯一配置源。参数导入会执行同一范围校验。

| JSON key | 默认 | 允许范围 | 用途与先后 |
|---|---:|---:|---|
| blur | 20px | 0–40px | 先让网格看得到但不抢字；0 即不模糊 |
| sat | 1.4倍 | 0–2.5 | blur 确定后补颜色，过大易溢色 |
| tint | .20 | 0–.95 | 压背景噪声；不靠减少文字透明度解决 |
| edge | .70 | 0–1 | 亮边 alpha，不是物理反射率 |
| glow | .32 | 0–1 | 光场 alpha，不是 cd/m² |
| radius | 40px | 8–100px | 普通圆弧，受 CSS 半径归一约束 |
| width | 1.5px | .5–4px | mask 环厚度；低密度观察锯齿 |
| shadow | .20 | 0–.5 | 主外投影 alpha；另有固定弱投影 |
| press | .035 | 0–.10 | p=1 时横向缩小比例 |
| travel | 8px | 0–20px | 归一化指针到面板位移的最大映射 |
| response | .38s | .20–.80s | 自然周期；非“380ms必定结束” |
| damping | .78 | .40–1.20 | 小于1可回弹，等于1临界，较大更稳 |

固定原创值：面板高205px、宽 min(80%,360px)，光终点68%，光位置范围5–95%，外投影18/36和3/8px，副投影alpha .1，内投影1/2与-3/7px，场景运动7s、40/-35px、8°。这些只是实验台布局与诊断刺激，均不是系统 token。

调参建议（可执行顺序）：
1. 网格背景、关闭全部层，只开 sample；从 blur=0 向上拉，确认没有把内容字一起模糊。
2. 换彩色背景，调 sat；然后开 tint，固定文本颜色调对比。需要更高可读性直接启用 opaque，不强求通透。
3. 只开 rim 调 width，再调 edge；不要用过亮边掩盖模糊不足。
4. 开 light，按住左右移动；保持 tint 不变，避免把背景变化错认作光移动。
5. 开 inner 与 shadow；在纯色背景看边缘层次，在黑白背景看阴影是否脏灰。
6. 最后开 motion；先 travel=0 测压缩，再 press=0 测位移，最后组合。快速按下/抬起/反向，不能跳变或停在半压状态。
7. 深色重新调 tint/glow/edge，不默认浅色参数视觉等价；导出两份 JSON 作为产品预设。代码默认切换深色只改变颜色，参数保留，便于同参对比。

## 6. CSS、Canvas、WebGL：什么时候值得换路线

| 路线 | 合适场景 | 实际采样能力与代价 |
|---|---|---|
| CSS，本实验室 | UI 文本按钮、背景模糊、快速迭代 | 浏览器可模糊 backdrop；拿不到纹理做通用折射；DOM无障碍最直接 |
| Canvas 2D | 背景由应用自行绘制、有明确授权位图 | 对自己持有像素离屏绘制/模糊；不能直接读取任意 DOM 后景；readback 每帧很贵 |
| WebGL/WebGPU | 自有纹理、需要真实屏幕空间位移/通道采样 | 可做 ping-pong blur、法线场及多通道采样；需管理分辨率、色彩空间、纹理边界与GPU丢失；文字仍建议 DOM 覆盖 |

可实施的**扩展设计，不是当前演示功能**：先把自有场景渲染进纹理 T，降采样并分离横纵两次高斯模糊得 B；由自己定义的有符号距离 d 构造边缘高度 h，取 `n≈normalize(-∂h/∂x,-∂h/∂y,1)`；再采样 `B(uv+k·n.xy)`。k 单位为纹理 UV（转换为像素偏移需除以纹理宽高）；不同通道采用 kR/kG/kB 才产生空间色散。所有参数必须自定和标注，不可说来源于原 APK。超出边缘的 UV 采用 clamp/mirror 与透明预乘处理，避免黑边。只在你真正拥有背景纹理时这样做；浏览器安全策略不允许无授权读取跨源/受保护图像，DOM 截图库也不是系统背景取样接口。

## 7. Android：可落地的接入结构，而非私有接口调用

参考公共 API（查阅2026-12-05；以下为 API 级别，不是厂商发布日期）：
- [RenderEffect](https://developer.android.com/reference/android/graphics/RenderEffect)：API 31。`View.setRenderEffect`处理该 View 的渲染输出，**不自动抓背后兄弟 View**。
- [RuntimeShader](https://developer.android.com/reference/android/graphics/RuntimeShader)：API 33。AGSL 作用于你提供的绘制/输入内容，不自动获得系统 framebuffer。
- [跨窗口模糊](https://source.android.com/docs/core/display/window-blurs)：Android 12 起受设备与系统策略约束，窗口背景模糊不同于任意组件内背景模糊。
- [Compose graphics](https://developer.android.com/develop/ui/compose/graphics/draw/overview)：graphicsLayer/Canvas 分层绘制；已有 [StudyCard.kt](../examples/StudyCard.kt) 为笔记组件，与材质采样分开。

### 推荐架构

在自有 Activity 内建立 `Box { SceneLayer(); MaterialLayer(); ForegroundContent() }`。SceneLayer 保持可重绘数据；MaterialLayer 只绘制背景副本/快照并裁切，blur 应用在这一层，前景按钮独立叠放。切勿把 `Modifier.blur` 放到包住整块按钮的父 Box。截图源排除材质自身，否则出现递归反馈；滚动和位置更新时把 viewport 坐标变换到 source 坐标，处理 density、insets、缩放。用 RenderNode/缓存位图记录背景时，变更才刷新，避免每帧全屏 Bitmap 分配；安全 Surface/DRM 内容不能假设可捕获。

**最小可接入 View 层函数（原创，未进行 Android 编译验证）：**以下故意接受调用方已经准备好的 ImageView 背景副本，不声称它能自动采集背后 UI。新建 Android Studio Empty Views Activity、minSdk按产品需求、compileSdk至少33；将函数放进 Kotlin 文件，参数 snapshot 仅用于背景层，前景另建 Button/TextView。

```kotlin
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.RenderEffect
import android.graphics.Shader
import android.os.Build
import android.widget.ImageView

fun applySampleEffect(snapshot: ImageView, radiusPx: Float, saturation: Float) {
    // Original approximation. Input bitmap/rendering must be supplied by caller.
    val s = saturation.coerceIn(0f, 2.5f)
    val matrix = ColorMatrix().apply { setSaturation(s) }
    if (Build.VERSION.SDK_INT >= 31) {
        snapshot.clearColorFilter()
        val r = radiusPx.coerceIn(0f, 80f)
        val color = ColorMatrixColorFilter(matrix)
        val effect = if (r > 0f) {
            RenderEffect.createColorFilterEffect(color,
                RenderEffect.createBlurEffect(r, r, Shader.TileMode.MIRROR))
        } else {
            RenderEffect.createColorFilterEffect(color)
        }
        snapshot.setRenderEffect(effect)
    } else {
        snapshot.colorFilter = ColorMatrixColorFilter(matrix)
        // No blur claim: render an opaque surface over this layer on old APIs.
    }
}
```

80px 是该原创函数的安全输入上限，不是官方参数；0 半径分支避开 blur 对正半径的要求。ImageView 里应提供已对齐且覆盖模糊 halo 的背景图，材质父层裁切；调用 `radiusDp * density` 才完成本产品的 dp→px 约定，不能隐式照搬 CSS 值。

Compose 接入可用 AndroidView 包装这个背景 ImageView，再以 Canvas `drawRoundRect` / Brush.radialGradient 画光与细边；前景 Row/Text 位于最后。用 pointerInput 更新独立的触点状态，Animatable 或 `spring(dampingRatio,stiffness)`控制几何；本手册 response 与 Compose stiffness 单位不同，质量归一时 `stiffness≈(2π/response)²` 仅为原创映射起点，仍要校验引擎阈值与坐标单位。不要把 response 秒直接传给 stiffness。

API33 若改用 RuntimeShader：构造自写 AGSL（不提取厂商程序），以 uniform shader 传入自有背景；用 `RenderEffect.createRuntimeShaderEffect(shader,"content")` 时 content 指输入 RenderNode 输出，不是屏幕后景。uniform 要随 size/density 变化更新；处理软件渲染/设备限制，降到 API31 模糊或不透明卡片。尚未提供完整 Gradle 工程，也未宣称 Kotlin/AGSL 已通过设备编译；Web 三文件是已运行交付基线。

禁止在通用第三方应用中反射调用 `OplusViewBackgroundRenderEffect` 或 `OplusMaterialUtil` 并称稳定方案：签名、SDK能力、框架与机型依赖都可能不满足。

## 8. 性能、浏览器支持与降级

优先 capability detection 而非 UA/版本表：CSS.supports 检查 backdrop-filter及前缀；mask不支持则普通边框。Chrome/Edge/Firefox/Safari 的现代版本存在实现，但老 WebView、驱动、透明合成层和嵌套裁切行为不同，已有实际测试仅覆盖 Android 内置浏览器，不冒称全浏览器验收。

- 不支持背景滤镜时 tint 提高到 .94；显式高可读模式使用不透明色。停止宣称仍有磨砂。
- 大半径、大面积、多层 backdrop 会增加离屏纹理带宽。控制为一张可见面板，先减采样面积再减 blur；设备级性能必须 profiling，不能无测量声称60/120fps。
- 控件静止后 JS 停止帧循环；背景动画默认关闭，减少动态也禁用它。不要给大量卡片永久 `will-change`。
- 真机记录帧时间分布、GPU/内存、长列表滚动、发热/省电；60Hz的约16.7ms与120Hz的约8.3ms只是帧预算，不是本实验测得性能。
- 高光不能承担唯一状态表达；保留清晰文字、焦点环、按钮语义和足够触区。所有表单有label，触控只禁用卡片内默认手势，不禁整页滚动/缩放。
- 支持 prefers-reduced-motion、forced-colors 和手动低透明；无障碍对比度必须按最差实际背景测，不因加了白底就声称合规。实验室的通透状态不保证在任意背景达到 WCAG 对比度。

## 验收清单

- [ ] 纯色背景：内外阴影分离，中心没有被遮罩涂白。
- [ ] 黑白网格：blur=0可辨线，增加后局部变糊；前景字不变糊；没有把渐变称折射。
- [ ] 彩色背景：sat=0灰度、增大后颜色恢复；tint改变底材而非字的alpha。
- [ ] 密集文字：高可读模式能完全遮住背景干扰；通透模式单独量文字对比。
- [ ] 深/浅：相同JSON可对照，暗色不是反相，检查过亮边和脏阴影。
- [ ] 背景运动：模糊区域随真实场景变化，非静态贴图；停止运动后可复现。
- [ ] 光场：按住四角、跨中心，不溢出轮廓；层开关可单独验证。
- [ ] 形变：反复快速点击、拖出、pointercancel、切后台，均回正；关闭motion后无变换。
- [ ] JSON：导出/导入一致，越界、null、非布尔、未知版本拒绝；配置不执行HTML/JS。
- [ ] 键盘：Tab可见焦点、空格/Enter按压；200%字号与窄屏不丢操作；TalkBack真机另测。
- [ ] 减少动态与forced-colors：无自动背景运动、无必须完成动画才能阅读的内容。
- [ ] 性能：记录设备/浏览器/视口/DPR/帧率，不把截图当帧性能测试。

更多：[证据专项](material-evidence.md) · [基础 tokens](tokens.md) · [笔记及 Compose 复刻](replication.md) · [验证记录](verification.md)

# 凝光视效

## 最新上线：通用 DOM 材质 / 柔灰背景体验

**[打开多按钮、卡片与输入容器体验](https://kuc114514.github.io/ningguang-effects/top-actions/surface.html)** · **[通用 API 与明确边界](top-actions/SURFACE.md)**

圆形、圆角方、胶囊、图文、宽/小按钮、选中与禁用状态；白 / 参考灰 / 深灰承载背景切换。组件宿主仍透明，DOM 与顶部 SVG 适配器共享动力学核心，不宣称支持所有复杂路径或系统折射。深灰只是对照背景，不是夜间材质。

### 保留：透明搜索 / 更多按钮

**[打开独立效果演示](https://kuc114514.github.io/ningguang-effects/top-actions/)** · **[查看组件源码](top-actions/)** · [接入说明](top-actions/REUSE.md) · [在线回归测试](https://kuc114514.github.io/ningguang-effects/top-actions/tests.html)

右上角搜索与更多按钮：背景透明，保留按钮及菜单材质、按压、拖动、回弹与展开关闭动画。三个核心文件可独立复用，公开图标为原创通用图标。当前版本在 `main` 分支的 `top-actions/`，不在旧 v1.0.0 Release 中。

> 当前为研究复刻，不是 1:1；系统融合与部分松手速度等仍未完整还原。数学测试65项、公开浏览器合成回归117项通过，不代表真实触屏及帧率验收。

## 其他组件与研究

凝光视效研究与原创 Web Components：无框架依赖的胶囊导航、弹出菜单、弹簧滑块。

[English](README.en.md) · **[在线可玩](https://kuc114514.github.io/ningguang-effects/)** · [v1.0.0 历史研究包](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) · [完整 API](docs/components.md)

## 开发状态

v1.1.0 开发中，视觉验收未通过，尚无对应 Release，也未发布 npm。v1.0.0 仅为历史研究包，不包含新版组件。试验组件请使用 [main 源码 ZIP](https://github.com/kuc114514/ningguang-effects/archive/refs/heads/main.zip)，不是稳定发布包。

## 最快接入

复制 `src/` 到静态站点，通过 HTTP(S) 加载：

```html
<script type="module" src="./src/index.js"></script>
<ng-slider label="音量" value="42"></ng-slider>
<ng-menu label="新建" items='[{"value":"note","label":"笔记"}]'></ng-menu>
<ng-capsule label="分类" items='[{"value":"a","label":"日常"},{"value":"b","label":"灵感"}]'></ng-capsule>
```

`ng-input` / `ng-change` / `ng-select` 事件通过 `event.detail.value` 读取值。Shadow DOM 隔离样式；支持 theme、opaque、disabled、motion，以及系统减少动态。组件不联网/采集数据，无 CDN。ESM 不支持直接 file://；仓库根目录启动下方静态服务器，访问 `/` 看首页、`/tests/` 跑无需安装的浏览器测试。npm 不正式发布，package.json 的 private 标志防止误发；`npm pack` 可私下分发。

[属性/方法/事件、参数单位、生命周期](docs/components.md) · [实际测试和明确限制](docs/component-verification.md)

组件不是表单关联元素；菜单需避免祖先裁切。实测限 Android Minis WebView；未完成 Safari/Firefox/屏幕阅读器/硬件连续拖动/性能验收。

> 非官方研究，基于 OPPO Notes **17.10.50** 的静态证据。演示为原创近似，不是系统渲染器，未实现真实背景折射或色散；应用版本不代表系统版本，实验参数不是官方规范。

## 从这里开始

1. **[详细复刻手册](docs/material-replication.md)**：运行步骤、逐层代码、公式、参数与 Android 实现路径。
2. **[可调实验室](demo/material-lab.html)**：独立调节模糊、叠色、光场、边缘、阴影与触控弹簧，支持配置导入导出。
3. [凝光证据报告](docs/material-evidence.md)：官方术语、调用链与系统不可见边界。

[下载 v1.0.0](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) 后打开 `demo/material-lab.html`，或在仓库根目录运行：

```sh
python3 -m http.server 8080 --bind 127.0.0.1
# 浏览器访问 http://127.0.0.1:8080/demo/material-lab.html
python3 tools/check.py
```

无需 npm 或联网运行时依赖。GitHub 文件页展示源码；[GitHub Pages](https://kuc114514.github.io/ningguang-effects/) 提供在线交互演示。旧 v1.0.0 保持不变。

### 旧设计研究与笔记演示

[研究报告](docs/research.md) · [设计 token](docs/tokens.md) · [Web / Compose 指南](docs/replication.md) · [笔记演示](demo/index.html) · [验证与发布记录](docs/verification.md)

笔记演示支持新增、编辑、搜索、收藏、删除和明暗切换；仅使用浏览器 localStorage，失败时回退到页面内存。无联网同步、AI、富文本、手写、云备份或系统集成。建议本地 HTTP 运行；不提供 Service Worker 离线缓存。

## 最重要的发现

- 官方 ColorOS 17 页面及随附第一方资源明确出现“凝光视效，自然通透”（查阅2026-12-05；未确认独立发布日期），不再只依赖用户称谓或应用版本推断。
- 原包创建菜单存在背景 RenderEffect 模糊与饱和调用，导航具有触点驱动 Spotlight RuntimeShader，工具栏具有渐变描边与双层内阴影；这比泛称“磨砂玻璃”具体得多。
- Spotlight 的 `setShininess` / `setSpecularStrength` 实际为空实现；不能看到方法名就断言镜面模型。UI 背景折射/色散未证实，系统焦散与融球仅能确认接口调用。
- 实验室把这些机制分层原创实现，提供从零到运行的完整三文件方案；所有近似与系统未知项在专项中分开。

1. 首页是业务容器与 COUI 组件的组合：侧栏、页容器、搜索覆盖层、浮动底部导航和独立 56dp 新建按钮，而不是一个通用 Material 底栏。
2. 普通笔记卡片与搜索结果卡片并非完全同一套排版：普通卡片水平 16dp / 垂直 14dp，摘要 13sp；搜索卡片四边 14dp，摘要 12sp、行距倍数 1.33。
3. 卡片引用 20dp 圆角 token，但 Smali 存在 smooth-round-rect 判断；不能将 CSS `border-radius:20px` 称作像素级复刻。
4. 首页导航类有 **200ms、(0.33,0,0.67,1)** 的透明度动画调用；通用 COUI 进入滑动资源另有 **350ms、(0.3,0.1,0.3,1)**。二者不能混作全系统统一时长。
5. 深色必须按主题链解析。`values-night` 中背景条目竟仍为白色，而显式 Dark 主题映射到黑色；仅扫描 night 文件会给出错误结论。

## 样本身份

| 项目 | 核实值 |
|---|---|
| package | `com.oplus.aipaper` |
| versionName / versionCode | `17.10.50` / `170100050` |
| minSdk / targetSdk | `33` / `36` |
| DEX 范围 | `classes.dex` 至 `classes7.dex`，七个 |
| APK SHA-256 | `7a72f6f3ddd72b676c4cd6dde2204c5beaf19e2d39c62b082f31c253a716a1d5` |

使用 Apktool 2.12.1 独立重新解码，核对已有原版目录中的关键资源和四个业务 Smali 文件，均逐字节一致。没有用修改版项目作为研究来源，没有将历史网页预览当原版证据。静态调用不等于真机执行；本研究没有原应用运行录屏、帧时间或像素对比。

## 权利与边界

`demo/`、`tools/` 与 `examples/` 的原创实现及原创文档文字按 [LICENSE](LICENSE) 中限定范围使用。厂商 APK、完整资源 XML、Smali、字体、图标、商标及第三方代码均不在许可授予范围，也不在本仓库。资源名及类名仅用于最小必要定位，数值按事实记录。不要把反编译代码当作已获授权的可复用源码；公开原始资料、商用分发、品牌使用等仍需独立权利审查。原版私有仓库和私有 APK release 保持不变。

# ColorOS 17 设计语言研究 · OPPO Notes 样本

> 非官方、单应用、静态证据研究。仓库名中的 ColorOS17 是研究主题，不代表已取得 ColorOS 17 的官方设计规范，也不能从应用版本号推断系统版本。基于用户授权持有的 Notes **17.10.50** APK；公开的只有研究结论、资源定位及独立原创演示。

## 阅读与体验

**优先入口：凝光视效的详细可执行复刻，而不只是原理描述。**

1. [凝光复刻手册：从零运行、逐层代码、公式、参数、Android 路径与验收](docs/material-replication.md)
2. [原创可调材料实验室](demo/material-lab.html)：背景模糊/饱和、透明叠色、光场、边缘、内外阴影、触控弹簧独立开关；配置 JSON 可复制与导入。无真实背景折射或色散。
3. [凝光证据专项：官方术语、Smali 调用链、系统不可见边界](docs/material-evidence.md)

下载后打开 `demo/material-lab.html`，或本地 HTTP 访问 `/demo/material-lab.html`。GitHub HTML 链接是源码，尚未部署 Pages。实验全部原创近似，参数不是官方 shader。原有笔记演示保持不变。

- [研究报告：范围、方法、组件、暗色、字体与局限](docs/research.md)
- [设计 token 与证据分级](docs/tokens.md)
- [Web / Android Compose 复刻指南](docs/replication.md)
- [验证及发布记录](docs/verification.md)
- [独立 Web 演示源文件](demo/index.html)：仓库文件链接不是在线网站，本项目未部署 GitHub Pages。

下载仓库后，直接用浏览器打开 `demo/index.html`；也可在仓库根目录执行：

```sh
python3 -m http.server 8080 --bind 127.0.0.1
# 浏览器访问 http://127.0.0.1:8080/demo/
python3 tools/check.py
```

演示不依赖 npm、CDN、远程字体、后端或记忆服务。三个原创示例仅为虚构内容。支持笔记列表、新增、编辑、搜索、收藏过滤、菜单、删除确认、明暗切换和本地持久化。保存仅使用当前浏览器的 localStorage；不可用时回退到本次页面内存并提示。**没有联网同步、AI、富文本、手写、云备份或原系统集成。** 文件方式的存储行为因浏览器而异；建议 HTTP 本地运行。复制整个 `demo/` 后断网仍可打开，不宣称具备网站首次加载后的 Service Worker 离线缓存。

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

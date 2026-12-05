# 验证与发布记录

日期：2026-12-05 UTC。范围是独立研究与原创静态演示，不是原应用运行验收。

## 来源核验

- package `com.oplus.aipaper`，versionName `17.10.50`，versionCode `170100050`，minSdk33、targetSdk36；APK 摘要见 README。
- 使用 Apktool 2.12.1 从原 APK 分别做资源复解码和完整七DEX复解码；13项关键资源/元数据和4项业务Smali与原目录字节一致，详细名单见 tokens。
- 只读查询原版仓库，`private=true`、默认分支 `backup/initial`；私有 release `original-17.10.50` 的 original.apk / SHA256SUMS 存在。没有更改原仓库可见性、分支、文件、release；没有操作修改版仓库。

## 自动检查

执行 `python3 tools/check.py`：文件类型白名单、常见凭证模式、Markdown相对链接、HTML本地资源、重复ID、JS DOM引用、网络/HTML注入危险原语检查。另执行 `node --check demo/app.js`。检查脚本不是完整安全扫描或法律意见。

人工检查：仅原创文本/代码，未收录APK/DEX/Smali完整文件、厂商XML、字体、图标、图片、商标资源、服务器路径、个人笔记或密钥。源码中的示例内容为原创虚构。使用最小符号定位与事实数值，不将厂家代码重新标记MIT。

## 凝光专项修订（2026-12-05）

交付中心调整为 [详细可执行复刻手册](material-replication.md)，新增 [凝光证据专项](material-evidence.md) 与 `demo/material-lab.html / lab.css / lab.js`；README首要入口、tokens与replication相互链接。原笔记三文件未改。

### 来源补核

- 当日官方入口跳到 ColorOS17 产品页；真实页面及第一方 bundle 明确包含“凝光视效，自然通透”。记录查阅日期，不虚构发布日期；页面具体 URL 见专项。
- 只读原 APK 摘要仍匹配 README；使用既有独立七DEX复解码，不使用 test-project。
- 本轮逐字节比较独立复解码与原目录中的五个新增关键类：SpotLightShader、MaterialEffectManager、COUIMaterialEffect、COUICausticShadowEffect、创建菜单 BackdropBlurView，全部一致。
- 发现 Spotlight 的镜面强度/光泽度 setter 实际空实现，故未将方法名包装成镜面算法；记录系统材质接口不可见及折射/色散未证实。

### 新实验室验证

- `python3 tools/check.py` 扩展覆盖两套演示：16个文本文件、55个静态HTML ID，全部通过。动态生成的slider/layer ID另在浏览器核查。
- `node --check demo/lab.js` 与旧 `demo/app.js` 均通过。
- Android内置浏览器实际加载共享目录页面，412×915 CSS视口截图确认彩色背景下局部模糊、前景锐利、光场、环状亮边与投影可见；无横向溢出。
- 实际DOM断言17项通过：12滑条、7图层、全部关闭、blur=31px即时生效、配置导出、重置后导入恢复、null/HTML/越界三类拒绝、四种背景切换、运动开关、高可读模式、无img注入、无横向溢出。
- 弹簧最初用等待真实requestAnimationFrame的测试未通过；诊断发现工具环境 `document.hidden=true`，浏览器后台节流。改为同一浏览器内确定性frame步进，验证按压缩小和松手回正通过。**这不是实时动画帧率验收**，不掩盖初次测试限制。
- 深色/高可读状态切换与计算样式通过；未把所有背景与主题的自动断言当作逐像素截图比对。
- 安全检查覆盖新增文件白名单、常见凭证、链接、资源、危险DOM/网络原语；公开目录不含原 APK、厂商 shader/smali/xml、字体图标或私有分析临时文件。原创示例明确不实现折射/色散。

### 仍未完成

原版真机/系统合成器验证、Android编译、跨浏览器完整矩阵、低端GPU帧性能、TalkBack、200%字号与forced-colors实际设备验收。手册给出复验方法，不将这些未测项目写成通过。


## 实际浏览器验证

在 Minis 的 Android 内置浏览器中加载本地 `demo/index.html`，初始视口412×915；实际截图确认浅色首页。后续窗口实际约347px宽，截图确认深色；视口工具设置值与实际报告存在差异，因此只记录实际观察，不宣称完成指定全设备矩阵。

JS驱动实际DOM交互断言通过：初始三条、新增弹层、保存并关闭、新增后四条、搜索单条、编辑正文、收藏过滤、暗色切换、localStorage写入、页面刷新后四条及暗色保留、删除取消、删除确认、空搜索提示、窄视口无横向溢出。以HTML样式测试字符串保存后无img节点，文本不按HTML执行。

资源日志复查只列出本地 style.css / app.js。一次“无http资源”布尔检查返回false，但后续读取详细资源列表仅有上述 minis 本地资源，可能涉及预览代理/瞬时环境差异；不把该布尔结果写成无条件通过。源码检查无fetch/XHR/WebSocket/CDN，离线结构为三份本地文件；未做断网代理抓包审计。

发现并修复了空表单校验信息在再次打开编辑器时残留的问题。修复后浏览器重新加载并通过持久化/删除/空结果检查。对浏览器测试产生的临时笔记执行删除，不将用户数据写入仓库。

## 未完成的验证

- 没有原版真机画面、动画帧测量、系统级渲染对照。
- 没有 TalkBack 全流程、软键盘和系统返回手势、低端设备、RTL或200%字体完整测试。
- Compose仅提供独立组件和接入步骤，未进行Android工程编译。
- 没有部署GitHub Pages；GitHub上的HTML入口是源文件，不是在线演示网址。

## 名称与介绍精简（2026-12-05）

- 公开仓库由 `kuc114514/coloros17-design-study` 更名为 [`kuc114514/ningguang-effects`](https://github.com/kuc114514/ningguang-effects)，保持 public。
- 简介：凝光视效研究与复刻：实现指南、可调演示与证据分析。
- README 标题改为“凝光视效”，以复刻手册、可调实验室和证据报告为主入口；技术正文、非官方与原创近似等边界保留，演示代码未改。
- [v1.0.0 Release](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) 保留；原 ZIP 文件名与 SHA256SUMS 不变，代表旧版本历史，不重新打包。
- 工作目录与共享目录名称不变，避免破坏既有本地链接；仅更新公开仓库 remote，不操作原版私有仓库。

## 发布策略

用户已授权创建全新公开仓库 `kuc114514/coloros17-design-study`。创建前目标API返回404，故新建独立仓库，不覆盖已有内容。仅发布本目录许可范围内原创报告与实现。公开状态、最终提交与文件清单通过GitHub API/远程Git核验，结果记录于发布完成后的说明。

### 已完成发布核验

- 公开仓库（现名）：https://github.com/kuc114514/ningguang-effects
- 首次发布提交：`ed4ed243d966d954be3090769992caf03a5509ff`。
- GitHub API：`private=false`、`visibility=public`、默认分支 `main`、`has_pages=false`。
- 远程 `refs/heads/main` 与首次本地提交一致；服务器工作树干净。
- 匿名请求 raw README 返回 HTTP 200，内容与本地字节一致。
- 首次发布共11个文本文件，仅README、LICENSE、docs、demo、examples、tools；此后仅追加本发布记录。
- 原版仓库核验后仍 `private=true`、`backup/initial`，`pushed_at` 与发布前保持 `2026-12-05T07:44:40Z`。未操作删除权限，也未尝试提权。

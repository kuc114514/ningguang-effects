# v1.1.0 组件验证

## 实际通过

- Node 22.23.2：2项测试，弹簧换目标保持位置/速度、减少动态归位停止。
- Android Minis 内置 WebView：`tests/index.html` 27项 DOM 自动断言通过，覆盖导航选择/箭头/Home/End/禁用/动态items和安全文本，菜单开关/键盘/焦点恢复/外点/动态open/禁用/焦点离开处理，滑块边界/步进/禁用/拖动处理器提交/取消，减少动态、多实例、断开重连及opaque深色。
- UA 报告 Android14 Pixel8 / Chrome134（UA不作为硬件身份认证）；测试运行时 viewport347×459，document.hidden=false；展示页截图442×983无横向溢出。
- tests页面用合成 KeyboardEvent/PointerEvent，焦点为真实DOM focus；指针处理器测试局部模拟setPointerCapture，不等价可信系统触摸或实际捕获验收。焦点离开处理显式dispatch focusin。弹簧连续性断言局部绕过hidden策略，Node数值测试独立覆盖。

## 观察与未完成

Minis工具后台执行时观测 document.hidden=true、document.hasFocus=false；动态import/rAF可能节流或超时。改独立测试页面于导航时执行后27项通过。不能用后台测试测帧率或评价手感。

本地 Alpine Chromium 在PRoot启动180s及30s超时；服务器浏览器下载等待约15分钟仅10%，收到用户指令已停止下载，apt/dpkg当时已完成，不强杀包数据库进程。不再安装。`tests/browser.mjs`为可选Playwright套件，本次没有通过运行记录。

未测：Safari/Firefox、旧WebView、真实硬件长拖动/多指pointer capture、TalkBack/VoiceOver、系统减少动态偏好的实机切换、性能/GPU/发热/帧率、任意背景WCAG对比度。明确的motion=reduce已测；系统媒体查询实现有代码但不冒称系统开关真机验证。未录制视频/GIF。不是官方实现或真实折射色散。

自动检查：`node --test tests/spring.test.js`、`python3 tools/check.py`；无需安装的浏览器检查访问 `/tests/`。Actions仅跑单元/语法/安全检查，不把DOM测试宣称为CI通过。

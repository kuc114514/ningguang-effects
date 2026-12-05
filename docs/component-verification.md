# 早期 Web Components 验证

> 历史档案：对应 `src/` 的早期组件，不是当前 surface 引擎。[档案目录](archive/README.md) · [当前验证](../top-actions/VALIDATION.md)

## 已有结果

- Node 弹簧单元测试覆盖换目标保持位置/速度及减少动态归位停止。
- Android 内置 WebView 中，`tests/index.html` 的 27 项 DOM 断言通过，覆盖导航选择/键盘/禁用/动态项、安全文本、菜单开关与焦点、滑块边界/步进/拖动处理器、减少动态、多实例、断开重连及不透明深色模式。
- 页面使用合成 KeyboardEvent/PointerEvent，焦点操作使用 DOM focus；指针处理器测试局部模拟 setPointerCapture，不能替代硬件触摸或实际捕获验收。弹簧连续性断言局部绕过隐藏页面策略，Node 数值测试独立覆盖。

## 复验

```sh
node --test tests/spring.test.js
python3 tools/check.py
python3 -m http.server 8080 --bind 127.0.0.1
# http://127.0.0.1:8080/tests/
```

`tests/browser.mjs` 是可选 Playwright 套件，尚无成功运行记录；浏览器安装/启动未完成，不能把脚本存在当作测试通过。Actions 只运行单元、语法、安全/链接检查与站点构建，不执行该 DOM 套件。

## 限制

后台 WebView 的 `document.hidden` 与失焦状态可能节流动态 import 或 requestAnimationFrame；后台测试不能用于帧率结论。未完成 Safari/Firefox、旧 WebView、硬件长拖动/多指捕获、TalkBack/VoiceOver、系统减少动态开关、GPU/发热/帧率及任意背景 WCAG 对比度验收。显式 `motion=reduce` 已测不代表系统设置真机切换已测。

这些组件是原创近似，不是官方实现或真实折射色散，视觉验收未通过。

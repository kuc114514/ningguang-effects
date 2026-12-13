# 验证与已知限制

> 当前发布页面为 [v4 按钮材质预览](V4.md)。本文保留独立模块 API／历史模块测试说明；不代表模块已同步获得 v4 自包含页面的材质改动。默认演示入口已转到 v4。

[项目首页](../README.md) · [Surface API](SURFACE.md) · [Top-actions API](REUSE.md)

## 复验入口

在仓库根目录运行：

```sh
npm --prefix top-actions test
node --test tests/spring.test.js
python3 tools/check.py
python3 tools/build-site.py
python3 -m http.server 8080 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8080/top-actions/tests.html
```

Node 套件覆盖数学曲线、触摸档位、按压/rubber 与生命周期。浏览器入口覆盖顶部适配器、透明布局、事件与 DOM 引擎。测试使用合成 PointerEvent、局部 pointer capture 替代及确定步进，不等于可信硬件手势。浏览器页面的 `testResults` 提供断言结果。

GitHub Actions 运行单元、语法、文件安全/链接检查并构建 Pages；浏览器交互测试不是 CI 中自动通过的项目。早期 `src/` 组件的测试单独见[历史组件验证](../docs/component-verification.md)。

## 已有验证范围

Android 内置 WebView 中的公开测试入口曾通过 117 项合成断言；Node 数学及生命周期套件曾通过 65 项断言。这些结果是特定环境的回归证据，不是跨浏览器兼容性或视觉认证。

DOM 覆盖节点保留、透明宿主、尺寸/档位、重复挂载、按压拖动、死区、释放速度、点击抑制、取消/lost-capture/失焦、收敛、resize、destroy/重挂载、减少动态、可编辑内容、禁用、形状、材质和键盘点击。材质曾在白／参考灰／深灰承载背景下检查；当前简洁体验页固定使用参考灰。

在 412px 视口下，顶部适配器的 `scaled local center` 坐标精度断言存在失败；固定 347px 视口的完整套件通过。该视口相关问题未修复，不能宣称所有尺寸回归通过。

隐藏 WebView 中 ResizeObserver 与动画帧可能延迟或节流；显式 `resize()` 的回归不能替代后台恢复和真实帧率测试。缺少 `getBoxQuads()` 时仅覆盖轴对齐坐标回退。

## 未完成与不保证的行为

- 真实连续触屏、多指捕获、输入法、文本选择与滚动仲裁。
- Safari、Firefox、旧 WebView 及复杂旋转／倾斜／透视布局。
- TalkBack／VoiceOver 全流程、任意背景对比度与完整无障碍验收。
- 60/120fps、GPU/发热、低端设备、大量实例空闲性能；动画循环持续运行直至销毁。
- 原应用逐像素或逐帧等价性、系统折射／色散／融合、任意复杂轮廓、自适应夜间材质。

演示颜色与 CSS 材质是原创近似，不是官方 token 或经过认证的系统实现。公开检查不代替完整安全审计或第三方权利审查。

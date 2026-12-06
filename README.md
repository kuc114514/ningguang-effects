# 凝光视效

## 最新：已确认 v2 视觉模拟试用

**[打开已确认 v2（SDR light）](https://kuc114514.github.io/ningguang-effects/top-actions/confirmed-v2.html?menuColorStage=sdr-light)** · [本版复刻说明与验收边界](top-actions/CONFIRMED-V2.md)

本版是原字节固定的全内联原创 HTML：按钮 blur 4.2、菜单 blur 10 CSS px，阴影更淡、细边更亮。不是 native 等效；已有性能优化，但真机长时 FPS 和完整连颈尚未验收。旧的 `surface.html` 和 `top-actions/` 入口均转到此确认版。下方模块 API 是保留的独立实验接口，不等于此单文件版的接入契约。

原创 Web 材质与触摸动效实验：通用 DOM surface 引擎与搜索／更多 top-actions 适配器共享动力学核心。无框架、无 CDN；不是 OPPO / ColorOS 官方组件，也不是系统渲染器。

[English](README.en.md) · **[在线体验](https://kuc114514.github.io/ningguang-effects/top-actions/surface.html)** · [搜索／更多演示](https://kuc114514.github.io/ningguang-effects/top-actions/) · [源码下载（main）](https://github.com/kuc114514/ningguang-effects/archive/refs/heads/main.zip)

## 快速开始

下载或克隆 `main`，在仓库根目录启动静态服务器：

```sh
python3 -m http.server 8080 --bind 127.0.0.1
# 打开 http://127.0.0.1:8080/top-actions/surface.html
```

复制 `top-actions/` 中的 `motion-math.js` 与 `surface-engine.js` 到自己的站点，通过 HTTP(S) 加载：

```html
<div id="surface" style="width:160px">
  <button type="button" style="width:100%;height:52px">操作</button>
</div>
<script src="./top-actions/motion-math.js"></script>
<script src="./top-actions/surface-engine.js"></script>
<script>
  const surface = NingguangSurface.attach('#surface', {
    shape: 'pill', material: 'translucent', radius: 24
  });
  // 不再使用时调用 surface.destroy()
</script>
```

引擎保留内容节点与业务事件；点击行为、禁用语义及无障碍由宿主负责。顶部搜索／菜单使用独立 SVG 适配器，不是 DOM 引擎的复杂路径模式。

## 文档

| 需要 | 入口 |
|---|---|
| 通用 API、配置与生命周期 | [Surface 接入](top-actions/SURFACE.md) |
| 搜索／更多按钮、菜单与事件 | [Top-actions 接入](top-actions/REUSE.md) |
| 模块关系、材质与动力学 | [实现原理](docs/architecture.md) |
| 运行检查、已验证范围与限制 | [验证说明](top-actions/VALIDATION.md) · [浏览器测试](https://kuc114514.github.io/ningguang-effects/top-actions/tests.html) |
| 早期组件与静态研究 | [历史档案](docs/archive/README.md) |

## 版本与边界

- **当前实现来自 `main` 的 `top-actions/`**，属于实验性源码；复现或集成时应固定提交 SHA。没有稳定性、视觉 1:1 或帧率承诺，也没有 npm 发布。
- [v1.0.0 Release](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) 是**历史研究包**，不包含当前引擎。不存在 v1.1.0 Release；旧 Web Components 与研究演示仅在档案区介绍。
- DOM 适配器支持圆角矩形、胶囊、椭圆，不支持任意复杂轮廓。CSS/SVG 材质不是物理折射、色散或完整系统融合；深灰背景不代表自适应夜间材质。
- 自动回归使用合成事件与确定步进，不等于真实触屏、性能或无障碍验收。Safari/Firefox、输入法与文本选择、复杂坐标变换仍需验证；已有空闲调度等性能优化，但真机长时 FPS 与完整连颈尚未验收。

## 许可

原创代码与文档依 [LICENSE](LICENSE) 使用。仓库不分发厂商 APK、Smali、原始录屏／截图、字体或原厂图标；第三方名称与最小符号定位仅用于研究归属，不授予第三方权利。

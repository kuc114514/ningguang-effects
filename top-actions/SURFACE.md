# 通用 DOM 表面适配器（实验）

[打开柔灰背景体验](surface.html) · [完整在线回归](tests.html) · [顶部适配器说明](REUSE.md)

## 接入

```html
<div id="surface"><button type="button">操作</button></div>
<script src="motion-math.js"></script>
<script src="surface-engine.js"></script>
<script>
const surface = NingguangSurface.attach('#surface', {
  shape: 'pill', material: 'translucent', radius: 24
});
// surface.resize(); surface.cancel(); surface.destroy();
</script>
```

宿主使用普通可包含 div 的块容器（div / article / section 等），显式设置需要的宽度，内部保留原有按钮、文本和输入节点。不要直接 attach 到 input、img、SVG、table 行或其他不允许插入 div 的元素。引擎不替代业务语义：点击事件、原生 disabled、aria-pressed 由业务控制；仅 aria-disabled 不会自动禁用业务代码。

- `shape`: `roundrect` / `pill` / `ellipse`；`radius` 是 CSS px。不是任意 SVG path 或多孔/凹形轮廓引擎。
- `material`: `translucent`（半透明渐变 + backdrop blur）或 `opaque`（不透明渐变，无 backdrop blur）。均为原创 CSS 近似。
- `press` / `rubber` / `deform`: 默认 true，可分别禁用。
- `interactive: false`: 关闭引擎手势，不会禁用内部原生控件。
- `reducedMotion`: 默认跟随系统，true 强制减少动态，false 显式覆盖系统。减少动态时显示中性变换。
- `touchAction`: 默认 `none` 用于可拖按钮。输入容器示例使用 `pan-y` 保留纵向滚动；输入、textarea、select、可编辑节点不捕获手势。宿主的 touch-action 仍会影响浏览器原生手势仲裁，复杂文本选择/IME 需另行真机验收。
- `sourcePxPerUnit` 默认 `1216/720`，`sourceDensity` 默认 `3.5`；不应将参考物理单位与 CSS 像素直接混用。

返回 `element/shell/content/fill/rim`、调试状态、`size/profile`、`resize()`、`cancel()`、`destroy()` 与确定步进 `advance(n)`。ResizeObserver 自动重新测量并取消当前手势；destroy 取消动画、观察器和监听，恢复原始内联样式、把当前内容节点移回宿主；重复 destroy 安全。attach 重复挂载会抛错，destroy 后可重新挂载。不要在挂载期间依赖宿主直系子节点选择器或直接替换 shell。

## 共享核心而非强行统一渲染器

`top-actions.js`（SVG 搜索/更多/菜单适配器）和 `surface-engine.js`（DOM 壳适配器）均调用 `motion-math.js` 的 `sourceTouchProfile`、`stepTranslation`、`releaseMotion`、Spring 等。两者保留各自形状与交互渲染，不宣称 DOM 适配器实现了搜索条的复杂路径变形。顶部适配器以 SVG getScreenCTM 的逆矩阵转换指针坐标；DOM 适配器在 getBoxQuads 可用时使用二维仿射逆变换，否则只保证轴对齐缩放/平移回退。旋转、倾斜、透视、嵌套滚动等复杂布局在缺少该 API 的浏览器不作通用保证。

## 背景、颜色和证据边界

体验页默认背景 `#eff0f4`，提供白 / 参考灰 / 深灰切换；改变的是演示页面承载背景，不是组件宿主背景。旧 `index.html`、宿主和搜索空层仍透明。

私有两段参考录屏的 2 秒帧显示柔灰底和浅色按钮的低对比光边。该灰色是视觉校准近似，不是通过录屏证明的官方 token。录屏帧仅留私有，不随本仓库公开。

参考机制中有渐变描边、双内阴影、触点光场与弹簧参数；本适配器采用原有浅色渐变、1px 白边和 CSS 阴影，未为提高可见性叠加夸张光晕。DOM 档的具体渐变、模糊与阴影不是逐像素还原的系统 shader，不是物理折射/色散、动态 spotlight 或完整系统融合。深灰只用于可见性对照，不代表原版夜间主题。

## 验证与限制

运行 `npm test`：65 项数学断言（原 51 + 生命周期 14）。`tests.html` 汇总 117 项合成浏览器断言（原公开 59 + 顶部生命周期 19 + DOM 引擎 39）。测试使用 Minis 浏览器，无额外安装浏览器。

DOM 39 项覆盖节点保留、宿主透明、尺寸/档位、重复挂载、按压拖动、死区、松手速度、点击抑制、取消/lost-capture/blur、收敛、resize、destroy/重挂载、减少动态、输入可编辑、contenteditable、禁用、形状、材质、键盘点击。测试为合成事件和确定步进，不代表真实硬件连续手势、性能、输入法、Safari/Firefox 或无障碍验收。

未完成：任意复杂路径、自适应深色材质、系统折射/融合、全浏览器仿射保证、硬件触屏/帧率验收。动画循环当前持续运行直至 destroy；大量实例的空闲性能未优化，使用结束请销毁。

## 权利

公开目录仅包含原创实现、原创说明、原创 demo-icons.js 及体验页内的通用加号/方格图形。私有原图标、原始视频/截图、APK、Smali 与备份不公开。此版本不创建 Release。

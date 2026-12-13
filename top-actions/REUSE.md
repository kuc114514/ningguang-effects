# 透明独立效果：接入与边界

> 当前发布页面为 [v4 按钮材质预览](V4.md)。本文保留独立模块 API／历史模块测试说明；不代表模块已同步获得 v4 自包含页面的材质改动。默认演示入口已转到 v4。

[独立演示](index.html) · **[通用 DOM / 柔灰体验](surface.html)** · [通用接入](SURFACE.md) · [浏览器回归](tests.html)

DOM 壳适配器与顶部 SVG 适配器共享 `motion-math.js` 动力学核心，但保留各自渲染与交互。通用体验页使用柔灰承载背景；顶部演示及组件宿主保持透明。

原创 Web 近似实现，不是系统组件，不承诺 1:1。`demo-icons.js` 提供原创通用图标，不包含厂商图标。

## 最小接入

```html
<link rel="stylesheet" href="./top-actions/top-actions.css">
<div id="actions" class="ng-actions"></div>
<script src="./top-actions/motion-math.js"></script>
<script src="./top-actions/top-actions.js"></script>
<script src="./top-actions/demo-icons.js"></script>
<script>
const actions = NingguangTopActions.mount('#actions', {
  aspectRatio: '720/560',
  icons: TopActionDemoIcons,
  items: ['选择', '最近删除', '设置'],
  sourceDensity: 3.5,
  sourcePxPerUnit: 1216/720
});
document.querySelector('#actions').addEventListener('select', e => console.log(e.detail));
document.querySelector('#actions').addEventListener('querychange', e => console.log(e.detail.value));
// actions.reset(); actions.destroy();
</script>
```

脚本按顺序加载，无框架或 CDN。`icons.search/more` 必填，可传自有授权图标 URL。最多三个菜单文案；输入框 placeholder 留空。`statechange` 提供模式；`select` 提供 index/label；`querychange` 提供 value。`advance()` 为确定步进测试辅助，并非生产帧率接口。

## 透明背景

页面 html/body、宿主 `.ng-actions`、Shadow DOM `:host`/`#scene` 与搜索空白层均默认透明；没有渐变墙纸或条纹承载背景。按钮和菜单自身的材质、边光、阴影及动效保留。顶层浏览器白色画布不等于组件填充白色；将组件放到自己的页面即可透出承载页。

不要给宿主设置不透明 background，也不要传 `background` 对照图片。`--search-background` 默认 transparent；主动设为其他颜色会在搜索展开时显示整块该色背景。组件没有对外部页面施加整体模糊。可选 `searchContentBlur:true` 只是局部 SVG 模糊近似，不是系统融合。

默认布局最大宽 720px，公开演示最大宽 600px，保留 720/560 交互承载区以容纳菜单和阴影；这是透明布局空间，不是装饰背景。可按需设置宿主宽度和 `aspectRatio`，过短高度可能裁切菜单。

## 单位及实现边界

默认参考标定使用 `sourceDensity=3.5`（参考像素/dp）、`sourcePxPerUnit=1216/720`（参考像素/适配器坐标单位），两者成对换算。它们不是浏览器 DPR，也不是通用设备参数；集成时应根据源坐标体系配置。通用数学函数默认值不等于挂载组件默认值。

保留面积/长宽比按压曲线、jelly/candy 弹簧、rubber 平移、面积守恒双轴形变和菜单统一缩放。按钮按压当前目标约 0.887972678；菜单 profile maxScale 约 1.0810551454。

释放处理包含平移速度注入、deadzone 与取消/销毁清理，但不保证与系统实现等价。形变释放速度仍有经验换算，结束阈值、子菜单 pivot、smooth path 与 native 融合链未完整还原。SVG/CSS 无真实系统 metaball、折射/色散；颜色与模糊未通过逐像素视觉验收。

## 回归

在仓库根目录运行 `npm --prefix top-actions test`；浏览器打开 `top-actions/tests.html`，结果可通过 `testResults` 查看。合成事件与确定步进不是硬件手势、真实性能或视觉 1:1 验收。完整范围与已知限制见[验证说明](VALIDATION.md)。

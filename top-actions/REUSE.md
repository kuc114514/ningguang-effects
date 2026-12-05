# 透明独立效果：接入与边界

[独立演示](index.html) · **[通用 DOM / 柔灰体验](surface.html)** · [通用接入](SURFACE.md) · [浏览器回归](tests.html)

新增 DOM 壳适配器与顶部 SVG 适配器共享 motion-math.js 动力学核心。通用体验页承载背景可切换白 / 参考灰 / 深灰；本透明演示及所有组件宿主仍透明。最新实测为数学 65 项、公开浏览器 117 项，均为合成回归而非硬件验收。

原创 Web 近似实现，不是系统组件，不承诺 1:1。本目录与私有校准入口使用同一份 `motion-math.js`、`top-actions.js`、`top-actions.css`；公开页面不包含私有对照背景。`demo-icons.js` 是专为公开演示绘制的通用圆、直线图标，**不是厂商原图标**。没有发布提取图标、APK、smali、录屏、截图或私有备份。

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

实机读取为 1216×2640、560dpi，density=3.5；参考视频为 720×1564。因此挂载默认 `sourceDensity=3.5`、`sourcePxPerUnit=1216/720` 成对换算。录制时系统配置没有独立证明，不能把浏览器 DPR 直接当 Android density。跨设备应根据自己的源单位配置这两个参数。通用数学函数默认值不等于挂载组件默认值。

保留面积/长宽比按压曲线、jelly/candy 弹簧、rubber 平移、面积守恒双轴形变和菜单统一缩放。按钮按压当前目标约 0.887972678；菜单 profile maxScale 约 1.0810551454。

未解决：平移松手速度完整注入、原矩阵/deadzone、子菜单 pivot、系统 smooth path、native 融合链及 GONE 后生命周期。形变释放速度仍有经验换算，结束阈值也并非系统全等价。SVG/CSS 无真实系统 metaball、折射/色散；颜色与模糊仍待视觉校准。此次只移除背景并公开独立演示，不新增系统类研究、不发布 Release。

## 回归

在本目录 `npm test` 运行数学测试（20 + 17 + 14 项）。浏览器入口运行既有 18 + 12 + 14 项与新增透明/事件 15 项。可在控制台查看 `testResults`。合成 PointerEvent、pointer capture 替代和确定步进不是硬件手势、真实性能或视觉 1:1 验收。隐私校准页不属于公开测试页面。

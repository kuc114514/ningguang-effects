# 当前实现原理

> 当前发布页面为 [v4 按钮材质预览](../top-actions/V4.md)。本文保留独立模块 API／历史模块测试说明；不代表模块已同步获得 v4 自包含页面的材质改动。默认演示入口已转到 v4。

[项目首页](../README.md) · [Surface API](../top-actions/SURFACE.md) · [Top-actions API](../top-actions/REUSE.md) · [验证与限制](../top-actions/VALIDATION.md)

## 模块关系

```text
top-actions/motion-math.js      共享动力学与单位换算
  ├─ surface-engine.js         普通 DOM 壳：按钮、卡片、输入容器
  └─ top-actions.js            SVG 搜索/更多按钮、菜单适配器
       ├─ top-actions.css      宿主布局
       └─ demo-icons.js        原创演示图标，可替换为授权图标
```

两个适配器共享 `sourceTouchProfile`、`stepTranslation`、`releaseMotion` 和弹簧等数学函数，但各自管理节点、形状与交互。早期 `src/` Web Components 不是这条实现链，见[历史档案](archive/README.md)。

## 材质与形状

DOM 引擎在宿主中创建内容与材质壳，保留原有内容节点，使用 CSS 渐变、backdrop blur、边框和阴影；提供半透明与不透明模式。椭圆、胶囊、圆角矩形由 CSS 轮廓表达，不支持任意凹形、多孔轮廓或复杂 SVG path。

顶部适配器使用 SVG 路径变形和独立菜单层实现搜索展开、按压与菜单运动。两者都不是系统 shader、真实背景折射、色散或完整融合渲染。演示承载背景与组件材质分离；深灰背景不是夜间材质实现。

## 手势与单位

按压、rubber 平移、面积守恒双轴形变与释放弹簧使用共享数学核心。释放处理包含速度换算与回弹参数；经验换算、结束阈值及系统行为等价性仍有边界，不能据此声称完整复刻。

`sourcePxPerUnit` 是参考物理像素与适配器坐标单位的比例，`sourceDensity` 是参考物理像素与 dp 的比例；它们不是浏览器 DPR。默认参考值用于保持既有参数标定，集成时应按源坐标体系配置，详见两个 API 文档。

顶部适配器用 SVG `getScreenCTM()` 逆矩阵转换坐标。DOM 引擎在 `getBoxQuads()` 可用时使用二维仿射逆变换，否则回退到轴对齐缩放与平移；不保证任意旋转、倾斜、透视及复杂嵌套布局。

## 生命周期与集成责任

DOM 引擎通过 ResizeObserver 重测尺寸并取消当前手势；`destroy()` 清理动画、观察器与监听，恢复内容及原始内联样式。顶部适配器提供 `reset()` 与 `destroy()`。`advance()` 是确定步进测试辅助，不是生产帧率 API。

业务负责真实点击、原生 disabled、输入语义及无障碍。输入容器的 touch-action 会影响滚动和文本选择，应单独验收。动画循环持续运行至销毁，大量空闲实例尚未优化；停止使用时必须销毁。减少动态策略与具体配置见各适配器文档。

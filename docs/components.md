# 早期 Web Components API（未发布）

> 历史档案：本文对应早期组件或静态研究，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

[中文首页](../README.md) · [English](../README.en.md) · [历史组件演示](../archive/components.html)

## 接入

复制整个 `src/`（index.js 和 spring.js 必须保持相对位置），无需 npm/CDN/框架：

```html
<script type="module" src="./src/index.js"></script>
<ng-capsule label="分类" value="a"
 items='[{"value":"a","label":"日常"},{"value":"b","label":"灵感"}]'></ng-capsule>
<ng-menu label="新建" items='[{"value":"note","label":"笔记"}]'></ng-menu>
<ng-slider label="音量" min="0" max="100" step="1" value="42"></ng-slider>
<script type="module">
 await customElements.whenDefined('ng-slider');
 const slider = document.querySelector('ng-slider');
 slider.addEventListener('ng-input', e => console.log(e.detail.value));
 slider.value = 60;
</script>
```

在仓库根目录 `python3 -m http.server 8080 --bind 127.0.0.1`，访问 http://127.0.0.1:8080/archive/components.html 。ESM 的 file:// 加载受 CORS/浏览器限制，必须 HTTP(S)；不使用在线模块/CDN。`npm pack` 可生成私下分发包；package.json 的 private:true 刻意阻止误发布，包名尚未正式保留。默认导入自动注册三个标签，重复导入不重复 define。不要在组件定义前设置 JS 属性（先 await whenDefined）。

## 通用

- `theme="auto|light|dark"`，默认 auto，跟随 prefers-color-scheme。`opaque` 为布尔存在属性，低透明高可读；不对前景文字降透明度。`disabled` 也按存在即真，不写 disabled="false"。
- `motion="auto|reduce"`，默认 auto。系统 prefers-reduced-motion 始终优先，显式 auto 不能覆盖系统 reduce。reduce 保留功能与静态材质，立即定位。
- `label` 为内部交互控件的可访问名称，建议始终填写。Shadow DOM 内部语义不依赖宿主 aria-label 跨根传播。
- 可覆盖 CSS 自定义属性 `--ng-blur:20px`（CSS 模糊长度，非 Android 半径标定）、`--ng-glow:.35`（高光 alpha，0…1）、`--ng-bg`、`--ng-ink`、`--ng-selected`、`--ng-line`。颜色覆写需自行验对比度。除这些显式样式入口，样式不注入 document，不读写宿主全局变量，不访问存储或联网。
- 内部开放 Shadow DOM 方便检查；内部节点/字段不是稳定 API。不支持 SSR 中直接执行 import（依赖 HTMLElement）；可在客户端渐进加载。
- 所有自定义事件 bubbles:true、composed:true，不能取消。属性/JS 程序赋值不发用户选择事件；菜单 open 变化例外会发 ng-toggle。布尔属性用 toggleAttribute 或 disabled 属性。

## ng-capsule

原创胶囊式单选导航，内部 radiogroup/radio（不是带未实现 panel 的 tablist）。宿主根据事件自行切换页面内容。

- `items`：JSON 对象数组，默认 []；每项 `{value:string,label:string,disabled?:boolean}`。仅文本标签，不执行 HTML；无效项丢弃、重复 value 保留第一项。
- `value` 属性/字符串 property：希望选中的项；缺失/无效/禁用项时内部选择第一个可用项。内部实际选择以 aria-checked 和 ng-change.detail.value 为准；原始无效 value 属性不重写。
- `select(value)`：选择有效且未禁用项；实际变化发 `ng-change`，detail `{value:string}`。`focus(options)` 聚焦当前可用项。
- 左/右/上/下循环切换并聚焦，Home/End 到首尾，跳过 disabled；原生按钮 Enter/Space；单一 tab stop。disabled 禁所有项；items 动态更新会重建按钮，可能丢失原按钮焦点，调用 focus() 可恢复。

## ng-menu

- `items` 同上；`label` 默认“操作”。`open` 布尔属性/布尔 property，默认 false；disabled 时不能打开。
- `show(last=false)` 打开并聚焦首项（true 为末项）；`hide(restore=true)` 关闭，默认焦点回触发按钮；`toggle()`；`focus(options)` 聚焦触发按钮。
- `ng-select` detail `{value}`，用户激活菜单项后发出并关闭；`ng-toggle` detail `{open:boolean}`，连接期间 open 属性变化发出。
- ArrowDown/Up 打开、在项间循环，Home/End、Escape；Tab 关闭但不陷阱焦点；外点和外部 focusin 关闭且不抢焦点。直接设 open 不主动抢焦点，需键盘聚焦调用 show()。
- 闭合时立即 inert/aria-hidden，不等视觉弹簧完成才禁止交互。动画可反向，不重置速度。
- 普通定位面板，不是 top-layer/popover：祖先 overflow:hidden 会裁切；不自动翻转/避碰，不跨 iframe 关闭。集成时为菜单留足空间，别置于裁切容器。

## ng-slider

- 数字属性/property：min 默认0、max默认100、step默认1、value默认min。单位由宿主定义（音量百分比等）；max<min 时归一为 min；step至少0.000001；非有限输入用默认值；值按 min 起点量化到 step 并夹限，精度最多6位小数。
- `disabled` property；`focus(options)`；无 form-associated 支持，提交表单时需宿主同步隐藏 input。
- `ng-input` detail `{value:number}`：用户拖动/按键改变数值；`ng-change`：pointerup 提交一次（相对按下值有变化时），键盘每次有效变化提交。cancel/lost capture/窗口失焦保留最新值但不发提交。
- Left/Down 减 step，Right/Up 加 step，PageUp/Down 为10 step，Home/End 为边界。aria-valuenow 始终是实时逻辑值，不等动画完成。
- 轨道24 CSS px内边距；thumb32px；触区56px。touch-action:pan-y 保留纵向页面滚动，水平手势由控件处理；多指只接受第一个活动 pointer；pointer capture 释放/取消有清理。
- 拖动时修改弹簧目标，不把视觉 thumb 硬贴手指；松手不改位置/速度，也不添加 fling。快速反向/松开仍沿当前速度连续演进，存在设计上的弹性跟手滞后，不声称严格物理运动。

## 物理与生命周期

原创 `q''+2ζωq'+ω²(q-target)=0`，周期 .38 秒、阻尼比 .78，质量归一；这些是原创设计值，不是厂商参数。半隐式 Euler 最大4ms子步，帧 dt 上限32ms：卡顿时放慢，不追赶丢失时间。变目标不替换 q/v；稳定阈值位移和速度均小于 .0001 后归位停止帧。

每实例独立弹簧、pointer、AbortController 和 ResizeObserver。disconnect 清理监听/观察器、帧和指针；reconnect 重挂一次并按当前属性更新，保留值。document.hidden 时取消拖动并立即归位停止帧，返回不补帧；这是省资源/避免后台异常的策略，不保证跨后台速度连续。减少动态改变时也立即归位。普通用户交互过程才保证变目标不重置速度。

## 原创来源与支持边界

审阅旧 lab.js 后复用的是**本仓库原创**分层思路、弹簧方程/.38/.78设计值及 reduced/hidden 清理策略；旧实验室的 document 全局变量/单实例选择器不能直接作为组件，已独立重写。未复制厂商 shader、字体、图标、APK或私有源码。用 CSS backdrop-filter、透明叠色、光场、边框和内外阴影近似，不是真实折射/色散/官方底层实现。旧 docs/demo 完整保留。

需现代 Custom Elements、Shadow DOM、ESM、Pointer Events、ResizeObserver、AbortSignal listener、inert。无 backdrop-filter 时不透明底回退；forced-colors 使用系统色。CSS 圆角为普通圆弧。嵌套 backdrop root、任意背景对比度、旧 WebView 等由宿主验收。不承诺跨浏览器一致，更不承诺60/120fps。

实测与未测：[早期组件验证](component-verification.md)。自动测试页面：[tests](../tests/index.html)，不需要 npm。可选 Playwright 测试脚本保留但尚无成功运行记录；不要把它当通过结果。

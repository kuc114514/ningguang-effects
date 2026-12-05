# Ningguang Effects · 凝光视效

[中文](README.md) · [Live playground](https://kuc114514.github.io/ningguang-effects/) · [v1.0.0 historical research package](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) · [Full API](docs/components.md)

Independent, original Web Components inspired by the visual relationships studied in this repository: translucent surfaces, directional highlights, pointer-following light and interruptible springs. Not official OPPO/ColorOS code, not the system renderer, not true refraction or dispersion. No framework, runtime dependencies, CDN, telemetry or component storage.

## Install / quick start

**v1.1.0 is in development, has not passed visual acceptance, and has no Release or npm publication.** v1.0.0 is a historical research package, not the new components. Download the [main source ZIP](https://github.com/kuc114514/ningguang-effects/archive/refs/heads/main.zip), or copy `src/` intact from main. This is experimental source, not a stable release. Serve over HTTP(S), not file:// (ES modules are subject to browser CORS restrictions).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
# http://127.0.0.1:8080/ — playground
# http://127.0.0.1:8080/tests/ — in-browser automated assertions
```

```html
<script type="module" src="./src/index.js"></script>
<ng-capsule label="Category" value="a"
 items='[{"value":"a","label":"Notes"},{"value":"b","label":"Ideas"}]'></ng-capsule>
<ng-menu label="Create" items='[{"value":"note","label":"New note"}]'></ng-menu>
<ng-slider label="Volume" value="42" min="0" max="100" step="1"></ng-slider>
<script type="module">
 await customElements.whenDefined('ng-slider');
 const slider = document.querySelector('ng-slider');
 slider.addEventListener('ng-change', e => console.log(e.detail.value));
 slider.value = 60;
</script>
```

`npm pack` produces a portable ESM package. npm publishing is intentionally blocked with `private:true`; the package name has not been reserved. No npm credentials are required to run the demos.

## API

All components: `theme="auto|light|dark"` (auto default), boolean `opaque` and `disabled`, `motion="auto|reduce"` (system reduced motion always wins), `label`, `focus(options)`. Boolean attributes are true when present, including `disabled="false"`. Wait for customElements.whenDefined before assigning properties.

| Element | Attributes / properties | Methods | Events (detail) |
|---|---|---|---|
| ng-capsule | items JSON, value string | select(value), focus() | ng-change `{value}` |
| ng-menu | items JSON, open boolean, label | show(last=false), hide(restore=true), toggle(), focus() | ng-select `{value}`, ng-toggle `{open}` |
| ng-slider | min=0, max=100, step=1, value=min; numeric properties | focus() | ng-input `{value}`, ng-change `{value}` |

Items: `{value:string,label:string,disabled?:boolean}`. Plain text only; invalid entries are ignored, first duplicate value wins. Capsule uses a radio group with roving focus and arrow/Home/End navigation, not tabs without panels. Invalid capsule values visually fall back to the first enabled item without rewriting the raw attribute. Menu supports arrows, Home/End, Escape, outside pointer/focus and focus restoration. Setting open directly does not steal focus; show() does. The menu is not top-layer, has no collision placement, and may be clipped by ancestors.

Slider values are clamped and quantized from min, with six decimal places; min/max/step are host-defined units. Arrows change one step, PageUp/Down ten, Home/End reach the bounds. Pointer dragging emits input; release commits change if the value differs from pointer-down. Cancel keeps the latest value without committing. Keyboard changes commit immediately. Programmatic changes are silent except menu toggles. Events bubble and cross the Shadow DOM boundary. No form association: sync a hidden input yourself if needed.

## Material and lifecycle

Styles stay inside open Shadow DOM. CSS hooks: `--ng-blur:20px`, `--ng-glow:.35`, `--ng-bg`, `--ng-ink`, `--ng-selected`, `--ng-line`. These are original values, not measured manufacturer tokens. The spring has natural period .38 seconds, damping ratio .78, maximum 4ms substeps, a 32ms frame-delta clamp, and a .0001 settling threshold. Retargeting preserves position and velocity. Slider dragging changes the spring target rather than hard-locking the thumb; releasing keeps the same spring state, not a separate fling.

Each instance owns its listeners, state, ResizeObserver and frame requests. Disconnect aborts listeners, cancels capture/frames and stops observers. Reconnect retains values and reattaches once. Hidden documents and reduced-motion mode snap to the target and stop: continuity is intentionally not preserved across those accessibility/resource boundaries.

## Testing and limitations

27 DOM interaction assertions passed in the real Android Minis WebView; two Node spring tests passed. Keyboard/pointer inputs in the automated page are synthetic; pointer capture is mocked only for those handler tests. Browser-tool clicks separately verify the live UI. This is not trusted hardware swipe, TalkBack or performance certification. Background `document.hidden`/rAF throttling was observed. Additional Playwright infrastructure was attempted but browser installation/startup did not complete; its script is supplied, **not reported as passing**.

Needs modern Custom Elements, Shadow DOM, ES modules, Pointer Events, AbortSignal listeners, ResizeObserver and inert. Blur has an opaque fallback. Forced colors and explicit opaque modes are included; arbitrary transparent backgrounds need their own contrast audit. Safari, Firefox, older WebViews, screen readers and 60/120fps have not been verified. See [verification](docs/component-verification.md).

## Research preserved

[Material lab](demo/material-lab.html) · [Notes demo](demo/index.html) · [Implementation study](docs/material-replication.md) · [Evidence and unknowns](docs/material-evidence.md)

The prior studies and demos remain separate. Only this repository's original material/spring ideas were reused; vendor shaders/APKs/fonts/icons/decompiled sources are not distributed. The notes demo uses localStorage; the new components do not. The original private repository and v1.0.0 release are untouched. Original contributions are [MIT licensed](LICENSE); third-party materials and trademarks are excluded.

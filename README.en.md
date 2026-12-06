# Ningguang Effects

## Latest: confirmed v2 visual simulation preview

**[Open confirmed v2 (SDR light)](https://kuc114514.github.io/ningguang-effects/top-actions/confirmed-v2.html?menuColorStage=sdr-light)** · [Version notes and verification limits](top-actions/CONFIRMED-V2.md)

Byte-frozen, original, fully inline HTML: button blur 4.2 and menu blur 10 CSS px, lighter shadows and brighter thin rims. Not native-equivalent. Performance optimizations exist, but sustained on-device FPS and complete neck-connection behavior have not passed acceptance. Both legacy demo entry URLs redirect here. The modular APIs below remain independent experiments, not the integration contract of this standalone file.

Original, framework-free Web material and touch-motion experiments. The current DOM surface engine and SVG search/menu adapter share a motion core. Not official OPPO / ColorOS components, not the system renderer, and not physical refraction or dispersion. No CDN or runtime dependencies.

[中文](README.md) · **[Surface demo](https://kuc114514.github.io/ningguang-effects/top-actions/surface.html)** · [Search/menu demo](https://kuc114514.github.io/ningguang-effects/top-actions/) · [main source ZIP](https://github.com/kuc114514/ningguang-effects/archive/refs/heads/main.zip)

## Quick start

Download or clone `main`, then serve the repository over HTTP(S):

```sh
python3 -m http.server 8080 --bind 127.0.0.1
# http://127.0.0.1:8080/top-actions/surface.html
```

Copy `motion-math.js` and `surface-engine.js` from `top-actions/` to your site:

```html
<div id="surface" style="width:160px">
  <button type="button" style="width:100%;height:52px">Action</button>
</div>
<script src="./top-actions/motion-math.js"></script>
<script src="./top-actions/surface-engine.js"></script>
<script>
  const surface = NingguangSurface.attach('#surface', {
    shape: 'pill', material: 'translucent', radius: 24
  });
  // Call surface.destroy() when finished.
</script>
```

Content nodes and business event listeners are retained. The host application owns actions, disabled semantics and accessibility. Search/menu uses a separate SVG adapter, not a complex-path mode of the DOM engine.

## Documentation

The detailed documentation is in Chinese:

- [Surface API, configuration and lifecycle](top-actions/SURFACE.md)
- [Top-actions API and events](top-actions/REUSE.md)
- [Architecture and implementation boundaries](docs/architecture.md)
- [Verification and known limitations](top-actions/VALIDATION.md) · [Browser tests](https://kuc114514.github.io/ningguang-effects/top-actions/tests.html)
- [Historical components and research archive](docs/archive/README.md)

## Version and support

**Current implementation: `top-actions/` on `main`.** This is experimental source, not a stable package. Pin a commit SHA for reproducible integration. Nothing has been published to npm.

The [v1.0.0 Release](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) is a historical research package and does not contain the current engine. There is no v1.1.0 Release. Earlier Web Components and research demos are documented separately in the archive.

Supported DOM shapes are rounded rectangles, pills and ellipses, not arbitrary complex paths. CSS/SVG materials do not reproduce system fusion or optical refraction; the dark-gray demo background is not an adaptive dark material. Synthetic events and deterministic stepping do not certify hardware gestures, performance, accessibility or visual equivalence. Safari/Firefox, IME/text selection and complex coordinate transforms remain unverified. Idle scheduling optimizations exist, but sustained on-device FPS and complete neck-connection behavior remain unaccepted.

## License

Original code and prose are covered by [LICENSE](LICENSE). Vendor APKs, Smali, original recordings/screenshots, fonts and vendor icons are not distributed. Third-party names and minimal symbol references are research attribution, not a grant of third-party rights.

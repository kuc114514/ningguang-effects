# 历史档案

[返回当前项目](../../README.md) · [当前通用引擎](../../top-actions/SURFACE.md)

这里收录早期独立实现与静态研究，不是当前 surface / top-actions API，也不代表同一版本的组件套件。为保留外部链接与代码引用，研究正文、源文件和测试保留原路径；本页统一提供历史导航。

## 早期 Web Components（未发布）

`src/index.js` / `src/spring.js` 是独立的胶囊导航、弹出菜单、弹簧滑块实现，不与 `top-actions/motion-math.js` 共用核心，不能混用 API。

- [组件演示](../../archive/components.html)
- [API 与接入](../components.md)
- [验证与限制](../component-verification.md)
- [浏览器测试](../../tests/index.html)

旧文档曾使用 v1.1.0 开发标记，但不存在对应 Release 或 npm 包。该标记不是当前引擎版本。根 package.json 的 `0.0.0` 是非发布占位，不是新版本；该文件仅用于仓库开发工具与早期 ESM 导出，`private:true` 防止误发布；当前引擎通过普通脚本接入。

## 材料与 Notes 设计研究

- [材料实验室](../../demo/material-lab.html) · [实现手册](../material-replication.md)
- [材料证据与未知项](../material-evidence.md)
- [Notes 演示](../../demo/index.html) · [基础研究](../research.md)
- [设计参数](../tokens.md) · [Web / Compose 指南](../replication.md)
- [研究验证范围](../verification.md)

Notes 演示仅在浏览器 localStorage 保存演示数据，失败时退回页面内存；没有联网同步、AI、富文本、手写或系统集成。Compose 示例未经 Android 工程编译验收。

## 历史发行包

[v1.0.0 Release](https://github.com/kuc114514/ningguang-effects/releases/tag/v1.0.0) 是固定的历史研究快照。Release 及其附件保持原样；`main` 中后续增加的引擎与早期组件不应被描述为该发行包内容。需要当前实现请使用 `main` 并固定提交 SHA。

## 样本身份

静态研究对象为 OPPO Notes `com.oplus.aipaper`，versionName `17.10.50`、versionCode `170100050`，minSdk `33`、targetSdk `36`，七个 DEX。APK SHA-256：

```text
7a72f6f3ddd72b676c4cd6dde2204c5beaf19e2d39c62b082f31c253a716a1d5
```

应用版本不能推导系统版本或通用设计规范。静态定义与调用链不等于真机执行证据。当前材质校准另有录屏参考，但未完成受控原机复验、逐像素对比或帧时间验收；参考视频不随仓库分发。仓库仅保留客观摘要与最小符号定位，不分发样本或反编译文件。

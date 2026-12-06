# 已确认 v2：视觉模拟试用

## 固定发布内容

- [在线打开（必须使用 SDR light 分支）](https://kuc114514.github.io/ningguang-effects/top-actions/confirmed-v2.html?menuColorStage=sdr-light)
- [单文件源码](confirmed-v2.html)：全内联原创 JS / CSS / HTML，无运行时外部依赖。
- SHA256：`6886df0e349fb03d0266ee8650154bff2a80f0a89aae942af9596869cc6a0d8b`。
- 本文件来自用户确认的第二版，原字节发布；HTML title 中保留的“待确认 v2 / 待确认 v1”是冻结文件的历史文字，不代表发布的是旧候选，不为改名修改视觉源文件。
- 旧入口 `surface.html`、`index.html` 跳转到 `confirmed-v2.html?menuColorStage=sdr-light`，不继承其他视觉分支查询参数。

## 复刻方式与边界

本版是 Web 视觉模拟，不是厂商组件、系统渲染器或 native 等效实现。按钮 blur 为 4.2 CSS px，菜单 blur 为 10 CSS px；第二版阴影更淡、细边更亮。这些是原创模拟拟合参数，不是原生单位的等价转换。

背景、图标、代码为原创；不新增或分发厂商资产、录屏、截图、字体、APK、Smali 或系统库。既有模块接口与历史研究文档继续保留，不应将其全部验证结论套用于此内联版。

已有按需调度等性能优化，但真机长时 FPS、完整连颈效果、跨浏览器及无障碍尚未完整验收。自动化回归与发布成功不代表以上验收完成，也不承诺视觉 1:1 或稳定帧率。

## 本地体验

在仓库根目录执行 `python3 -m http.server 8080`，打开：

`http://127.0.0.1:8080/top-actions/confirmed-v2.html?menuColorStage=sdr-light`

发布时通过既有 GitHub Pages workflow 拷贝原文件，不做压缩、重写或注入。可用 `sha256sum top-actions/confirmed-v2.html` 核对固定内容，并对公网下载的同一 HTML 做相同检查。

## 历史与回滚

本次发布前的主分支提交：`e67647224f25467ff3236d8fbbef6162b4656e11`。需要回滚时，以新提交 revert 本次发布提交并正常推送，禁止 reset/force push；不删除历史 Release 或私有证据。

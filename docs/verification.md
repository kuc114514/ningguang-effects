# 早期研究验证范围

> 历史档案：本文对应静态研究与早期演示，不是当前 surface API。[档案目录](archive/README.md) · [当前项目](../README.md)

## 来源与方法

样本身份与 SHA-256 见[档案目录](archive/README.md)。Apktool 2.12.1 独立解码覆盖资源与七个 DEX；关键资源、元数据及业务类经过字节比对。官方术语、调用链和系统不可见边界见[材料证据](material-evidence.md)。静态定义与调用不代表原应用在真机实际执行；未核实 APK 发布渠道与签名真实性。

## 自动检查

在仓库根目录执行 `python3 tools/check.py`，检查文件类型、常见凭证模式、相对链接、演示资源、重复 ID 及演示中的网络/HTML 注入原语。`node --check demo/app.js` 与 `node --check demo/lab.js` 检查语法。检查不是完整安全扫描或法律审查。

## 浏览器覆盖

- Notes 演示：Android 内置 WebView 中验证过新增、编辑、搜索、收藏、暗色切换、localStorage 持久化、删除确认/取消、空结果、安全文本及窄屏布局。
- 材料实验室：验证过滑条/图层控制、模糊更新、配置导入导出、无效配置拒绝、背景切换、减少动态/高可读模式及窄屏布局。
- 弹簧：后台 `document.hidden` 导致真实 requestAnimationFrame 等待测试受节流影响；确定步进验证过按压与回正，不能据此评价实时手感或帧率。
- 资源：源码没有 fetch/XHR/WebSocket/CDN。资源列表检查显示本地 CSS/JS，但“无 HTTP 资源”的布尔检查结果曾不一致；未完成断网代理抓包，不能宣称完整网络审计通过。

## 未完成

原应用运行与系统合成器对照、像素/动画帧测量、跨浏览器矩阵、低端 GPU 性能、TalkBack 全流程、软键盘/系统返回、RTL、200% 字号与 forced-colors 实机验收均未完成。Compose 仅提供独立示例和步骤，未进行完整 Android 工程编译。网页演示通过不等于这些项目通过。

# Frame Window

A read-only, offline slide viewer for Excalidraw. Use frames as camera windows. A diagram can appear in both an overview and a detail shot without reassigning or duplicating it. Inspired by the missing-content feedback in [Excalidraw #7230](https://github.com/excalidraw/excalidraw/issues/7230). Independent project, Chinese controls.

[Download v1.0.0](https://github.com/y9295915-pixel/frame-window/releases/download/v1.0.0/frame-window-v1.0.0.zip) · [Third-party licenses](THIRD_PARTY.md)

## Run locally

Extract the entire ZIP and open **index.html** in Microsoft Edge. No server, account or installation. Keep the scripts and assets together. Delete the folder to uninstall.

1. Choose **示例** for an overview and a close-up of the same yellow ellipse. It has no frame assignment. Both slides should show it.
2. Choose **打开画布** or drop a local .excalidraw JSON file with ordinary frames. Use the selector or arrow keys to navigate in file order. Press F for fullscreen and Esc to exit.
3. **保存 PNG** saves only the current rectangular view, at up to 2× size with a maximum edge of 4096 pixels. Share the PNG to avoid distributing the source scene.

**Review every slide before presenting.** All visible artwork inside the window is included, even private notes assigned to another frame. Frames and their titles are hidden. Deleted elements are omitted. Links are inert. The source is never rewritten.

## Scope and verification

Uses Excalidraw 0.17.6 for static drawings, text and embedded PNG, JPEG, GIF and WebP images. Newer fonts or shapes can look different. No video, live embeds, rotated frames, private sidebar order or hosted sharing. The whole scene is rendered per page, so large boards can be slow. Unsupported elements can prevent a file from opening.

For development tests, use Python 3.11 with Playwright, Pillow and Microsoft Edge installed. Run `python test.py` in this directory. It uses synthetic scenes and checks actual downloaded PNG pixels, frame overlap, clipping, negative coordinates, deleted objects, background, rapid navigation, keyboard, fullscreen, 375px layout, invalid files and unexpected HTTP requests. No editor account needed.

## 中文使用说明

Frame Window 是离线只读放映工具。用画框截取画布范围，同一张图可以同时出现在全景和局部页，无需修改画框归属。完整解压后用 Edge 打开 **index.html**，无需安装，删除文件夹即可卸载。

点击「示例」，用方向键在全景与局部间切换，两页都能看到未绑定的黄色椭圆。打开自己的画布后，按文件中的画框顺序放映，也可以直接选页。按 F 全屏，Esc 退出。「保存 PNG」只导出当前画面，最长边不超过 4096 像素。

**分享前请逐页检查**。画框范围内的私人批注也会显示，包括属于其他画框的图形。原文件保持不变。画框标题、已删除元素不会显示。链接不可点击。不支持嵌入视频、旋转画框、在线分享或读取演示侧栏顺序。使用 0.17.6 渲染器，新版字体可能存在差异，大画布可能较慢。

复测需 Python 3.11、Playwright、Pillow 和 Edge，在本目录运行 `python test.py`。程序源码使用 MIT 许可，第三方组件保留各自许可。

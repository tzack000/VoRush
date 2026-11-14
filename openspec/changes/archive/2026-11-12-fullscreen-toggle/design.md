# 全屏开关

## 决定

用标准 Fullscreen API，并保留 `webkitRequestFullscreen` / `webkitExitFullscreen`，给还没去掉前缀的 iPad Safari。

按钮挂在 `#ui` 上，`z-index: 60`，开始界面、地图、答题和结算时都能点到。点击用 `click`，不 `preventDefault`，否则 iPad 会取消这次用户手势，`requestFullscreen` 被拒绝。

全屏目标是 `#game`，里面同时有画布和 UI。`fullscreenchange` 后再派发一次 `resize`，让 `IslandScene` 按新尺寸重设画布。

状态不持久化。不支持 API 时 `mountFullscreenButton` 返回 null，不渲染按钮。

# 全屏开关

## Why

iPad Safari 顶上的地址栏会挡住画面。孩子需要一枚始终在的按钮，把游戏铺满屏幕，也能退回来。

## What Changes

- 右上角增加「全屏 / 退出全屏」按钮，触控区不小于约 60pt。
- 进入全屏的是 `#game`，画布和 DOM 一起铺满。
- 浏览器不支持时不显示按钮。不新增 localStorage 键。

## Impact

- `src/ui/fullscreen.ts`、`src/game/Game.ts`、`src/ui/styles.css`
- 规格：`dom-ui-layer`

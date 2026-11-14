# 前 9 关默认解锁

## Why

P.1 的八份默书已经玩过，再从第 1 关逐关推解锁，孩子进不了后面已经学过的词表。前 9 关应该一进地图就能选；P.2 仍从通关第 9 关开始逐关打开。

## What Changes

- 第 1~9 关不看通关记录，默认可以进入。
- 第 10 关起仍需通关前一关，一次只解锁下一关。
- 「新关卡解锁」动画只在真的打开新关时播放。通关第 1~8 关只刷新星星。

## Impact

- `src/data/levels.ts` 的 `isLevelUnlocked`
- `src/data/mapLayout.ts` 的 `newlyUnlocked`（改为返回新变成可进入的关卡）
- 大地图取景：空进度会框住第 1~9 关加第 10 关诱饵
- 规格：`level-progression`、`world-map`

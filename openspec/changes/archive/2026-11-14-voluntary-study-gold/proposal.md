# 布防时主动学习换金币

## Why

第 9 关是双路双堡，怪更厚、更快。固定练习的金币只够勉强放塔，孩子守不住时没有办法靠再认单词把塔补上。

## What Changes

- 每个布防阶段增加「再学一题」按钮。答一题按原有分档发金币，并写入学习记录。
- 每关最多主动答 8 题，用完按钮消失。不推进波次，固定练习仍然必做。

## Impact

- `src/data/economy.ts`、`src/game/LevelController.ts`
- 规格：`learning-economy`、`level-session`

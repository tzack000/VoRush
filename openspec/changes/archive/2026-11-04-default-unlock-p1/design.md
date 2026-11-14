# 前 9 关默认解锁

## 决定

解锁仍由 `isLevelUnlocked(index, clearedIds)` 纯函数决定，不写新的 localStorage 键，也不把前 9 关标成已通关。

- `index <= 9` 恒为可进入。
- `index > 9` 仍要求 `LEVELS[index - 2]` 的 id 在已通关集合里。

节点三态不变：已通关 / 当前（已解锁且未通关）/ 锁定。因此空进度下第 1~9 关都是「当前」，都会带可进入的外观；第 10 关是第一座锁定岛，并作为取景诱饵。

`newlyUnlocked` 改为比较前后两次 `isLevelUnlocked`，只返回从锁定变为可进入的序号。通关第 9 关得到 `[10]`，解锁动画和星星弹跳仍走现有的 `playUnlock(index)` / `popStars(index - 1)`。

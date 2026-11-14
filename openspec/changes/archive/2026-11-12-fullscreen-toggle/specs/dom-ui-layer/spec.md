# dom-ui-layer 规格

## ADDED Requirements

### Requirement: 全屏开关

浏览器支持全屏 API 时，游戏 SHALL 在画面右上角提供一枚始终可点的全屏按钮，触控区不小于约 60pt。点击在全屏与窗口之间切换；进入全屏后画布铺满该全屏区域，按钮文案变为「退出全屏」。不支持全屏 API 时不显示该按钮。全屏状态 SHALL NOT 写入 localStorage。

#### Scenario: 进入全屏

- **WHEN** 玩家在开始界面、大地图或关卡中点击「全屏」
- **THEN** 游戏区域进入系统全屏，按钮变为「退出全屏」

#### Scenario: 退出全屏

- **WHEN** 玩家在全屏中点击「退出全屏」
- **THEN** 回到浏览器窗口，按钮变回「全屏」

#### Scenario: 不支持时不显示

- **WHEN** 当前浏览器没有元素全屏 API
- **THEN** 画面上不出现全屏按钮

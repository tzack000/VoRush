import { describe, expect, it, vi } from 'vitest';
import {
  canRequestFullscreen,
  fullscreenButtonLabel,
  readFullscreenActive,
  requestOrExit,
} from '../src/ui/fullscreen';

describe('全屏开关', () => {
  it('按钮文案随是否全屏切换', () => {
    expect(fullscreenButtonLabel(false)).toBe('全屏');
    expect(fullscreenButtonLabel(true)).toBe('退出全屏');
  });

  it('标准全屏元素和 webkit 全屏元素都算已进入', () => {
    const el = {} as Element;
    expect(readFullscreenActive({ fullscreenElement: null })).toBe(false);
    expect(readFullscreenActive({ fullscreenElement: el })).toBe(true);
    expect(readFullscreenActive({ fullscreenElement: null, webkitFullscreenElement: el })).toBe(true);
  });

  it('没有 requestFullscreen 时不提供按钮', () => {
    expect(canRequestFullscreen({})).toBe(false);
    expect(canRequestFullscreen({ webkitRequestFullscreen: () => {} })).toBe(true);
    expect(canRequestFullscreen({ requestFullscreen: () => {} })).toBe(true);
  });

  it('未全屏时请求进入，已全屏时退出', () => {
    const requestFullscreen = vi.fn(() => Promise.resolve());
    const exitFullscreen = vi.fn(() => Promise.resolve());
    const webkitRequestFullscreen = vi.fn();
    const webkitExitFullscreen = vi.fn();

    expect(requestOrExit({ fullscreenElement: null, exitFullscreen }, { requestFullscreen })).toBe('enter');
    expect(requestFullscreen).toHaveBeenCalledOnce();

    expect(
      requestOrExit({ fullscreenElement: {} as Element, exitFullscreen }, { requestFullscreen }),
    ).toBe('exit');
    expect(exitFullscreen).toHaveBeenCalledOnce();

    expect(requestOrExit({ fullscreenElement: null }, { webkitRequestFullscreen })).toBe('enter');
    expect(webkitRequestFullscreen).toHaveBeenCalledOnce();

    expect(
      requestOrExit(
        { fullscreenElement: null, webkitFullscreenElement: {} as Element, webkitExitFullscreen },
        {},
      ),
    ).toBe('exit');
    expect(webkitExitFullscreen).toHaveBeenCalledOnce();
  });
});

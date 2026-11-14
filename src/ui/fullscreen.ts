/** 全屏开关。不写 localStorage：进不进全屏只看这一次的系统状态。 */

export interface FullscreenDocument {
  fullscreenElement: Element | null;
  webkitFullscreenElement?: Element | null;
  exitFullscreen?: () => Promise<void> | void;
  webkitExitFullscreen?: () => void;
}

export interface FullscreenTarget {
  requestFullscreen?: () => Promise<void> | void;
  webkitRequestFullscreen?: () => void;
}

export function fullscreenButtonLabel(active: boolean): string {
  return active ? '退出全屏' : '全屏';
}

export function readFullscreenActive(doc: FullscreenDocument): boolean {
  return doc.fullscreenElement != null || doc.webkitFullscreenElement != null;
}

export function canRequestFullscreen(target: FullscreenTarget): boolean {
  return typeof target.requestFullscreen === 'function' || typeof target.webkitRequestFullscreen === 'function';
}

function settle(result: Promise<void> | void): void {
  void Promise.resolve(result).catch(() => {});
}

/** 已在全屏则退出，否则让 target 进入全屏。返回这一次想做的动作。 */
export function requestOrExit(doc: FullscreenDocument, target: FullscreenTarget): 'enter' | 'exit' {
  if (readFullscreenActive(doc)) {
    if (typeof doc.exitFullscreen === 'function') settle(doc.exitFullscreen());
    else doc.webkitExitFullscreen?.();
    return 'exit';
  }
  if (typeof target.requestFullscreen === 'function') settle(target.requestFullscreen());
  else target.webkitRequestFullscreen?.();
  return 'enter';
}

/**
 * 在 UI 层挂一枚全屏按钮。浏览器不支持时不挂，返回 null。
 * 用 click 而不是 pointerdown：iPad 上 preventDefault 会吃掉进入全屏所需的手势。
 */
export function mountFullscreenButton(uiRoot: HTMLElement, target: HTMLElement): HTMLButtonElement | null {
  if (!canRequestFullscreen(target)) return null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn fullscreen-btn';
  const sync = () => {
    const active = readFullscreenActive(document);
    button.textContent = fullscreenButtonLabel(active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  };
  button.addEventListener('click', () => {
    requestOrExit(document, target);
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  });
  const onChange = () => {
    sync();
    window.dispatchEvent(new Event('resize'));
  };
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
  sync();
  uiRoot.append(button);
  return button;
}

export type ScreenOrientationMode = 'portrait' | 'landscape';

export interface OrientationToggleResult {
  status: 'locked' | 'manual';
  target: ScreenOrientationMode;
}

type LockableScreenOrientation = ScreenOrientation & {
  lock?: (orientation: 'any' | 'natural' | 'landscape' | 'portrait' | 'portrait-primary' | 'portrait-secondary' | 'landscape-primary' | 'landscape-secondary') => Promise<void>;
  unlock?: () => void;
};

/**
 * Reads the current viewport orientation reliably across mobile/tablet browsers.
 */
export function getCurrentOrientation(): ScreenOrientationMode {
  if (typeof window === 'undefined') return 'portrait';
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait';
  }
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
}

/**
 * Attempts to toggle screen orientation between vertical (portrait) and horizontal (landscape)
 * using the Screen Orientation API. On Android browsers that require fullscreen for locking,
 * briefly tries entering fullscreen before locking (exiting fullscreen if locking is unsupported).
 * Returns { status: 'manual', target } when the OS/browser (e.g. iOS Safari or embedded frame)
 * requires the user to physically rotate the device.
 */
export async function toggleScreenOrientation(): Promise<OrientationToggleResult> {
  const current = getCurrentOrientation();
  const target: ScreenOrientationMode = current === 'landscape' ? 'portrait' : 'landscape';

  if (typeof window === 'undefined' || typeof screen === 'undefined') {
    return { status: 'manual', target };
  }

  const orientationApi = screen.orientation as LockableScreenOrientation | undefined;
  if (!orientationApi || typeof orientationApi.lock !== 'function') {
    return { status: 'manual', target };
  }

  try {
    await orientationApi.lock(target);
    return { status: 'locked', target };
  } catch {
    // Some mobile Chromium browsers only allow screen.orientation.lock() in fullscreen
    const docEl = document.documentElement;
    const wasFullscreen = Boolean(document.fullscreenElement);
    if (!wasFullscreen && typeof docEl.requestFullscreen === 'function') {
      try {
        await docEl.requestFullscreen();
        await orientationApi.lock(target);
        return { status: 'locked', target };
      } catch {
        if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
          try {
            await document.exitFullscreen();
          } catch {
            // Ignore exit errors
          }
        }
      }
    }
    return { status: 'manual', target };
  }
}

/**
 * Returns a brief, user-friendly tip explaining how to rotate when the browser restricts locking.
 */
export function getManualRotateMessage(target: ScreenOrientationMode, lang: 'es' | 'en' = 'es'): string {
  if (lang === 'en') {
    return target === 'landscape'
      ? 'Turn your device sideways to play in landscape (check auto-rotate).'
      : 'Turn your device upright to play in portrait (check auto-rotate).';
  }
  return target === 'landscape'
    ? 'Gira tu dispositivo de lado para jugar en horizontal (revisa la rotación automática).'
    : 'Gira tu dispositivo en vertical para cambiar la vista (revisa la rotación automática).';
}

export function getLockedRotateMessage(target: ScreenOrientationMode, lang: 'es' | 'en' = 'es'): string {
  if (lang === 'en') {
    return target === 'landscape' ? 'Landscape view enabled' : 'Portrait view enabled';
  }
  return target === 'landscape' ? 'Vista horizontal activada' : 'Vista vertical activada';
}

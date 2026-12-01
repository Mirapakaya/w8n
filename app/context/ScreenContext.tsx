import React, { createContext, useContext, useEffect, useState } from 'react';

export type DeviceTier =
  | 'compact-phone' // < 360px
  | 'phone'         // 360px - 767px
  | 'tablet'        // 768px - 1023px
  | 'laptop'        // 1024px - 1439px
  | 'desktop'       // 1440px - 1919px
  | 'ultrawide';    // >= 1920px

export type LayoutShellMode =
  | 'mobile-bottom-nav'
  | 'tablet-rail'
  | 'desktop-sidebar';

export interface ScreenState {
  width: number;
  height: number;
  deviceTier: DeviceTier;
  layoutMode: LayoutShellMode;
  orientation: 'portrait' | 'landscape';
  isTouch: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  gridColumns: number;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
}

function computeScreenMetrics(w: number, h: number) {
  let deviceTier: DeviceTier = 'desktop';
  let layoutMode: LayoutShellMode = 'desktop-sidebar';
  let gridColumns = 4;

  if (w < 360) {
    deviceTier = 'compact-phone';
    layoutMode = 'mobile-bottom-nav';
    gridColumns = 1;
  } else if (w < 768) {
    deviceTier = 'phone';
    layoutMode = 'mobile-bottom-nav';
    gridColumns = 2;
  } else if (w < 1024) {
    deviceTier = 'tablet';
    layoutMode = 'tablet-rail';
    gridColumns = w >= 840 ? 3 : 2;
  } else if (w < 1440) {
    deviceTier = 'laptop';
    layoutMode = 'desktop-sidebar';
    gridColumns = 3;
  } else if (w < 1920) {
    deviceTier = 'desktop';
    layoutMode = 'desktop-sidebar';
    gridColumns = 4;
  } else {
    deviceTier = 'ultrawide';
    layoutMode = 'desktop-sidebar';
    gridColumns = 5;
  }

  const orientation: 'portrait' | 'landscape' = h >= w ? 'portrait' : 'landscape';
  const isTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)').matches);

  return {
    width: w,
    height: h,
    deviceTier,
    layoutMode,
    orientation,
    isTouch: Boolean(isTouch),
    isMobile: w < 768,
    isTablet: w >= 768 && w < 1024,
    isDesktop: w >= 1024,
    gridColumns,
  };
}

const ScreenContext = createContext<ScreenState>({
  ...computeScreenMetrics(1280, 800),
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
  toggleSidebar: () => {},
});

export const ScreenProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [metrics, setMetrics] = useState(() =>
    typeof window !== 'undefined'
      ? computeScreenMetrics(window.innerWidth, window.innerHeight)
      : computeScreenMetrics(1280, 800)
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    let lastLayoutMode: LayoutShellMode | null = null;

    // 1. Dynamic Screen Size & VisualViewport Adaptation
    const syncViewport = () => {
      const vw = Math.round(
        window.visualViewport?.width || window.innerWidth || 1280
      );
      const vh = Math.round(
        window.visualViewport?.height || window.innerHeight || 800
      );
      const next = computeScreenMetrics(vw, vh);
      setMetrics(next);

      if (lastLayoutMode !== next.layoutMode) {
        lastLayoutMode = next.layoutMode;
        if (next.layoutMode === 'tablet-rail') {
          setSidebarCollapsed(true);
        } else if (next.layoutMode === 'desktop-sidebar') {
          setSidebarCollapsed(false);
        }
      }

      const root = document.documentElement;
      root.style.setProperty('--app-vw', `${vw}px`);
      root.style.setProperty('--app-vh', `${vh}px`);
      root.dataset.deviceTier = next.deviceTier;
      root.dataset.screenTier = next.deviceTier;
      root.dataset.layoutMode = next.layoutMode;
      root.dataset.orientation = next.orientation;
      root.dataset.zoomLocked = 'true';
    };

    syncViewport();

    window.addEventListener('resize', syncViewport, { passive: true });
    window.addEventListener('orientationchange', syncViewport, {
      passive: true,
    });
    window.visualViewport?.addEventListener('resize', syncViewport, {
      passive: true,
    });

    // 2. Strict Global Zoom-In & Zoom-Out Disabler across all screens
    const preventWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    const preventKeyboardZoom = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === '+' ||
          e.key === '-' ||
          e.key === '=' ||
          e.key === '_' ||
          e.key === '0' ||
          e.code === 'NumpadAdd' ||
          e.code === 'NumpadSubtract' ||
          e.code === 'Equal' ||
          e.code === 'Minus' ||
          e.code === 'Digit0')
      ) {
        e.preventDefault();
      }
    };

    const preventPinchTouch = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    let lastTouchEnd = 0;
    const preventDoubleTapZoom = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    };

    const preventWebkitGesture = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('wheel', preventWheelZoom, { passive: false });
    window.addEventListener('keydown', preventKeyboardZoom, { passive: false });
    document.addEventListener('touchstart', preventPinchTouch, {
      passive: false,
    });
    document.addEventListener('touchmove', preventPinchTouch, {
      passive: false,
    });
    document.addEventListener('touchend', preventDoubleTapZoom, {
      passive: false,
    });
    document.addEventListener('gesturestart', preventWebkitGesture, {
      passive: false,
    });
    document.addEventListener('gesturechange', preventWebkitGesture, {
      passive: false,
    });
    document.addEventListener('gestureend', preventWebkitGesture, {
      passive: false,
    });

    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      window.visualViewport?.removeEventListener('resize', syncViewport);
      window.removeEventListener('wheel', preventWheelZoom);
      window.removeEventListener('keydown', preventKeyboardZoom);
      document.removeEventListener('touchstart', preventPinchTouch);
      document.removeEventListener('touchmove', preventPinchTouch);
      document.removeEventListener('touchend', preventDoubleTapZoom);
      document.removeEventListener('gesturestart', preventWebkitGesture);
      document.removeEventListener('gesturechange', preventWebkitGesture);
      document.removeEventListener('gestureend', preventWebkitGesture);
    };
  }, []);

  return (
    <ScreenContext.Provider
      value={{
        ...metrics,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar: () => setSidebarCollapsed((prev) => !prev),
      }}
    >
      {children}
    </ScreenContext.Provider>
  );
};

export const useScreen = () => useContext(ScreenContext);

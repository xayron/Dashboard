import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import type {
  AQIData,
  CalendarEvent,
  ColorMode,
  DashboardMode,
  F1Data,
  F1WidgetId,
  F1WidgetSize,
  MorningWidgetId,
  FinanceItem,
  MediaPlayerData,
  PhotoItem,
  SystemHealth,
  TodoTask,
  UIStyle,
  WeatherData,
  NewsItem,
  NewsCategory,
  GridLayoutBackup,
} from '../types/dashboard';
import { haService } from '../services/homeAssistant';
import { fetchWeatherData, getFallbackWeatherAndAQI } from '../services/weatherService';
import { getF1Data, getFallbackF1Data } from '../services/f1Service';
import { getFinanceData } from '../services/financeService';
import { photoService } from '../services/photoService';
import { getCalendarEvents, getTodoTasks } from '../services/calendarService';
import { fetchNews, getFallbackNews } from '../services/newsService';
import { remoteSyncService } from '../services/remoteSyncService';
import type { DashboardStateSnapshot } from '../types/remote';

import { THEMES, type ThemeId, type ThemeDefinition } from '../types/theme';
import {
  UI_STYLES,
  UI_STYLE_ORDER,
  DEFAULT_F1_WIDGETS,
  DEFAULT_F1_WIDGET_SIZES,
  type UIStyleInfo,
} from '../constants/uiStyles';

export { UI_STYLES, type UIStyleInfo };

export type SettingsLayout = 'drawer' | 'modal';

interface DashboardContextType {
  uiStyle: UIStyle;
  setUiStyle: (style: UIStyle) => void;
  toggleUiStyle: () => void;
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
  theme: ThemeId;
  themeDef: ThemeDefinition;
  setTheme: (theme: ThemeId) => void;
  activeMode: DashboardMode;
  autoCalculatedMode: DashboardMode;
  manualOverrideMode: DashboardMode | null;
  setManualOverrideMode: (mode: DashboardMode | null) => void;
  isRaceWeekendSimulated: boolean;
  setIsRaceWeekendSimulated: (val: boolean) => void;
  now: Date;
  weather: WeatherData;
  aqi: AQIData;
  f1: F1Data;
  media: MediaPlayerData;
  /** Computed live position in seconds (advances locally every second between HA pushes) */
  livePosition: number;
  mediaControl: (action: 'play' | 'pause' | 'toggle' | 'next' | 'prev' | 'volume' | 'seek', value?: number) => void;
  finance: FinanceItem[];
  photos: PhotoItem[];
  photoIndex: number;
  currentPhoto: PhotoItem;
  photoProgress: number; // 0 to 100 for the 15-second timer bar
  nextPhoto: () => void;
  prevPhoto: () => void;
  goToPhotoIndex: (index: number) => void;
  events: CalendarEvent[];
  tasks: TodoTask[];
  toggleTask: (id: string) => void;
  systemHealth: SystemHealth;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  settingsLayout: SettingsLayout;
  setSettingsLayout: (layout: SettingsLayout) => void;
  toggleSettingsLayout: () => void;
  isKioskBarVisible: boolean;
  toggleKioskBar: () => void;
  isKioskMode: boolean;
  setIsKioskMode: (kiosk: boolean) => void;
  toggleKioskMode: () => void;
  showMorningFinanceTicker: boolean;
  setShowMorningFinanceTicker: (show: boolean) => void;
  toggleMorningFinanceTicker: () => void;
  lowPowerMode: boolean;
  setLowPowerMode: (val: boolean) => void;
  toggleLowPowerMode: () => void;
  f1ActiveWidgets: F1WidgetId[];
  setF1ActiveWidgets: (widgets: F1WidgetId[]) => void;
  toggleF1Widget: (id: F1WidgetId) => void;
  moveF1Widget: (id: F1WidgetId, direction: 'up' | 'down') => void;
  reorderF1Widgets: (fromIndex: number, toIndex: number) => void;
  f1WidgetSizes: Record<F1WidgetId, F1WidgetSize>;
  setF1WidgetSize: (id: F1WidgetId, size: F1WidgetSize) => void;
  setAllF1WidgetSizes: (size: F1WidgetSize) => void;
  morningActiveWidgets: MorningWidgetId[];
  setMorningActiveWidgets: (widgets: MorningWidgetId[]) => void;
  toggleMorningWidget: (id: MorningWidgetId) => void;
  moveMorningWidget: (id: MorningWidgetId, direction: 'up' | 'down') => void;
  reorderMorningWidgets: (fromIndex: number, toIndex: number) => void;
  connectedRemotesCount: number;
  isPairingModalOpen: boolean;
  setIsPairingModalOpen: (open: boolean) => void;
  news: NewsItem[];
  newsCategory: NewsCategory;
  setNewsCategory: (cat: NewsCategory) => void;
  isNewsOpen: boolean;
  setIsNewsOpen: (open: boolean) => void;
  refreshNews: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [uiStyle, setUiStyleState] = useState<UIStyle>(() => {
    try {
      const saved = localStorage.getItem('dashboard_ui_style') as UIStyle;
      if (UI_STYLE_ORDER.includes(saved)) return saved;
    } catch (e) {}
    return 'modern';
  });

  const setUiStyle = (s: UIStyle) => {
    setUiStyleState(s);
    try {
      localStorage.setItem('dashboard_ui_style', s);
    } catch (e) {}
  };

  const toggleUiStyle = () => {
    const nextIdx = (UI_STYLE_ORDER.indexOf(uiStyle) + 1) % UI_STYLE_ORDER.length;
    setUiStyle(UI_STYLE_ORDER[nextIdx]);
  };

  const [colorMode, setColorModeState] = useState<ColorMode>(() => {
    try {
      const saved = localStorage.getItem('dashboard_color_mode') as ColorMode;
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
  });

  const setColorMode = (m: ColorMode) => {
    setColorModeState(m);
    try {
      localStorage.setItem('dashboard_color_mode', m);
    } catch (e) {}
  };

  const toggleColorMode = () => {
    setColorMode(colorMode === 'dark' ? 'light' : 'dark');
  };

  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem('dashboard_theme') as ThemeId;
      if (saved && THEMES[saved]) return saved;
    } catch (e) {}
    return 'obsidian';
  });

  const setTheme = (t: ThemeId) => {
    setThemeState(t);
    try {
      localStorage.setItem('dashboard_theme', t);
    } catch (e) {}
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-style', uiStyle);
    document.documentElement.setAttribute('data-color-mode', colorMode);

    const isLight = colorMode === 'light';
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';

    const currentThemeDef = THEMES[theme] || THEMES.obsidian;
    const activeColors = isLight ? currentThemeDef.lightColors : currentThemeDef.colors;

    document.documentElement.style.setProperty('--theme-accent', activeColors.accent);
    document.documentElement.style.setProperty('--color-accent', activeColors.accent);
    const contrastColor = isLight
      ? '#ffffff'
      : (theme === 'amber' || theme === 'nordic' || theme === 'emerald' || theme === 'monochrome')
        ? '#000000'
        : '#ffffff';
    document.documentElement.style.setProperty('--color-accent-contrast', contrastColor);
    document.documentElement.style.setProperty('--theme-border', activeColors.border);
    document.documentElement.style.setProperty('--theme-bg', activeColors.bg);
    document.documentElement.style.setProperty('--color-bg-base', activeColors.bg);
    document.documentElement.style.setProperty('--color-panel-bg', activeColors.card);

    document.body.style.backgroundColor = activeColors.bg;
  }, [theme, uiStyle, colorMode]);

  const [now, setNow] = useState<Date>(new Date());
  const [manualOverrideMode, setManualOverrideMode] = useState<DashboardMode | null>(null);
  const [isRaceWeekendSimulated, setIsRaceWeekendSimulated] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [settingsLayout, setSettingsLayoutState] = useState<SettingsLayout>(() => {
    try {
      const saved = localStorage.getItem('dashboard_settings_layout') as SettingsLayout;
      if (saved === 'drawer' || saved === 'modal') return saved;
    } catch (e) {}
    return 'drawer'; // Default to right-side drawer
  });

  const setSettingsLayout = (l: SettingsLayout) => {
    setSettingsLayoutState(l);
    try {
      localStorage.setItem('dashboard_settings_layout', l);
    } catch (e) {}
  };

  const toggleSettingsLayout = () => {
    setSettingsLayout(settingsLayout === 'drawer' ? 'modal' : 'drawer');
  };

  const [isKioskBarVisible, setIsKioskBarVisible] = useState<boolean>(true);
  const [isKioskMode, setIsKioskModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dashboard_kiosk_mode') === 'true';
    } catch (e) {
      return false;
    }
  });

  const setIsKioskMode = (kiosk: boolean) => {
    setIsKioskModeState(kiosk);
    try {
      localStorage.setItem('dashboard_kiosk_mode', String(kiosk));
    } catch (e) {}
    if (kiosk) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const toggleKioskMode = () => {
    setIsKioskModeState(prev => {
      const next = !prev;
      try {
        localStorage.setItem('dashboard_kiosk_mode', String(next));
      } catch (e) {}
      if (next) {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
      return next;
    });
  };

  // Sync fullscreen change from browser (e.g. user presses Esc in native fullscreen)
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsKioskModeState(prev => {
          if (prev) {
            try {
              localStorage.setItem('dashboard_kiosk_mode', 'false');
            } catch (e) {}
            return false;
          }
          return prev;
        });
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);
  const [showMorningFinanceTicker, setShowMorningFinanceTickerState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('dashboard_show_morning_ticker');
      if (saved !== null) return saved === 'true';
    } catch (e) {}
    return false;
  });

  const setShowMorningFinanceTicker = (show: boolean) => {
    setShowMorningFinanceTickerState(show);
    try {
      localStorage.setItem('dashboard_show_morning_ticker', String(show));
    } catch (e) {}
  };

  const toggleMorningFinanceTicker = () => {
    setShowMorningFinanceTicker(!showMorningFinanceTicker);
  };

  // Low-power / hardware-lite mode (auto-detected on constrained SBCs/kiosks or toggled manually)
  const [lowPowerMode, setLowPowerModeState] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qp = params.get('lowpower') ?? params.get('lite');
      if (qp === '1' || qp === 'true') return true;
      if (qp === '0' || qp === 'false') return false;

      const saved = localStorage.getItem('dashboard_low_power_mode');
      if (saved === 'true') return true;
      if (saved === 'false') return false;

      const nav = navigator as Navigator & { deviceMemory?: number };
      const ua = navigator.userAgent || '';
      const lowMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
      const lowCpu = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2;
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      // Android WebView omits navigator.deviceMemory on non-HTTPS LAN origins; detect WebView & high-DPI STB viewports
      const isAndroidWebView =
        /\bwv\b/i.test(ua) || (/Android/i.test(ua) && /Version\/\d/i.test(ua));
      const isConstrainedAndroid =
        /Android/i.test(ua) && window.devicePixelRatio >= 1.5 && window.innerHeight <= 640;
      return Boolean(lowMem || lowCpu || reducedMotion || isAndroidWebView || isConstrainedAndroid);
    } catch (e) {}
    return false;
  });

  const setLowPowerMode = (val: boolean) => {
    setLowPowerModeState(val);
    try {
      localStorage.setItem('dashboard_low_power_mode', String(val));
    } catch (e) {}
  };

  const toggleLowPowerMode = () => {
    setLowPowerMode(!lowPowerMode);
  };

  const [isPairingModalOpen, setIsPairingModalOpen] = useState<boolean>(false);
  const [connectedRemotesCount, setConnectedRemotesCount] = useState<number>(0);

  // F1 Custom Widgets state
  const [f1ActiveWidgets, setF1ActiveWidgetsState] = useState<F1WidgetId[]>(() => {
    try {
      const saved = localStorage.getItem('dashboard_f1_active_widgets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          let list = [...parsed] as F1WidgetId[];
          // Migration: if user previously saved without schedule/standings (when they were static columns),
          // ensure schedule & standings are added so they don't disappear.
          if (!list.includes('schedule') && !list.includes('standings')) {
            const countdownIdx = list.indexOf('countdown');
            if (countdownIdx !== -1) {
              list.splice(countdownIdx + 1, 0, 'schedule', 'standings');
            } else {
              list = ['countdown', 'schedule', 'standings', ...list];
            }
          }
          return list;
        }
      }
    } catch (e) {}
    return DEFAULT_F1_WIDGETS;
  });

  const setF1ActiveWidgets = (widgets: F1WidgetId[]) => {
    setF1ActiveWidgetsState(widgets);
    try {
      localStorage.setItem('dashboard_f1_active_widgets', JSON.stringify(widgets));
    } catch (e) {}
  };

  const toggleF1Widget = (id: F1WidgetId) => {
    const next = f1ActiveWidgets.includes(id)
      ? f1ActiveWidgets.filter(w => w !== id)
      : [...f1ActiveWidgets, id];
    setF1ActiveWidgets(next);
  };

  const moveF1Widget = (id: F1WidgetId, direction: 'up' | 'down') => {
    const idx = f1ActiveWidgets.indexOf(id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= f1ActiveWidgets.length) return;
    const next = [...f1ActiveWidgets];
    const [removed] = next.splice(idx, 1);
    next.splice(targetIdx, 0, removed);
    setF1ActiveWidgets(next);
  };

  const reorderF1Widgets = (fromIndex: number, toIndex: number) => {
    if (fromIndex < 0 || fromIndex >= f1ActiveWidgets.length) return;
    if (toIndex < 0 || toIndex >= f1ActiveWidgets.length) return;
    if (fromIndex === toIndex) return;
    const next = [...f1ActiveWidgets];
    const [removed] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, removed);
    setF1ActiveWidgets(next);
  };

  const [f1WidgetSizes, setF1WidgetSizesState] = useState<Record<F1WidgetId, F1WidgetSize>>(() => {
    try {
      const saved = localStorage.getItem('dashboard_f1_widget_sizes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed === 'object' && parsed !== null) {
          return { ...DEFAULT_F1_WIDGET_SIZES, ...parsed };
        }
      }
    } catch (e) {}
    return DEFAULT_F1_WIDGET_SIZES;
  });

  const setF1WidgetSize = (id: F1WidgetId, size: F1WidgetSize) => {
    setF1WidgetSizesState(prev => {
      const next = { ...prev, [id]: size };
      try {
        localStorage.setItem('dashboard_f1_widget_sizes', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const setAllF1WidgetSizes = (size: F1WidgetSize) => {
    const next: Record<F1WidgetId, F1WidgetSize> = {
      countdown: size === 'large' ? 'normal' : size,
      podium: size === 'large' ? 'normal' : size,
      titleBattle: size === 'large' ? 'normal' : size,
      qualifying: size === 'large' ? 'normal' : size,
      pitstop: size === 'large' ? 'normal' : size,
      upcomingRaces: size === 'large' ? 'normal' : size,
      circuitTelemetry: size === 'large' ? 'normal' : size,
      news: size,
      schedule: size,
      standings: size,
    };
    setF1WidgetSizesState(next);
    try {
      localStorage.setItem('dashboard_f1_widget_sizes', JSON.stringify(next));
    } catch (e) {}
  };

  // Morning Custom Widgets state
  const DEFAULT_MORNING_ACTIVE_WIDGETS: MorningWidgetId[] = [
    'clock',
    'weather',
    'timeProgress',
    'calendar',
    'tasks',
    'traffic',
    'markets',
    'news',
    'aqi',
  ];

  const [morningActiveWidgets, setMorningActiveWidgetsState] = useState<MorningWidgetId[]>(() => {
    try {
      const saved = localStorage.getItem('dashboard_morning_active_widgets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge newly available widgets if missing so user sees them immediately
          const allKnown: MorningWidgetId[] = [
            'clock',
            'weather',
            'timeProgress',
            'calendar',
            'tasks',
            'traffic',
            'markets',
            'news',
            'aqi',
          ];
          const missing = allKnown.filter((id) => !parsed.includes(id));
          if (missing.length > 0) {
            return [...parsed, ...missing];
          }
          return parsed;
        }
      }
    } catch (e) {}
    return DEFAULT_MORNING_ACTIVE_WIDGETS;
  });

  const setMorningActiveWidgets = (widgets: MorningWidgetId[]) => {
    setMorningActiveWidgetsState(widgets);
    try {
      localStorage.setItem('dashboard_morning_active_widgets', JSON.stringify(widgets));
    } catch (e) {}
  };

  const toggleMorningWidget = (id: MorningWidgetId) => {
    const next = morningActiveWidgets.includes(id)
      ? morningActiveWidgets.filter(w => w !== id)
      : [...morningActiveWidgets, id];
    setMorningActiveWidgets(next);
  };

  const moveMorningWidget = (id: MorningWidgetId, direction: 'up' | 'down') => {
    const idx = morningActiveWidgets.indexOf(id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= morningActiveWidgets.length) return;
    const next = [...morningActiveWidgets];
    const [removed] = next.splice(idx, 1);
    next.splice(targetIdx, 0, removed);
    setMorningActiveWidgets(next);
  };

  const reorderMorningWidgets = (fromIndex: number, toIndex: number) => {
    if (fromIndex < 0 || fromIndex >= morningActiveWidgets.length) return;
    if (toIndex < 0 || toIndex >= morningActiveWidgets.length) return;
    if (fromIndex === toIndex) return;
    const next = [...morningActiveWidgets];
    const [removed] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, removed);
    setMorningActiveWidgets(next);
  };

  // Synchronize layout restoration into React state
  useEffect(() => {
    const handleLayoutRestored = (e: Event) => {
      const customEvent = e as CustomEvent<GridLayoutBackup>;
      const backup = customEvent.detail;
      if (!backup) return;

      if (backup.morning?.activeWidgets && Array.isArray(backup.morning.activeWidgets)) {
        setMorningActiveWidgetsState(backup.morning.activeWidgets);
      }
      if (backup.f1?.activeWidgets && Array.isArray(backup.f1.activeWidgets)) {
        setF1ActiveWidgetsState(backup.f1.activeWidgets);
      }
      if (backup.f1?.widgetSizes) {
        setF1WidgetSizesState(prev => ({ ...prev, ...backup.f1!.widgetSizes }));
      }
    };

    window.addEventListener('dashboard_layout_restored', handleLayoutRestored);
    return () => window.removeEventListener('dashboard_layout_restored', handleLayoutRestored);
  }, []);

  // Data states
  const initialData = getFallbackWeatherAndAQI();
  const [weather, setWeather] = useState<WeatherData>(initialData.weather);
  const [aqi, setAqi] = useState<AQIData>(initialData.aqi);
  const [rawF1, setRawF1] = useState<F1Data>(() => getFallbackF1Data());
  const setF1 = (data: F1Data) => setRawF1(data);

  // Live real-time derived F1 countdown (ticks every second via `now`)
  const f1 = useMemo<F1Data>(() => {
    if (!rawF1) return rawF1;
    const targetDateStr = rawF1.nextSession?.targetDate;
    let diffMs = 0;
    if (targetDateStr) {
      diffMs = Math.max(0, new Date(targetDateStr).getTime() - now.getTime());
    } else {
      diffMs = Math.max(0, rawF1.nextSession?.diffMs || 0);
    }

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diffMs % (1000 * 60)) / 1000);

    const countdownFormatted = diffMs <= 0
      ? '00h 00m 00s'
      : `${days > 0 ? `${days}d ` : ''}${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;

    return {
      ...rawF1,
      nextSession: {
        ...rawF1.nextSession,
        diffMs,
        countdownFormatted,
        days,
        hours,
        mins,
        secs,
      },
    };
  }, [rawF1, now]);
  const [media, setMedia] = useState<MediaPlayerData>(() => haService.parseActiveMediaPlayer());
  // livePosition ticks forward locally every second between HA WebSocket pushes
  const [livePosition, setLivePosition] = useState<number>(0);
  const [finance, setFinance] = useState<FinanceItem[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>(() => haService.parseSystemHealth());

  // News headlines state
  const [news, setNews] = useState<NewsItem[]>(() => getFallbackNews());
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('All');
  const [isNewsOpen, setIsNewsOpen] = useState<boolean>(false);

  const refreshNews = async () => {
    const data = await fetchNews();
    setNews(data);
  };

  // Photo carousel state (15-second rotation)
  const [photoList, setPhotoList] = useState<PhotoItem[]>(() => photoService.getPhotos());
  const [photoIndex, setPhotoIndex] = useState<number>(0);
  const [currentPhoto, setCurrentPhoto] = useState<PhotoItem>(() => photoService.getCurrentPhoto());
  const [photoProgress, setPhotoProgress] = useState<number>(0);

  // Inactivity tracking for 5-minute ambient timeout (throttled to avoid per-pixel mousemove re-renders)
  const [lastUserInteraction, setLastUserInteraction] = useState<number>(Date.now());
  const lastActivityRef = useRef<number>(Date.now());

  // Record user interactions for ambient timeout
  useEffect(() => {
    const handleActivity = () => {
      const nowMs = Date.now();
      if (nowMs - lastActivityRef.current > 5000) {
        lastActivityRef.current = nowMs;
        setLastUserInteraction(nowMs);
      }
    };
    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });
    window.addEventListener('touchstart', handleActivity, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
    };
  }, []);

  // Keyboard shortcut: 'm' toggles mode selector / kiosk bar, 's' toggles settings
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'm' || e.key === 'M') {
        setIsKioskBarVisible(prev => !prev);
      } else if (e.key === 's' || e.key === 'S') {
        setIsSettingsOpen(prev => !prev);
      } else if (e.key === 'n' || e.key === 'N') {
        setManualOverrideMode(prev => prev === 'news' ? null : 'news');
      } else if (e.key === 't' || e.key === 'T') {
        toggleUiStyle();
      } else if (e.key === 'd' || e.key === 'D') {
        toggleColorMode();
      } else if (e.key === 'i' || e.key === 'I') {
        toggleMorningFinanceTicker();
      } else if (e.key === 'k' || e.key === 'K') {
        toggleKioskMode();
      } else if (e.key === 'Escape') {
        setIsKioskModeState(prev => {
          if (prev) {
            try {
              localStorage.setItem('dashboard_kiosk_mode', 'false');
            } catch (e) {}
            if (document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(() => {});
            }
            return false;
          }
          return prev;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // 1-second clock tick (paused while document/display is hidden)
  useEffect(() => {
    const tick = () => {
      if (!document.hidden) {
        setNow(new Date());
      }
    };
    const clockTimer = setInterval(tick, 1000);
    const onVisChange = () => {
      if (!document.hidden) setNow(new Date());
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      clearInterval(clockTimer);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, []);

  // Local timestamp when media state was received/updated for accurate local interpolation
  const [lastSync, setLastSync] = useState<{ position: number; localTime: number; state: string }>({
    position: media.position,
    localTime: Date.now(),
    state: media.state,
  });

  // Subscribe to Home Assistant service
  useEffect(() => {
    haService.connect();
    const unsub = haService.subscribe((_entities, _status) => {
      const parsed = haService.parseActiveMediaPlayer();
      setMedia(parsed);
      setLastSync({
        position: parsed.state === 'playing' ? parsed.position : 0,
        localTime: Date.now(),
        state: parsed.state,
      });
      setLivePosition(parsed.state === 'playing' ? parsed.position : 0);
      setSystemHealth(haService.parseSystemHealth());
    });
    return () => {
      unsub();
      haService.disconnect();
    };
  }, []);

  // Advance livePosition locally every 500ms when playing (avoids waiting for HA push)
  useEffect(() => {
    if (media.state !== 'playing' || lastSync.state !== 'playing') {
      setLivePosition(0);
      return;
    }
    const updateTick = () => {
      const elapsed = (Date.now() - lastSync.localTime) / 1000;
      const nextPos = Math.min(lastSync.position + Math.max(0, elapsed), media.duration || 999999);
      setLivePosition(nextPos);
    };
    updateTick();
    const id = setInterval(updateTick, 500);
    return () => clearInterval(id);
  }, [lastSync, media.duration, media.state]);

  // Media player control — supports both live Home Assistant & simulated mock mode
  const mediaControl = (
    action: 'play' | 'pause' | 'toggle' | 'next' | 'prev' | 'volume' | 'seek',
    value?: number
  ) => {
    // If in mock mode, route directly to mock media controller
    if (haService.getStatus() === 'mock') {
      haService.controlMockMedia(action, value);
      const updated = haService.parseActiveMediaPlayer();
      setMedia(updated);
      setLastSync({
        position: updated.position,
        localTime: Date.now(),
        state: updated.state,
      });
      setLivePosition(updated.position);
      return;
    }

    const entityId = media.entityId;
    if (!entityId) {
      console.warn('[HA] No media player entityId available to control');
      return;
    }

    const target = { entity_id: entityId };

    if (action === 'toggle') {
      const nextState = media.state === 'playing' ? 'paused' : 'playing';
      setMedia(m => ({ ...m, state: nextState }));
      setLastSync(s => ({ ...s, state: nextState, localTime: Date.now() }));
      haService.callService('media_player', 'media_play_pause', {}, target);
    } else if (action === 'play') {
      setMedia(m => ({ ...m, state: 'playing' }));
      setLastSync(s => ({ ...s, state: 'playing', localTime: Date.now() }));
      haService.callService('media_player', 'media_play', {}, target);
    } else if (action === 'pause') {
      setMedia(m => ({ ...m, state: 'paused' }));
      setLastSync(s => ({ ...s, state: 'paused', localTime: Date.now() }));
      haService.callService('media_player', 'media_pause', {}, target);
    } else if (action === 'next') {
      haService.callService('media_player', 'media_next_track', {}, target);
    } else if (action === 'prev') {
      haService.callService('media_player', 'media_previous_track', {}, target);
    } else if (action === 'volume' && value !== undefined) {
      const vol = Math.max(0, Math.min(100, Math.round(value)));
      setMedia(m => ({ ...m, volume: vol }));
      haService.callService('media_player', 'volume_set', { volume_level: vol / 100 }, target);
    } else if (action === 'seek' && value !== undefined) {
      const seekSec = Math.max(0, Math.min(media.duration || 9999, value));
      setLivePosition(seekSec);
      setLastSync({ position: seekSec, localTime: Date.now(), state: media.state });
      haService.callService('media_player', 'media_seek', { seek_position: seekSec }, target);
    }
  };

  // Periodic data refresh
  useEffect(() => {
    const loadWeather = async () => {
      const data = await fetchWeatherData();
      setWeather(data.weather);
      setAqi(data.aqi);
    };

    const loadF1 = async () => {
      const data = await getF1Data(isRaceWeekendSimulated);
      setF1(data);
    };

    const loadFinance = async () => {
      const data = await getFinanceData();
      setFinance(data);
    };

    const loadCalendarAndTasks = async () => {
      const [evts, tsks] = await Promise.all([getCalendarEvents(), getTodoTasks()]);
      setEvents(evts);
      setTasks(tsks);
    };

    const loadPhotos = async () => {
      const photos = await photoService.initPhotos();
      if (photos.length > 0) {
        setPhotoList([...photoService.getPhotos()]);
        setCurrentPhoto(photoService.getCurrentPhoto());
        setPhotoIndex(photoService.getCurrentIndex());
      }
    };

    const loadNews = async () => {
      const data = await fetchNews();
      setNews(data);
    };

    loadWeather();
    loadF1();
    loadFinance();
    loadCalendarAndTasks();
    loadPhotos();
    loadNews();

    const weatherTimer = setInterval(loadWeather, 15 * 60 * 1000);
    const f1Timer = setInterval(loadF1, 10 * 60 * 1000);
    const financeTimer = setInterval(loadFinance, 60 * 1000);
    const newsTimer = setInterval(loadNews, 15 * 60 * 1000);

    return () => {
      clearInterval(weatherTimer);
      clearInterval(f1Timer);
      clearInterval(financeTimer);
      clearInterval(newsTimer);
    };
  }, [isRaceWeekendSimulated]);

  // Compute auto calculated mode based on State Machine specifications:
  // Priority 1: Race Weekend Mode (Thursday 00:00 through Sunday 23:59 IST of an F1 race week)
  // Priority 2: Media Playing Mode (Speaker state == "playing" ONLY)
  // Priority 3: Morning Mode (Time >= 06:00 and Time < 12:00)
  // Priority 4: Ambient Mode (Default idle / afternoon / evening / late night fallback or 5min inactivity)
  const autoCalculatedMode = useMemo<DashboardMode>(() => {
    // Priority 1: Race Weekend
    if (f1.isRaceWeekend || isRaceWeekendSimulated) {
      return 'race';
    }

    // Priority 2: Media Playing Mode (ONLY when media is actively playing)
    if (media.state === 'playing') {
      return 'evening';
    }

    // Inactivity timeout: after 5 minutes of no user interaction in the afternoon (12:00 - 17:00), drop to Ambient
    const currentHours = now.getHours();
    const isFiveMinutesIdle = Date.now() - lastUserInteraction > 5 * 60 * 1000;

    // Priority 3: Morning Mode (Time >= 06:00 and Time < 12:00)
    if (currentHours >= 6 && currentHours < 12) {
      return 'morning';
    }

    // If afternoon and idle for 5+ min -> Ambient
    if (currentHours >= 12 && isFiveMinutesIdle) {
      return 'ambient';
    }

    // Priority 4: Ambient Mode (Default Idle)
    return 'ambient';
  }, [f1.isRaceWeekend, isRaceWeekendSimulated, media.state, now, lastUserInteraction]);

  // Remove the media playing page when media is not playing
  const resolvedManualMode = (manualOverrideMode === 'evening' && media.state !== 'playing')
    ? null
    : manualOverrideMode;

  const activeMode = (resolvedManualMode || autoCalculatedMode) === 'evening' && media.state !== 'playing'
    ? 'ambient'
    : (resolvedManualMode || autoCalculatedMode);

  // Photo carousel timer: 15s cycle ticking at 1Hz ONLY while in ambient mode and visible
  useEffect(() => {
    if (activeMode !== 'ambient') {
      setPhotoProgress(0);
      return;
    }

    const CYCLE_MS = 15000;
    const INTERVAL_MS = 1000;
    const step = (INTERVAL_MS / CYCLE_MS) * 100;

    const timer = setInterval(() => {
      if (document.hidden) return;
      setPhotoProgress(prev => {
        if (prev >= 100) {
          setCurrentPhoto(photoService.advance());
          setPhotoIndex(photoService.getCurrentIndex());
          return 0;
        }
        return Math.min(100, prev + step);
      });
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, [activeMode]);

  const nextPhoto = () => {
    setCurrentPhoto(photoService.advance());
    setPhotoIndex(photoService.getCurrentIndex());
    setPhotoProgress(0);
  };

  const prevPhoto = () => {
    const photos = photoService.getPhotos();
    const curIdx = photos.findIndex(p => p.id === currentPhoto.id);
    const prevIdx = (curIdx - 1 + photos.length) % photos.length;
    setCurrentPhoto(photoService.goToIndex(prevIdx));
    setPhotoIndex(photoService.getCurrentIndex());
    setPhotoProgress(0);
  };

  const goToPhotoIndex = (index: number) => {
    setCurrentPhoto(photoService.goToIndex(index));
    setPhotoIndex(photoService.getCurrentIndex());
    setPhotoProgress(0);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const toggleKioskBar = () => {
    setIsKioskBarVisible(prev => !prev);
  };

  // Remote Synchronization Hub Integration
  useEffect(() => {
    remoteSyncService.connect();
    const unsubCount = remoteSyncService.onRemotesCountChange(setConnectedRemotesCount);
    const unsubCmd = remoteSyncService.onCommand((cmd) => {
      switch (cmd.type) {
        case 'SET_MODE':
          setManualOverrideMode(cmd.mode);
          break;
        case 'SET_RACE_SIMULATION':
          setIsRaceWeekendSimulated(cmd.enabled);
          break;
        case 'MEDIA_CONTROL':
          mediaControl(cmd.action, cmd.value);
          break;
        case 'SET_THEME':
          setTheme(cmd.theme);
          break;
        case 'SET_UI_STYLE':
          setUiStyle(cmd.style);
          break;
        case 'SET_COLOR_MODE':
          setColorMode(cmd.mode);
          break;
        case 'TOGGLE_F1_WIDGET':
          toggleF1Widget(cmd.id);
          break;
        case 'TOGGLE_TASK':
          toggleTask(cmd.id);
          break;
        case 'ADD_TASK':
          if (cmd.text && cmd.text.trim()) {
            setTasks(prev => [{ id: `task-${Date.now()}`, title: cmd.text.trim(), completed: false, priority: 'medium' }, ...prev]);
          }
          break;
        case 'TOGGLE_KIOSK_BAR':
          setIsKioskBarVisible(v => !v);
          break;
        case 'TOGGLE_KIOSK_MODE':
          toggleKioskMode();
          break;
        case 'TOGGLE_SETTINGS':
          setIsSettingsOpen(v => (cmd.open !== undefined ? cmd.open : !v));
          break;
        case 'SYSTEM_COMMAND':
          if (cmd.command === 'reload') {
            window.location.reload();
          }
          break;
      }
    });

    return () => {
      unsubCount();
      unsubCmd();
    };
  }, []);

  // Broadcast state changes to the WebSocket Hub
  useEffect(() => {
    remoteSyncService.broadcastState({
      activeMode,
      autoCalculatedMode,
      manualOverrideMode,
      isRaceWeekendSimulated,
      theme,
      uiStyle,
      colorMode,
      settingsLayout,
      isKioskBarVisible,
      isSettingsOpen,
      f1ActiveWidgets,
      media: {
        title: media.title,
        artist: media.artist,
        album: media.album,
        entityId: media.entityId || '',
        state: media.state,
        volume: (media.volume || 0) / 100,
        position: livePosition,
        duration: media.duration,
        entityPicture: media.entityPicture,
      },
      weather: {
        temperature: weather.temperature,
        condition: weather.condition,
        humidity: weather.humidity,
        windSpeed: weather.windSpeed,
        highTemp: weather.highTemp,
        lowTemp: weather.lowTemp,
        rainProbability: weather.rainProbability,
      },
      tasks: tasks.map(t => ({ id: t.id, title: t.title, completed: t.completed, priority: t.priority })),
      systemHealth: {
        haConnected: systemHealth.haStatus === 'connected',
        haStatus: systemHealth.haStatus,
        networkLatencyMs: systemHealth.networkLatencyMs,
        lastHeartbeat: new Date().toISOString(),
      },
    });
  }, [
    activeMode,
    autoCalculatedMode,
    manualOverrideMode,
    isRaceWeekendSimulated,
    theme,
    uiStyle,
    colorMode,
    settingsLayout,
    isKioskBarVisible,
    isSettingsOpen,
    f1ActiveWidgets,
    media.title,
    media.artist,
    media.album,
    media.state,
    media.volume,
    media.entityPicture,
    weather.temperature,
    weather.condition,
    tasks,
    systemHealth.haStatus,
  ]);

  const contextValue = useMemo<DashboardContextType>(
    () => ({
      uiStyle,
      setUiStyle,
      toggleUiStyle,
      colorMode,
      setColorMode,
      toggleColorMode,
      theme,
      themeDef: THEMES[theme] || THEMES.obsidian,
      setTheme,
      activeMode,
      autoCalculatedMode,
      manualOverrideMode,
      setManualOverrideMode,
      isRaceWeekendSimulated,
      setIsRaceWeekendSimulated,
      now,
      weather,
      aqi,
      f1,
      media,
      livePosition,
      mediaControl,
      finance,
      photos: photoList,
      photoIndex,
      currentPhoto,
      photoProgress,
      nextPhoto,
      prevPhoto,
      goToPhotoIndex,
      events,
      tasks,
      toggleTask,
      systemHealth,
      isSettingsOpen,
      setIsSettingsOpen,
      settingsLayout,
      setSettingsLayout,
      toggleSettingsLayout,
      isKioskBarVisible,
      toggleKioskBar,
      isKioskMode,
      setIsKioskMode,
      toggleKioskMode,
      showMorningFinanceTicker,
      setShowMorningFinanceTicker,
      toggleMorningFinanceTicker,
      lowPowerMode,
      setLowPowerMode,
      toggleLowPowerMode,
      f1ActiveWidgets,
      setF1ActiveWidgets,
      toggleF1Widget,
      moveF1Widget,
      reorderF1Widgets,
      f1WidgetSizes,
      setF1WidgetSize,
      setAllF1WidgetSizes,
      morningActiveWidgets,
      setMorningActiveWidgets,
      toggleMorningWidget,
      moveMorningWidget,
      reorderMorningWidgets,
      connectedRemotesCount,
      isPairingModalOpen,
      setIsPairingModalOpen,
      news,
      newsCategory,
      setNewsCategory,
      isNewsOpen,
      setIsNewsOpen,
      refreshNews,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      uiStyle,
      colorMode,
      theme,
      activeMode,
      autoCalculatedMode,
      manualOverrideMode,
      isRaceWeekendSimulated,
      now,
      weather,
      aqi,
      f1,
      media,
      livePosition,
      finance,
      photoList,
      photoIndex,
      currentPhoto,
      photoProgress,
      events,
      tasks,
      systemHealth,
      isSettingsOpen,
      settingsLayout,
      isKioskBarVisible,
      isKioskMode,
      showMorningFinanceTicker,
      lowPowerMode,
      f1ActiveWidgets,
      f1WidgetSizes,
      morningActiveWidgets,
      connectedRemotesCount,
      isPairingModalOpen,
      news,
      newsCategory,
      isNewsOpen,
    ]
  );

  return (
    <DashboardContext.Provider value={contextValue}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
};

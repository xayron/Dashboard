import React, { useState, useEffect } from 'react';
import {
  X,
  Server,
  Cloud,
  Moon,
  Sun,
  Save,
  Check,
  Image as ImageIcon,
  RotateCcw,
  FolderOpen,
  Palette,
  PanelRight,
  AppWindow,
  Search,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Sliders,
  Monitor,
  Flag,
  GripVertical,
  Smartphone,
  Flame,
  Camera,
  Newspaper,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Download,
  Upload,
  FileDown,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useDashboard, UI_STYLES } from '../../state/DashboardContext';
import { haService, getSavedHAConfig, saveHAConfig } from '../../services/homeAssistant';
import { getSavedCoords, saveCoords, type WeatherCoords } from '../../services/weatherService';
import { photoService } from '../../services/photoService';
import { THEMES, type ThemeId } from '../../types/theme';
import { F1_AVAILABLE_WIDGETS } from '../f1/f1WidgetsMeta';
import type { DashboardMode, F1WidgetId, F1WidgetSize } from '../../types/dashboard';
import {
  downloadLayoutBackup,
  readBackupFromFile,
  saveQuickSnapshot,
  restoreQuickSnapshot,
  getQuickSnapshot,
  resetLayoutsToDefault,
} from '../../services/layoutBackupService';

type SectionId = 'themes' | 'ha' | 'weather' | 'photos' | 'display' | 'f1';

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    theme,
    setTheme,
    uiStyle,
    setUiStyle,
    colorMode,
    setColorMode,
    settingsLayout,
    setSettingsLayout,
    toggleSettingsLayout,
    f1ActiveWidgets,
    setF1ActiveWidgets,
    toggleF1Widget,
    moveF1Widget,
    f1WidgetSizes,
    setF1WidgetSize,
    setAllF1WidgetSizes,
    showMorningFinanceTicker,
    toggleMorningFinanceTicker,
    lowPowerMode,
    toggleLowPowerMode,
    activeMode,
    autoCalculatedMode,
    manualOverrideMode,
    setManualOverrideMode,
    isRaceWeekendSimulated,
    setIsRaceWeekendSimulated,
    setIsPairingModalOpen,
    connectedRemotesCount,
    prevPhoto,
    nextPhoto,
    media,
    isKioskMode,
    toggleKioskMode,
  } = useDashboard();

  const isLight = colorMode === 'light';

  // Global UI Style Design Tokens
  const isTui = uiStyle === 'tui';
  const isBrutalist = uiStyle === 'brutalist';
  const isMinimal = uiStyle === 'minimal';
  const isHud = uiStyle === 'hud';
  const isEink = uiStyle === 'eink';
  const isRetrowave = uiStyle === 'retrowave';
  const isNeumorphic = uiStyle === 'neumorphic';
  const isObsidian = uiStyle === 'obsidian';
  const isCivic = uiStyle === 'civic';

  // Font family
  const fontClass = isTui || isHud ? 'font-mono' : isEink ? 'font-serif' : 'font-sans';

  // Typography hierarchy tokens tailored to active uiStyle
  const typo = {
    modalTitle: isTui || isHud
      ? 'font-mono font-bold tracking-tight'
      : isEink
      ? 'font-serif font-bold tracking-normal italic'
      : isCivic
      ? 'font-mono font-bold tracking-tight'
      : isBrutalist
      ? 'font-sans font-black uppercase tracking-wider'
      : isRetrowave
      ? 'font-display font-black italic uppercase tracking-wider'
      : isMinimal
      ? 'font-sans font-medium tracking-tight'
      : isNeumorphic || isObsidian
      ? 'font-sans font-bold tracking-tight'
      : 'font-display font-bold tracking-tight',

    sectionTitle: isTui || isHud
      ? 'font-mono font-bold'
      : isEink
      ? 'font-serif font-bold'
      : isCivic
      ? 'font-mono font-bold'
      : isBrutalist
      ? 'font-sans font-black uppercase tracking-wide'
      : isRetrowave
      ? 'font-display font-bold italic uppercase'
      : 'font-sans font-bold',

    subtitle: isTui || isHud
      ? 'font-mono text-xs opacity-75'
      : isEink
      ? 'font-serif text-xs italic opacity-85'
      : isCivic
      ? 'font-sans text-xs opacity-80'
      : isBrutalist
      ? 'font-sans text-xs font-bold uppercase opacity-85'
      : 'font-sans text-xs opacity-75',

    label: isTui || isHud
      ? 'font-mono text-xs font-bold uppercase tracking-wider'
      : isEink
      ? 'font-serif text-xs font-bold uppercase tracking-wider'
      : isCivic
      ? 'font-sans text-xs font-bold uppercase tracking-wider'
      : isBrutalist
      ? 'font-sans text-xs font-black uppercase tracking-wider'
      : 'font-sans text-xs font-bold uppercase tracking-wider',

    cardTitle: isTui || isHud
      ? 'font-mono text-xs font-bold'
      : isEink
      ? 'font-serif text-xs font-bold'
      : isCivic
      ? 'font-mono text-xs font-bold'
      : isBrutalist
      ? 'font-sans text-xs font-black uppercase'
      : 'font-sans text-xs font-bold',

    cardDesc: isTui || isHud
      ? 'font-mono text-[10px]'
      : isEink
      ? 'font-serif text-[10px]'
      : 'font-sans text-[10px]',

    meta: isTui || isHud
      ? 'font-mono text-[9px] uppercase'
      : isEink
      ? 'font-serif text-[9px] italic'
      : isCivic
      ? 'font-mono text-[9px] font-bold'
      : isBrutalist
      ? 'font-sans text-[9px] font-black uppercase tracking-wider'
      : 'font-mono text-[9px]',
  };

  // Corner radius tokens
  const isSharp = isTui || isBrutalist || isHud || isEink;
  const radiusLg = isSharp ? 'rounded-none' : isCivic ? 'rounded-xl' : 'rounded-2xl';
  const radiusMd = isSharp ? 'rounded-none' : isCivic ? 'rounded-lg' : 'rounded-xl';
  const radiusSm = isSharp ? 'rounded-none' : isCivic ? 'rounded' : 'rounded-lg';
  const radiusPill = isSharp ? 'rounded-none' : 'rounded-full';

  const [haConfig, setHaConfig] = useState(getSavedHAConfig());
  const [coords, setCoords] = useState<WeatherCoords>(getSavedCoords());
  const [isSaved, setIsSaved] = useState(false);
  const [photoSource, setPhotoSource] = useState(photoService.getSource());
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');

  // Grid Layout Backup & Restore states
  const layoutFileInputRef = React.useRef<HTMLInputElement>(null);
  const [layoutBackupFeedback, setLayoutBackupFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [snapshotTimestamp, setSnapshotTimestamp] = useState<string | null>(() => {
    const snap = getQuickSnapshot();
    return snap ? snap.timestamp : null;
  });

  const showLayoutFeedback = (type: 'success' | 'error', message: string) => {
    setLayoutBackupFeedback({ type, message });
    setTimeout(() => setLayoutBackupFeedback(null), 4500);
  };

  const handleSettingsFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await readBackupFromFile(file);
    if (res.success) {
      showLayoutFeedback('success', `Restored ${res.restored?.join(' & ') || 'layout'} successfully!`);
    } else {
      showLayoutFeedback('error', res.error || 'Failed to restore layout from file.');
    }
    if (layoutFileInputRef.current) layoutFileInputRef.current.value = '';
  };

  const handleSettingsSnapshotSave = () => {
    const res = saveQuickSnapshot();
    if (res.success) {
      setSnapshotTimestamp(res.timestamp);
      showLayoutFeedback('success', 'Layout snapshot saved to browser storage.');
    } else {
      showLayoutFeedback('error', 'Failed to save snapshot.');
    }
  };

  const handleSettingsSnapshotRestore = () => {
    const res = restoreQuickSnapshot();
    if (res.success) {
      showLayoutFeedback('success', `Restored ${res.restored?.join(' & ') || 'snapshot'} successfully!`);
    } else {
      showLayoutFeedback('error', res.error || 'No saved snapshot found.');
    }
  };

  const handleSettingsResetDefaults = () => {
    const res = resetLayoutsToDefault('all');
    if (res.success) {
      showLayoutFeedback('success', 'Reset Morning & F1 grid layouts to factory defaults.');
    }
  };

  // Search & Expansion States
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<SectionId, boolean>>({
    themes: true,
    ha: false,
    weather: false,
    photos: false,
    display: false,
    f1: false,
  });

  // Close on Escape key press
  useEffect(() => {
    if (!isSettingsOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, setIsSettingsOpen]);

  if (!isSettingsOpen) return null;

  const isDrawer = settingsLayout === 'drawer';

  const handleSaveHA = () => {
    haService.updateConfig(haConfig);
    saveHAConfig(haConfig);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleSaveWeather = () => {
    saveCoords(coords);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
    window.location.reload();
  };

  const handleAddPhoto = () => {
    if (!customPhotoUrl.trim()) return;
    const current = [...photoService.getPhotos()];
    current.unshift({
      id: `custom-${Date.now()}`,
      url: customPhotoUrl.trim(),
      title: 'Custom Photo',
      location: 'Personal Gallery',
      aspectRatio: 1.6,
      orientation: 'landscape',
      credit: 'User Added',
    });
    photoService.saveCustomPhotos(current);
    setCustomPhotoUrl('');
    setPhotoSource('custom');
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleResetPhotos = () => {
    photoService.resetToShowcase();
    setPhotoSource('showcase');
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const CITY_PRESETS = [
    { city: 'New Delhi', latitude: 28.6139, longitude: 77.2090 },
    { city: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
    { city: 'Bengaluru', latitude: 12.9716, longitude: 77.5946 },
    { city: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
    { city: 'Hyderabad', latitude: 17.3850, longitude: 78.4867 },
    { city: 'London', latitude: 51.5074, longitude: -0.1278 },
  ];

  const toggleSection = (id: SectionId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleExpandAll = () => {
    const allExpanded = Object.values(expandedSections).every(Boolean);
    const nextState = !allExpanded;
    setExpandedSections({
      themes: nextState,
      ha: nextState,
      weather: nextState,
      photos: nextState,
      display: nextState,
      f1: nextState,
    });
  };

  // Section metadata, live badges, and search keywords
  const activeStyleName = UI_STYLES.find((s) => s.id === uiStyle)?.name || uiStyle || 'Modern';
  const activeThemeName = (theme && THEMES[theme]?.name) || theme || 'Obsidian';
  const safeColorMode = (colorMode || 'dark').toUpperCase();
  const safePhotoSource = (photoSource || 'showcase').toUpperCase();
  const safeCoordsBadge =
    coords?.city ||
    (typeof coords?.latitude === 'number' && typeof coords?.longitude === 'number'
      ? `${coords.latitude.toFixed(2)}°, ${coords.longitude.toFixed(2)}°`
      : 'Default Location');

  const sectionsConfig: Array<{
    id: SectionId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    badge: string;
    keywords: string;
  }> = [
    {
      id: 'themes',
      title: 'Visual Design Styles & Themes',
      subtitle: 'Interface paradigm, light/dark mode, and signature color palettes',
      icon: <Palette size={18} className={isLight ? 'text-purple-600' : 'text-purple-400'} />,
      badge: `${activeStyleName} • ${safeColorMode} • ${activeThemeName}`,
      keywords: 'theme visual style layout dark light mode palette color accent neon cyberpunk terminal tui brutalist minimal hud eink retrowave neumorphic obsidian civic',
    },
    {
      id: 'ha',
      title: 'Home Assistant Integration',
      subtitle: 'IoT server URL, access tokens, media players, and live mock mode',
      icon: <Server size={18} className={isLight ? 'text-emerald-600' : 'text-emerald-400'} />,
      badge: haConfig?.useMock ? 'Mock Mode' : (haConfig?.haUrl ? 'Connected' : 'Unconfigured'),
      keywords: 'home assistant ha iot smart home token url entity media player speakers light mock automation websocket',
    },
    {
      id: 'weather',
      title: 'Weather & Geographic Location',
      subtitle: 'Preset cities, custom coordinates, and live ambient forecasting',
      icon: <Cloud size={18} className={isLight ? 'text-blue-600' : 'text-blue-400'} />,
      badge: safeCoordsBadge,
      keywords: 'weather aqi city location latitude longitude coordinates forecast temperature rain open-meteo delhi mumbai london',
    },
    {
      id: 'photos',
      title: 'Photos & Wallpaper Gallery',
      subtitle: 'Local folder storage, custom URLs, and ratio-preserving showcase',
      icon: <ImageIcon size={18} className={isLight ? 'text-pink-600' : 'text-pink-400'} />,
      badge: `${photoService?.getPhotos()?.length || 0} Photos • ${safePhotoSource}`,
      keywords: 'photos wallpaper pictures aspect ratio gallery custom url images local storage showcase media background',
    },
    {
      id: 'f1',
      title: 'Formula 1 & Race Weekend Widgets',
      subtitle: 'Select active telemetry modules & customize widget sizes (Compact, Normal, Expanded)',
      icon: <Flag size={18} className={isLight ? 'text-red-600' : 'text-red-400'} />,
      badge: `${f1ActiveWidgets.length} Active • Manual Sizing`,
      keywords: 'f1 formula 1 race weekend countdown podium title battle championship qualifying shootout pitstop pit stop dhl telemetry circuit grand prix standings size compact normal small medium',
    },
    {
      id: 'display',
      title: 'Display & Hardware Kiosk',
      subtitle: 'Presentation layout, optional morning scrolling ticker, and kiosk flags',
      icon: <Monitor size={18} className={isLight ? 'text-amber-600' : 'text-amber-400'} />,
      badge: `${isDrawer ? 'Right Drawer' : 'Modal'} • Ticker: ${showMorningFinanceTicker ? 'On' : 'Off'}`,
      keywords: 'display layout sleep screen drawer modal kiosk chromium flags presentation resolution hardware ticker stocks finance index points scrolling morning markets',
    },
  ];

  // Direct filtering across all sections without tabs
  const q = searchQuery.toLowerCase().trim();
  const filteredSections = sectionsConfig.filter((sec) => {
    if (q) {
      const fullHaystack = `${sec.title} ${sec.subtitle} ${sec.badge} ${sec.keywords}`.toLowerCase();
      return fullHaystack.includes(q);
    }
    return true;
  });

  const allAreExpanded = Object.values(expandedSections).every(Boolean);

  // Style-Specific Dynamic CSS Resolvers
  const getDrawerClasses = () => {
    if (isTui) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l-2 rounded-none animate-drawer-in ${
        isLight
          ? 'border-[var(--color-accent,#059669)] bg-white text-slate-900 shadow-[-8px_0px_25px_rgba(5,150,105,0.15)]'
          : 'border-[var(--color-accent,#10b981)] bg-black text-[var(--color-accent,#10b981)] shadow-[0_0_35px_var(--color-glow,rgba(16,185,129,0.25))]'
      }`;
    }
    if (isBrutalist) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l-4 rounded-none animate-drawer-in ${
        isLight
          ? 'bg-white text-black border-black shadow-[-8px_0px_0px_#000]'
          : 'bg-black text-white border-white shadow-[-8px_0px_0px_#fff]'
      }`;
    }
    if (isHud) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l-2 rounded-none animate-drawer-in ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)] bg-[#f8fafc] text-slate-900 shadow-[-8px_0px_25px_rgba(6,182,212,0.15)]'
          : 'border-[var(--color-accent,#06b6d4)]/60 bg-[#040814]/98 text-[#e0f2fe] shadow-[0_0_30px_var(--color-glow,rgba(6,182,212,0.25))]'
      }`;
    }
    if (isEink) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l-2 rounded-none animate-drawer-in ${
        isLight
          ? 'border-stone-800 bg-[#ede8df] text-stone-900 shadow-[-4px_0px_0px_#1c1917]'
          : 'border-stone-600 bg-[#292524] text-stone-100 shadow-[-4px_0px_0px_#0c0a09]'
      }`;
    }
    if (isRetrowave) {
      return 'h-full w-full max-w-xl md:max-w-2xl border-l-2 border-pink-500/60 bg-[#150424]/98 text-pink-50 rounded-l-3xl shadow-[-10px_0_35px_rgba(236,72,153,0.35)] animate-drawer-in';
    }
    if (isNeumorphic) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l rounded-l-3xl animate-drawer-in ${
        isLight
          ? 'bg-[#e2e8f0] text-slate-800 border-slate-300 shadow-[-12px_0px_24px_#cbd5e1]'
          : 'bg-[#1a1d24] text-slate-100 border-slate-800 shadow-[-12px_0px_24px_#101217]'
      }`;
    }
    if (isObsidian) {
      return 'h-full w-full max-w-xl md:max-w-2xl border-l border-white/15 bg-[#0a0a0f]/98 text-slate-100 rounded-none shadow-2xl animate-drawer-in';
    }
    if (isCivic) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l-2 rounded-none animate-drawer-in ${
        isLight
          ? 'bg-[#f8fafc] text-slate-900 border-slate-300 shadow-xl'
          : 'bg-[#0f172a] text-white border-slate-700 shadow-2xl'
      }`;
    }
    if (isMinimal) {
      return `h-full w-full max-w-xl md:max-w-2xl border-l border-y-0 border-r-0 rounded-none animate-drawer-in ${
        isLight
          ? 'bg-white text-slate-900 border-slate-200/80 shadow-xl'
          : 'bg-[#09090b] text-white border-white/10 shadow-2xl'
      }`;
    }
    // Modern Glass
    return `h-full w-full max-w-xl md:max-w-2xl border-l border-y-0 border-r-0 rounded-l-3xl animate-drawer-in ${
      isLight
        ? 'bg-white/95 text-slate-900 border-slate-200 shadow-2xl'
        : 'bg-slate-950/95 text-white border-white/15 shadow-2xl'
    }`;
  };

  const getModalClasses = () => {
    if (isTui) {
      return `w-full max-w-2xl border-2 rounded-none overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'border-[var(--color-accent,#059669)] bg-white text-slate-900 shadow-[8px_8px_0px_rgba(5,150,105,0.2)]'
          : 'border-[var(--color-accent,#10b981)] bg-black text-[var(--color-accent,#10b981)] shadow-[0_0_35px_var(--color-glow,rgba(16,185,129,0.3))]'
      }`;
    }
    if (isBrutalist) {
      return `w-full max-w-2xl border-4 rounded-none overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'bg-white text-black border-black shadow-[8px_8px_0px_#000]'
          : 'bg-black text-white border-white shadow-[8px_8px_0px_#fff]'
      }`;
    }
    if (isHud) {
      return `w-full max-w-2xl border-2 rounded-none overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)] bg-[#f8fafc] text-slate-900 shadow-[0_4px_30px_rgba(6,182,212,0.2)]'
          : 'border-[var(--color-accent,#06b6d4)]/60 bg-[#040814]/98 text-[#e0f2fe] shadow-[0_0_35px_var(--color-glow,rgba(6,182,212,0.3))]'
      }`;
    }
    if (isEink) {
      return `w-full max-w-2xl border-2 rounded-none overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'border-stone-800 bg-[#ede8df] text-stone-900 shadow-[4px_4px_0px_#1c1917]'
          : 'border-stone-600 bg-[#292524] text-stone-100 shadow-[4px_4px_0px_#0c0a09]'
      }`;
    }
    if (isRetrowave) {
      return 'w-full max-w-2xl border-2 border-pink-500/60 bg-[#150424]/98 text-pink-50 rounded-3xl shadow-[0_0_40px_rgba(236,72,153,0.4)] overflow-hidden max-h-[90vh] animate-modal-in';
    }
    if (isNeumorphic) {
      return `w-full max-w-2xl rounded-3xl overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'neumorphic-card text-slate-800'
          : 'neumorphic-card text-slate-100'
      }`;
    }
    if (isObsidian) {
      return 'w-full max-w-2xl border border-white/15 bg-[#0a0a0f]/98 text-slate-100 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] animate-modal-in';
    }
    if (isCivic) {
      return `w-full max-w-2xl border-2 rounded-xl overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'bg-[#f8fafc] text-slate-900 border-slate-300 shadow-xl'
          : 'bg-[#0f172a] text-white border-slate-700 shadow-2xl'
      }`;
    }
    if (isMinimal) {
      return `w-full max-w-2xl border rounded-2xl overflow-hidden max-h-[90vh] animate-modal-in ${
        isLight
          ? 'bg-white text-slate-900 border-slate-200/80 shadow-xl'
          : 'bg-[#09090b] text-white border-white/10 shadow-2xl'
      }`;
    }
    // Modern Glass
    return `w-full max-w-2xl border rounded-3xl overflow-hidden max-h-[90vh] animate-modal-in ${
      isLight
        ? 'bg-white/95 text-slate-900 border-slate-200 shadow-2xl'
        : 'bg-slate-900/95 text-white border-white/15 shadow-2xl'
    }`;
  };

  const getHeaderTitle = () => {
    if (isTui) return 'debjit@kiosk-1080p:~$ settings --configure';
    if (isBrutalist) return 'SMART DISPLAY // SETTINGS';
    if (isHud) return '// SYS.CONFIG // TAC-01';
    if (isEink) return 'Gazette & Almanac // Settings';
    if (isCivic) return 'PUBLIC GAZETTE // PREFERENCES';
    if (isRetrowave) return 'SYNTHWAVE CONFIG // V1.0';
    if (isObsidian) return 'OBSIDIAN INTELLIGENCE // CONFIG';
    if (isNeumorphic) return 'Dashboard Settings';
    if (isMinimal) return 'Settings';
    return 'Dashboard Settings';
  };

  const getHeaderBadge = () => {
    if (isTui) return '[SYS: READY]';
    if (isBrutalist) return 'v1.0 // ACTIVE';
    if (isHud) return 'SYS: ONLINE';
    if (isEink) return 'Kiosk Edition';
    if (isCivic) return 'OFFICIAL RECORD';
    if (isRetrowave) return 'NEON RAD';
    if (isObsidian) return 'OPS.READY';
    if (isNeumorphic) return 'Neumorph';
    if (isMinimal) return 'Config';
    return 'Smart Display';
  };

  const getSectionCardClass = () => {
    if (isTui) {
      return `rounded-none border transition-colors ${
        isLight
          ? 'border-[var(--color-accent,#059669)]/40 bg-white hover:border-[var(--color-accent,#059669)] shadow-xs'
          : 'border-[var(--color-accent,#10b981)]/50 bg-black/90 hover:border-[var(--color-accent,#10b981)]'
      }`;
    }
    if (isBrutalist) {
      return `rounded-none border-2 transition-all ${
        isLight
          ? 'border-black bg-white shadow-[3px_3px_0px_#000]'
          : 'border-white bg-black shadow-[3px_3px_0px_#fff]'
      }`;
    }
    if (isHud) {
      return `rounded-none border transition-colors ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)]/40 bg-white hover:border-[var(--color-accent,#0891b2)] shadow-xs'
          : 'border-[var(--color-accent,#06b6d4)]/40 bg-[#050c1f]/90 hover:border-[var(--color-accent,#06b6d4)]/80'
      }`;
    }
    if (isEink) {
      return `rounded-none border-2 transition-all ${
        isLight ? 'border-stone-800 bg-[#f5f2eb]' : 'border-stone-500 bg-[#1c1917]'
      }`;
    }
    if (isRetrowave) {
      return 'rounded-2xl border border-pink-500/30 bg-purple-950/40 hover:border-pink-500/70 shadow-[0_0_15px_rgba(236,72,153,0.15)] transition-all';
    }
    if (isNeumorphic) {
      return `rounded-2xl transition-all ${isLight ? 'neumorphic-card' : 'neumorphic-card'}`;
    }
    if (isObsidian) {
      return 'rounded-xl border border-white/10 bg-[#0f0f15] hover:border-white/25 transition-all';
    }
    if (isCivic) {
      return `rounded-lg border transition-all ${
        isLight ? 'border-slate-300 bg-white shadow-xs' : 'border-slate-700 bg-slate-900'
      }`;
    }
    if (isMinimal) {
      return `rounded-xl border transition-all ${
        isLight ? 'border-slate-200 bg-white' : 'border-white/10 bg-slate-900/40'
      }`;
    }
    // Modern
    return `rounded-2xl border transition-all ${
      isLight ? 'border-slate-200 bg-white shadow-xs hover:border-slate-300' : 'border-white/10 bg-white/5 hover:border-white/20'
    }`;
  };

  const getInputClass = () => {
    if (isTui) {
      return `rounded-none border font-mono focus:outline-none ${
        isLight
          ? 'border-[var(--color-accent,#059669)] bg-white text-slate-900 placeholder-slate-400 focus:ring-1 focus:ring-[var(--color-accent,#059669)]'
          : 'border-[var(--color-accent,#10b981)] bg-black text-[var(--color-accent,#10b981)] placeholder-[var(--color-accent,#10b981)]/40 focus:ring-1 focus:ring-[var(--color-accent,#10b981)]'
      }`;
    }
    if (isBrutalist) {
      return `rounded-none border-2 font-bold focus:outline-none ${
        isLight
          ? 'border-black bg-white text-black shadow-[2px_2px_0px_#000] focus:shadow-[4px_4px_0px_#000]'
          : 'border-white bg-black text-white shadow-[2px_2px_0px_#fff] focus:shadow-[4px_4px_0px_#fff]'
      }`;
    }
    if (isHud) {
      return `rounded-none border font-mono focus:outline-none ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)] bg-white text-slate-900 placeholder-slate-400 focus:border-[var(--color-accent,#0891b2)] focus:ring-1 focus:ring-[var(--color-accent,#0891b2)]'
          : 'border-[var(--color-accent,#06b6d4)]/50 bg-[#030712] text-[var(--color-accent,#06b6d4)] placeholder-[var(--color-accent,#06b6d4)]/40 focus:border-[var(--color-accent,#06b6d4)]'
      }`;
    }
    if (isEink) {
      return `rounded-none border-2 font-serif focus:outline-none ${
        isLight
          ? 'border-stone-800 bg-white text-stone-900 focus:border-black'
          : 'border-stone-500 bg-stone-900 text-stone-100 focus:border-stone-300'
      }`;
    }
    if (isRetrowave) {
      return 'rounded-xl border border-pink-500/40 bg-purple-950/60 text-pink-200 placeholder-pink-400/40 focus:outline-none focus:border-pink-400 focus:shadow-[0_0_12px_rgba(236,72,153,0.3)]';
    }
    if (isNeumorphic) {
      return `rounded-xl neumorphic-inset border-none focus:outline-none ${
        isLight ? 'text-slate-800' : 'text-slate-100'
      }`;
    }
    if (isObsidian) {
      return 'rounded-xl border border-white/10 bg-[#06060a] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-white/30';
    }
    if (isCivic) {
      return `rounded-lg border text-sm transition-all focus:outline-none focus:border-orange-500 ${
        isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
      }`;
    }
    if (isMinimal) {
      return `rounded-xl border text-sm transition-all focus:outline-none focus:border-slate-400 ${
        isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-white/10 text-white'
      }`;
    }
    // Modern
    return `rounded-xl border text-sm transition-all focus:outline-none focus:border-blue-500 ${
      isLight ? 'bg-white border-slate-300 text-slate-900 shadow-xs' : 'bg-white/5 border-white/10 text-white'
    }`;
  };

  const getPrimaryButtonClass = () => {
    if (isTui) {
      return `rounded-none border-2 font-mono font-bold uppercase transition-colors ${
        isLight
          ? 'border-[var(--color-accent,#059669)] bg-[var(--color-accent,#059669)] text-white hover:bg-[var(--color-accent,#047857)]'
          : 'border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/20 text-[var(--color-accent,#10b981)] hover:bg-[var(--color-accent,#10b981)] hover:text-black'
      }`;
    }
    if (isBrutalist) {
      return `rounded-none border-2 font-black uppercase tracking-wider transition-all ${
        isLight
          ? 'border-black bg-black text-white hover:bg-neutral-800 shadow-[3px_3px_0px_var(--color-accent,#facc15)]'
          : 'border-white bg-white text-black hover:bg-neutral-200 shadow-[3px_3px_0px_var(--color-accent,#facc15)]'
      }`;
    }
    if (isHud) {
      return `rounded-none border-2 font-mono font-bold uppercase tracking-wider transition-colors ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)] bg-[var(--color-accent,#0891b2)] text-white hover:bg-[var(--color-accent,#0e7490)]'
          : 'border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)]/20 text-[var(--color-accent,#06b6d4)] hover:bg-[var(--color-accent,#06b6d4)] hover:text-black'
      }`;
    }
    if (isEink) {
      return `rounded-none border-2 font-serif font-bold uppercase transition-colors ${
        isLight
          ? 'border-stone-800 bg-stone-900 text-stone-50 hover:bg-stone-800'
          : 'border-stone-400 bg-stone-200 text-stone-950 hover:bg-white'
      }`;
    }
    if (isRetrowave) {
      return 'rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold shadow-[0_0_20px_rgba(236,72,153,0.4)] transition-all';
    }
    if (isNeumorphic) {
      return `rounded-xl font-bold transition-all ${
        isLight ? 'neumorphic-card text-blue-700 hover:text-blue-800' : 'neumorphic-card text-blue-400 hover:text-blue-300'
      }`;
    }
    if (isObsidian) {
      return 'rounded-xl border border-white/20 bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-lg transition-all';
    }
    if (isCivic) {
      return 'rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold shadow-sm transition-all';
    }
    if (isMinimal) {
      return `rounded-xl font-bold transition-all ${
        isLight ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-white text-slate-900 hover:bg-slate-100'
      }`;
    }
    // Modern
    return 'rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-md transition-all';
  };

  const getSecondaryButtonClass = () => {
    if (isTui) {
      return `rounded-none border font-mono text-xs transition-colors ${
        isLight
          ? 'border-[var(--color-accent,#059669)] bg-emerald-50 text-[var(--color-accent,#059669)] hover:bg-[var(--color-accent,#059669)] hover:text-white'
          : 'border border-[var(--color-accent,#10b981)] bg-black text-[var(--color-accent,#10b981)] hover:bg-[var(--color-accent,#10b981)] hover:text-black'
      }`;
    }
    if (isBrutalist) {
      return `rounded-none border-2 font-black uppercase text-xs ${
        isLight
          ? 'border-black bg-neutral-100 text-black shadow-[2px_2px_0px_#000] hover:bg-black hover:text-white'
          : 'border-white bg-neutral-900 text-white shadow-[2px_2px_0px_#fff] hover:bg-white hover:text-black'
      }`;
    }
    if (isHud) {
      return `rounded-none border font-mono text-xs transition-colors ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)] bg-cyan-50 text-[var(--color-accent,#0891b2)] hover:bg-[var(--color-accent,#0891b2)] hover:text-white'
          : 'border border-[var(--color-accent,#06b6d4)]/60 bg-[#030712] text-[var(--color-accent,#06b6d4)] hover:bg-[var(--color-accent,#06b6d4)]/20'
      }`;
    }
    if (isEink) {
      return `rounded-none border-2 font-serif text-xs ${
        isLight
          ? 'border-stone-800 bg-[#ede8df] text-stone-900 hover:bg-stone-900 hover:text-white'
          : 'border-stone-500 bg-[#292524] text-stone-100 hover:bg-white hover:text-stone-950'
      }`;
    }
    if (isNeumorphic) {
      return `rounded-xl neumorphic-card text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-200'}`;
    }
    if (isCivic) {
      return `rounded-lg border text-xs font-semibold ${
        isLight ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100' : 'bg-slate-800 border-slate-600 text-slate-200'
      }`;
    }
    return `rounded-xl border text-xs font-semibold transition-all ${
      isLight ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-xs' : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/10'
    }`;
  };

  const getBadgeClass = () => {
    if (isTui) {
      return `rounded-none border font-mono text-[10px] px-2 py-0.5 ${
        isLight
          ? 'border-[var(--color-accent,#059669)] bg-emerald-50 text-[var(--color-accent,#059669)] font-bold'
          : 'border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/15 text-[var(--color-accent,#10b981)]'
      }`;
    }
    if (isBrutalist) {
      return `rounded-none border-2 font-black font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 ${
        isLight ? 'border-black bg-neutral-100 text-black shadow-[1px_1px_0px_#000]' : 'border-white bg-neutral-900 text-white shadow-[1px_1px_0px_#fff]'
      }`;
    }
    if (isHud) {
      return `rounded-none border font-mono text-[10px] px-2 py-0.5 tracking-wider ${
        isLight
          ? 'border-[var(--color-accent,#0891b2)] bg-cyan-50 text-[var(--color-accent,#0891b2)] font-bold'
          : 'border-[var(--color-accent,#06b6d4)]/60 bg-[var(--color-accent,#06b6d4)]/10 text-[var(--color-accent,#06b6d4)]'
      }`;
    }
    if (isEink) {
      return `rounded-none border text-[10px] font-serif font-semibold italic px-2 py-0.5 ${
        isLight ? 'border-stone-800 bg-stone-200 text-stone-900' : 'border-stone-500 bg-stone-800 text-stone-100'
      }`;
    }
    if (isCivic) {
      return `rounded text-[10px] font-bold font-mono border px-2 py-0.5 ${
        isLight ? 'border-slate-300 bg-slate-100 text-orange-600' : 'border-slate-700 bg-slate-800 text-orange-400'
      }`;
    }
    if (isRetrowave) {
      return 'rounded-full border border-pink-500/40 bg-pink-500/15 text-pink-300 font-mono text-[10px] px-2.5 py-0.5';
    }
    if (isNeumorphic) {
      return `rounded-full text-[10px] font-sans font-semibold px-2.5 py-0.5 ${
        isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-800 text-slate-300'
      }`;
    }
    if (isMinimal) {
      return `rounded-full text-[10px] font-sans px-2 py-0.5 ${
        isLight ? 'bg-slate-100 text-slate-600' : 'bg-white/5 text-slate-300'
      }`;
    }
    if (isObsidian) {
      return `rounded-full text-[10px] font-mono px-2.5 py-0.5 border ${
        isLight ? 'bg-slate-100 text-blue-700 border-slate-200' : 'bg-blue-500/15 text-blue-300 border-blue-500/30'
      }`;
    }
    // Modern
    return `rounded-full text-[10px] font-mono px-2.5 py-0.5 border ${
      isLight ? 'bg-slate-100 text-blue-700 border-slate-200' : 'bg-white/5 text-blue-300 border-white/10'
    }`;
  };

  return (
    <div
      className={`fixed inset-0 z-50 select-none ${fontClass} ${
        isDrawer
          ? 'overflow-hidden flex justify-end'
          : 'flex items-center justify-center p-4 sm:p-6'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Dashboard Settings"
    >
      {/* Dimmed Backdrop (Light-dismiss on click) */}
      <div
        onClick={() => setIsSettingsOpen(false)}
        className={`fixed inset-0 backdrop-blur-sm animate-backdrop-in ${
          isLight ? 'bg-slate-900/40' : 'bg-black/70'
        }`}
        aria-hidden="true"
      />

      {/* Settings Container: Right-Side Drawer or Centered Floating Panel */}
      <div
        className={`relative z-10 shadow-2xl flex flex-col transition-all duration-300 overflow-hidden ${
          isDrawer ? getDrawerClasses() : getModalClasses()
        }`}
      >
        {/* Tricolor Institutional Accent Line for Civic Style */}
        {isCivic && (
          <div
            className="absolute top-0 inset-x-0 h-1.5 z-30"
            style={{
              background: 'linear-gradient(to right, var(--color-accent, #f97316), white, #16a34a)',
            }}
          />
        )}

        {/* Top Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
            isTui
              ? isLight
                ? 'border-[var(--color-accent,#059669)] bg-slate-50 text-slate-900'
                : 'border-[var(--color-accent,#10b981)] bg-black text-[var(--color-accent,#10b981)]'
              : isBrutalist
              ? isLight
                ? 'border-black bg-white text-black border-b-4'
                : 'border-white bg-black text-white border-b-4'
              : isHud
              ? isLight
                ? 'border-[var(--color-accent,#0891b2)]/40 bg-cyan-50/70 text-slate-900'
                : 'border-[var(--color-accent,#06b6d4)]/40 bg-[#060c1d] text-[#e0f2fe]'
              : isEink
              ? isLight
                ? 'border-stone-800 bg-[#f5f2eb] text-stone-900 border-b-2'
                : 'border-stone-600 bg-[#1c1917] text-stone-100 border-b-2'
              : isCivic
              ? isLight
                ? 'border-slate-300 bg-slate-100 text-slate-900 border-b-2'
                : 'border-slate-700 bg-slate-900 text-white border-b-2'
              : isRetrowave
              ? 'border-pink-500/30 bg-purple-950/50 text-pink-50'
              : isNeumorphic
              ? isLight
                ? 'border-slate-300 bg-[#e2e8f0] text-slate-800'
                : 'border-slate-800 bg-[#1a1d24] text-slate-100'
              : isLight
              ? 'bg-white/80 border-slate-200 text-slate-900'
              : 'bg-white/5 border-white/10 text-white'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <Sliders
              size={18}
              className={
                isTui
                  ? isLight
                    ? 'text-[var(--color-accent,#059669)]'
                    : 'text-[var(--color-accent,#10b981)]'
                  : isHud
                  ? isLight
                    ? 'text-[var(--color-accent,#0891b2)]'
                    : 'text-[var(--color-accent,#06b6d4)]'
                  : isLight
                  ? 'text-blue-600'
                  : 'text-blue-400'
              }
            />
            <h2 className={`text-base sm:text-lg ${typo.modalTitle}`}>
              {getHeaderTitle()}
            </h2>
            <span className={getBadgeClass()}>
              {getHeaderBadge()}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Quick Switch Layout Button (Drawer <-> Floating Modal) */}
            <button
              type="button"
              onClick={toggleSettingsLayout}
              title={isDrawer ? 'Switch to Floating Modal' : 'Switch to Right Drawer'}
              aria-label={isDrawer ? 'Switch to Floating Modal' : 'Switch to Right Drawer'}
              className={`px-2.5 py-1.5 text-xs font-semibold border transition-all flex items-center space-x-1.5 cursor-pointer ${getSecondaryButtonClass()}`}
            >
              {isDrawer ? (
                <>
                  <AppWindow size={14} />
                  <span className="hidden sm:inline">Floating Modal</span>
                </>
              ) : (
                <>
                  <PanelRight size={14} />
                  <span className="hidden sm:inline">Right Drawer</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={() => setIsSettingsOpen(false)}
              className={`p-2 transition-all cursor-pointer ${
                isTui
                  ? isLight
                    ? 'border border-[var(--color-accent,#059669)] text-[var(--color-accent,#059669)] hover:bg-[var(--color-accent,#059669)] hover:text-white rounded-none'
                    : 'border border-[var(--color-accent,#10b981)] text-[var(--color-accent,#10b981)] hover:bg-[var(--color-accent,#10b981)] hover:text-black rounded-none'
                  : isHud
                  ? isLight
                    ? 'border border-[var(--color-accent,#0891b2)] text-[var(--color-accent,#0891b2)] hover:bg-[var(--color-accent,#0891b2)] hover:text-white rounded-none'
                    : 'border border-[var(--color-accent,#06b6d4)] text-[var(--color-accent,#06b6d4)] hover:bg-[var(--color-accent,#06b6d4)] hover:text-black rounded-none'
                  : isBrutalist
                  ? isLight
                    ? 'border-2 border-black bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-black hover:text-white rounded-none'
                    : 'border-2 border-white bg-black text-white shadow-[2px_2px_0px_#fff] hover:bg-white hover:text-black rounded-none'
                  : isEink
                  ? 'border-2 border-stone-800 text-stone-900 hover:bg-stone-800 hover:text-white rounded-none'
                  : isLight
                  ? 'text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl'
                  : 'text-gray-400 hover:text-white hover:bg-white/10 rounded-xl'
              }`}
              title="Close Settings (Esc)"
              aria-label="Close Settings"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Subheader: Search Bar + Collapse All Action */}
        <div
          className={`px-6 py-3 border-b shrink-0 ${
            isTui
              ? isLight
                ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                : 'border-[var(--color-accent,#10b981)]/40 bg-black/90'
              : isBrutalist
              ? isLight
                ? 'border-black bg-white border-b-4'
                : 'border-white bg-black border-b-4'
              : isHud
              ? isLight
                ? 'border-[var(--color-accent,#0891b2)]/30 bg-[#f0f9ff]'
                : 'border-[var(--color-accent,#06b6d4)]/30 bg-[#050c1f]'
              : isEink
              ? isLight
                ? 'border-stone-800 bg-[#ede8df] border-b-2'
                : 'border-stone-600 bg-[#292524] border-b-2'
              : isCivic
              ? isLight
                ? 'border-slate-300 bg-white'
                : 'border-slate-700 bg-slate-900'
              : isRetrowave
              ? 'border-pink-500/20 bg-purple-950/40'
              : isNeumorphic
              ? isLight
                ? 'border-slate-300 bg-[#e2e8f0]'
                : 'border-slate-800 bg-[#1a1d24]'
              : isLight
              ? 'bg-white border-slate-200'
              : 'bg-slate-900/60 border-white/10'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            {/* Search Input Container */}
            <div className="relative flex-1 flex items-center">
              <Search
                size={14}
                className={`absolute left-3.5 pointer-events-none ${
                  isTui
                    ? isLight
                      ? 'text-[var(--color-accent,#059669)]'
                      : 'text-[var(--color-accent,#10b981)]'
                    : isHud
                    ? isLight
                      ? 'text-[var(--color-accent,#0891b2)]'
                      : 'text-[var(--color-accent,#06b6d4)]'
                    : isLight
                    ? 'text-slate-400'
                    : 'text-gray-400'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTui ? 'grep -i "settings" ...' : isBrutalist ? 'SEARCH PREFERENCES...' : isHud ? 'QUERY.PARAM...' : 'Search all settings...'}
                className={`w-full pl-9 pr-9 py-2 text-xs transition-all ${getInputClass()}`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-3 p-1 transition-colors cursor-pointer ${
                    isTui
                      ? isLight
                        ? 'text-[var(--color-accent,#059669)] hover:text-[var(--color-accent,#047857)]'
                        : 'text-[var(--color-accent,#10b981)]'
                      : isHud
                      ? isLight
                        ? 'text-[var(--color-accent,#0891b2)] hover:text-[var(--color-accent,#0e7490)]'
                        : 'text-[var(--color-accent,#06b6d4)]'
                      : isLight
                      ? 'text-slate-400 hover:text-slate-700'
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Collapse All / Expand All Button directly to the right of search */}
            <button
              type="button"
              onClick={toggleExpandAll}
              title={allAreExpanded ? 'Collapse All Sections' : 'Expand All Sections'}
              aria-label={allAreExpanded ? 'Collapse All Sections' : 'Expand All Sections'}
              className={`px-3 py-2 text-xs font-semibold border transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${getSecondaryButtonClass()}`}
            >
              <ChevronsUpDown size={14} />
              <span className="hidden sm:inline">
                {isTui
                  ? allAreExpanded
                    ? '[-] COLLAPSE'
                    : '[+] EXPAND'
                  : allAreExpanded
                  ? 'Collapse All'
                  : 'Expand All'}
              </span>
            </button>
          </div>
        </div>

        {/* Sections Content Area */}
        <div
          className={`overflow-y-auto px-6 py-4 space-y-3.5 ${
            isDrawer ? 'flex-1 min-h-0' : 'max-h-[64vh]'
          }`}
        >
          {filteredSections.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className={`text-sm ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                {isTui ? `grep: no matches found for "${searchQuery}"` : `No settings matching "${searchQuery}"`}
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className={`px-3.5 py-1.5 text-xs font-bold cursor-pointer ${getPrimaryButtonClass()}`}
              >
                {isTui ? '[RESET SEARCH]' : 'Clear Search & Show All'}
              </button>
            </div>
          ) : (
            filteredSections.map((sec) => {
              // Automatically expand if user is actively searching
              const isOpen = searchQuery.trim() !== '' ? true : !!expandedSections[sec.id];

              return (
                <div
                  key={sec.id}
                  className={`overflow-hidden transition-all ${getSectionCardClass()}`}
                >
                  {/* Collapsible Section Header Trigger */}
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    aria-expanded={isOpen}
                    aria-controls={`section-${sec.id}`}
                    className={`w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer transition-colors ${
                      isTui
                        ? isLight
                          ? 'hover:bg-emerald-50/70'
                          : 'hover:bg-[var(--color-accent,#10b981)]/10'
                        : isHud
                        ? isLight
                          ? 'hover:bg-cyan-50/70'
                          : 'hover:bg-[var(--color-accent,#06b6d4)]/10'
                        : isBrutalist
                        ? isLight
                          ? 'hover:bg-neutral-100'
                          : 'hover:bg-neutral-900'
                        : isLight
                        ? 'hover:bg-slate-50/80'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0 pr-3">
                      <div
                        className={`p-2 shrink-0 ${radiusMd} ${
                          isTui
                            ? isLight
                              ? 'border border-[var(--color-accent,#059669)]/60 bg-emerald-50 text-[var(--color-accent,#059669)]'
                              : 'border border-[var(--color-accent,#10b981)]/60 bg-[var(--color-accent,#10b981)]/15 text-[var(--color-accent,#10b981)]'
                            : isHud
                            ? isLight
                              ? 'border border-[var(--color-accent,#0891b2)]/60 bg-cyan-50 text-[var(--color-accent,#0891b2)]'
                              : 'border border-[var(--color-accent,#06b6d4)]/60 bg-[var(--color-accent,#06b6d4)]/15 text-[var(--color-accent,#06b6d4)]'
                            : isBrutalist
                            ? isLight
                              ? 'border-2 border-black bg-amber-300 text-black shadow-[1px_1px_0px_#000]'
                              : 'border-2 border-white bg-amber-400 text-black shadow-[1px_1px_0px_#fff]'
                            : isEink
                            ? isLight
                              ? 'border border-stone-800 bg-stone-200 text-stone-900'
                              : 'border border-stone-500 bg-stone-800 text-stone-100'
                            : isLight
                            ? 'bg-slate-100 border border-slate-200 text-blue-600'
                            : 'bg-white/5 border border-white/10 text-blue-400'
                        }`}
                      >
                        {sec.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <h3
                            className={`text-sm truncate ${typo.sectionTitle} ${
                              isTui
                                ? isLight
                                  ? 'text-slate-900'
                                  : 'text-[var(--color-accent,#10b981)]'
                                : isHud
                                ? isLight
                                  ? 'text-slate-900'
                                  : 'text-[#e0f2fe]'
                                : isLight
                                ? 'text-slate-900'
                                : 'text-white'
                            }`}
                          >
                            {isTui ? `[+] ${sec.title}` : sec.title}
                          </h3>
                        </div>
                        <p className={`truncate mt-0.5 ${typo.subtitle}`}>
                          {sec.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                      <span className={`hidden sm:inline-block ${getBadgeClass()}`}>
                        {sec.badge}
                      </span>
                      <div
                        className={`p-1 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      >
                        <ChevronDown size={18} />
                      </div>
                    </div>
                  </button>

                  {/* Collapsible Content */}
                  <div
                    id={`section-${sec.id}`}
                    role="region"
                    aria-label={sec.title}
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`p-5 border-t space-y-6 ${
                          isTui
                            ? isLight
                              ? 'border-[var(--color-accent,#059669)]/30 bg-emerald-50/20 text-slate-900 font-mono'
                              : 'border-[var(--color-accent,#10b981)]/40 bg-black/95 text-[var(--color-accent,#10b981)] font-mono'
                            : isBrutalist
                            ? isLight
                              ? 'border-t-2 border-black bg-neutral-50 text-black'
                              : 'border-t-2 border-white bg-neutral-950 text-white'
                            : isHud
                            ? isLight
                              ? 'border-[var(--color-accent,#0891b2)]/30 bg-[#f8fafc] text-slate-900 font-mono'
                              : 'border-[var(--color-accent,#06b6d4)]/30 bg-[#030712] text-[#e0f2fe] font-mono'
                            : isEink
                            ? isLight
                              ? 'border-stone-800 bg-[#ede8df] text-stone-900 font-serif'
                              : 'border-stone-600 bg-[#292524] text-stone-100 font-serif'
                            : isCivic
                            ? isLight
                              ? 'border-slate-300 bg-slate-50 text-slate-900'
                              : 'border-slate-700 bg-slate-900/80 text-white'
                            : isRetrowave
                            ? 'border-pink-500/30 bg-purple-950/50 text-pink-50'
                            : isNeumorphic
                            ? isLight
                              ? 'border-slate-300 bg-[#e2e8f0] text-slate-800'
                              : 'border-slate-800 bg-[#1a1d24] text-slate-100'
                            : isLight
                            ? 'border-slate-200 bg-slate-50/70 text-slate-900'
                            : 'border-white/10 bg-black/20 text-white'
                        }`}
                      >
                        {/* ===================== SECTION 1: THEMES & STYLES ===================== */}
                        {sec.id === 'themes' && (
                          <div className="space-y-6">
                            {/* Visual Design Styles */}
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <h4 className={`text-xs uppercase tracking-wider ${typo.label}`}>
                                  {isTui ? '--- [UI_PARADIGMS: 10] ---' : 'Visual Design Styles (10 Paradigms)'}
                                </h4>
                                <span className={`text-[11px] opacity-70 ${isEink ? 'font-serif italic' : isBrutalist ? 'font-sans font-bold' : 'font-mono'}`}>
                                  Press &apos;T&apos; to cycle
                                </span>
                              </div>
                              <p className={`mb-3 ${typo.subtitle}`}>
                                Switch the overarching visual interface paradigm. Each design style features custom typography, borders, headers, and mode layouts.
                              </p>

                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                                {UI_STYLES.map((style) => {
                                  const isSelected = uiStyle === style.id;
                                  return (
                                    <div
                                      key={style.id}
                                      onClick={() => setUiStyle(style.id)}
                                      className={`p-3 cursor-pointer transition-all border flex flex-col justify-between ${radiusMd} ${
                                        isSelected
                                          ? isTui
                                            ? isLight
                                              ? 'border-2 border-[var(--color-accent,#059669)] bg-emerald-50 text-slate-900 shadow-sm'
                                              : 'border-2 border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/20 shadow-[0_0_15px_var(--color-glow,rgba(16,185,129,0.3))]'
                                            : isBrutalist
                                            ? isLight
                                              ? 'border-2 border-black bg-amber-300 text-black shadow-[3px_3px_0px_#000]'
                                              : 'border-2 border-white bg-amber-400 text-black shadow-[3px_3px_0px_#fff]'
                                            : isHud
                                            ? isLight
                                              ? 'border-2 border-[var(--color-accent,#0891b2)] bg-cyan-50 text-slate-900 shadow-sm'
                                              : 'border-2 border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)]/20 shadow-[0_0_15px_var(--color-glow,rgba(6,182,212,0.3))]'
                                            : isLight
                                            ? 'bg-blue-50 border-blue-500 shadow-md ring-1 ring-blue-400/50'
                                            : 'bg-blue-600/15 border-blue-500 shadow-lg ring-1 ring-blue-500/50'
                                          : isTui
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#059669)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#059669)]'
                                            : 'border border-[var(--color-accent,#10b981)]/30 bg-black/60 hover:border-[var(--color-accent,#10b981)]/80'
                                          : isBrutalist
                                          ? isLight
                                            ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000] hover:shadow-[3px_3px_0px_#000]'
                                            : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff] hover:shadow-[3px_3px_0px_#fff]'
                                          : isHud
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#0891b2)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#0891b2)]/70'
                                            : 'border border-[var(--color-accent,#06b6d4)]/30 bg-black/60 hover:border-[var(--color-accent,#06b6d4)]/70'
                                          : isLight
                                          ? 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                                          : 'bg-white/5 border-white/10 hover:border-white/20'
                                      }`}
                                    >
                                      <div>
                                        <div className="flex items-center justify-between mb-1">
                                          <h5 className={`text-xs ${typo.cardTitle}`}>
                                            {style.name}
                                          </h5>
                                          {isSelected && (
                                            <span className={getBadgeClass()}>
                                              ACTIVE
                                            </span>
                                          )}
                                        </div>
                                        <p className={`text-[10px] font-semibold opacity-90 ${typo.cardDesc}`}>
                                          {style.tagline}
                                        </p>
                                        <p className={`text-[10px] mt-1 leading-snug line-clamp-2 opacity-75 ${typo.cardDesc}`}>
                                          {style.description}
                                        </p>
                                      </div>

                                      <div
                                        className={`mt-2.5 pt-1.5 border-t border-current/15 flex items-center justify-between opacity-80 ${typo.meta}`}
                                      >
                                        <span>STYLE: {style.id.toUpperCase()}</span>
                                        {isSelected && <Check size={11} />}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Interface Mode (Light / Dark) */}
                            <div className="pt-4 border-t border-current/15">
                              <div
                                className={`flex items-center justify-between p-3.5 border ${radiusMd} ${
                                  isTui
                                    ? isLight
                                      ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                      : 'border-[var(--color-accent,#10b981)]/40 bg-black/70'
                                    : isBrutalist
                                    ? isLight
                                      ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                      : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                    : isHud
                                    ? isLight
                                      ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                      : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                    : isLight
                                    ? 'bg-white border-slate-200 shadow-xs'
                                    : 'bg-white/5 border-white/10'
                                }`}
                              >
                                <div>
                                  <h4 className={`text-xs uppercase tracking-wider flex items-center space-x-2 ${typo.label}`}>
                                    {colorMode === 'dark' ? (
                                      <Moon size={15} />
                                    ) : (
                                      <Sun size={15} />
                                    )}
                                    <span>Interface Mode (Light / Dark)</span>
                                  </h4>
                                  <p className={`mt-0.5 ${typo.subtitle}`}>
                                    Toggle Light or Dark mode. Integrates chosen theme colors across all 10 styles.
                                  </p>
                                </div>

                                <div
                                  className={`flex items-center space-x-1 p-1 border shrink-0 ${radiusMd} ${
                                    isTui
                                      ? isLight
                                        ? 'border-[var(--color-accent,#059669)]/40 bg-emerald-50/50'
                                        : 'border-[var(--color-accent,#10b981)]/40 bg-black'
                                      : isHud
                                      ? isLight
                                        ? 'border-[var(--color-accent,#0891b2)]/40 bg-cyan-50/50'
                                        : 'border-[var(--color-accent,#06b6d4)]/40 bg-black'
                                      : isBrutalist
                                      ? isLight
                                        ? 'border-2 border-black bg-neutral-100'
                                        : 'border-2 border-white bg-neutral-900'
                                      : isLight
                                      ? 'bg-slate-100 border-slate-200'
                                      : 'bg-black/40 border-white/10'
                                  }`}
                                >
                                  <button
                                    onClick={() => setColorMode('dark')}
                                    className={`px-3 py-1.5 text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${radiusSm} ${
                                      colorMode === 'dark'
                                        ? isTui
                                          ? 'bg-[var(--color-accent,#10b981)] text-black font-mono font-bold'
                                          : isHud
                                          ? 'bg-[var(--color-accent,#06b6d4)] text-black font-mono font-bold'
                                          : isBrutalist
                                          ? 'bg-black text-white border border-white'
                                          : 'bg-blue-600 text-white shadow-md'
                                        : 'opacity-60 hover:opacity-100'
                                    }`}
                                  >
                                    <Moon size={13} />
                                    <span>Dark</span>
                                  </button>
                                  <button
                                    onClick={() => setColorMode('light')}
                                    className={`px-3 py-1.5 text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${radiusSm} ${
                                      colorMode === 'light'
                                        ? isTui
                                          ? 'bg-[var(--color-accent,#059669)] text-white font-mono font-bold shadow-xs'
                                          : isHud
                                          ? 'bg-[var(--color-accent,#0891b2)] text-white font-mono font-bold shadow-xs'
                                          : isBrutalist
                                          ? 'bg-amber-300 text-black border border-black font-black'
                                          : 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                                        : 'opacity-60 hover:opacity-100'
                                    }`}
                                  >
                                    <Sun size={13} />
                                    <span>Light</span>
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Color Palettes */}
                            <div className="pt-4 border-t border-current/15">
                              <div className="mb-3">
                                <h4 className={`text-xs uppercase tracking-wider mb-1 ${typo.label}`}>
                                  {isTui ? '--- [PALETTES: HEX_THEMES] ---' : 'Color Palette & Accent Hue'}
                                </h4>
                                <p className={typo.subtitle}>
                                  Signature accent hues, glows, and indicators applied dynamically across the active style.
                                </p>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                {(Object.keys(THEMES) as ThemeId[]).map((tId) => {
                                  const t = THEMES[tId];
                                  if (!t) return null;
                                  const isSelected = theme === tId;
                                  const activePalette = (colorMode === 'light' ? t.lightColors : t.colors) || t.colors;
                                  if (!activePalette) return null;

                                  return (
                                    <div
                                      key={tId}
                                      onClick={() => setTheme(tId)}
                                      className={`p-3 cursor-pointer transition-all border flex flex-col justify-between ${radiusMd} ${
                                        isSelected
                                          ? isTui
                                            ? isLight
                                              ? 'border-2 bg-emerald-50 text-slate-900 shadow-sm'
                                              : 'border-2 border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/20 shadow-[0_0_15px_var(--color-glow,rgba(16,185,129,0.3))]'
                                            : isHud
                                            ? isLight
                                              ? 'border-2 bg-cyan-50 text-slate-900 shadow-sm'
                                              : 'border-2 border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)]/20 shadow-[0_0_15px_var(--color-glow,rgba(6,182,212,0.3))]'
                                            : isBrutalist
                                            ? isLight
                                              ? 'border-2 border-black bg-white shadow-[3px_3px_0px_#000] ring-2 ring-black'
                                              : 'border-2 border-white bg-black shadow-[3px_3px_0px_#fff] ring-2 ring-white'
                                            : isLight
                                            ? 'border-slate-400 shadow-md ring-2 bg-slate-50'
                                            : 'border-white/50 shadow-xl ring-2 bg-white/10'
                                          : isTui
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#059669)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#059669)]/70'
                                            : 'border border-[var(--color-accent,#10b981)]/30 bg-black/60'
                                          : isHud
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#0891b2)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#0891b2)]/70'
                                            : 'border border-[var(--color-accent,#06b6d4)]/30 bg-black/60'
                                          : isBrutalist
                                          ? isLight
                                            ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                            : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                          : isLight
                                          ? 'border-slate-200 hover:border-slate-300 bg-white shadow-xs'
                                          : 'border-white/10 hover:border-white/25 bg-white/5'
                                      }`}
                                      style={{
                                        borderColor: isSelected ? activePalette.accent : undefined,
                                      }}
                                    >
                                      <div>
                                        <div className="flex items-center justify-between mb-1">
                                          <h5 className={`text-xs ${typo.cardTitle}`}>
                                            {t.name}
                                          </h5>
                                          <div className="flex space-x-1 items-center">
                                            {activePalette.swatches.map((c, i) => (
                                              <div
                                                key={i}
                                                className={`w-3 h-3 border border-black/30 shadow-xs ${radiusSm}`}
                                                style={{ backgroundColor: c }}
                                              />
                                            ))}
                                          </div>
                                        </div>

                                        <p className={`text-[10px] font-semibold ${typo.cardDesc}`} style={{ color: activePalette.accent }}>
                                          {t.tagline}
                                        </p>
                                        <p className={`text-[10px] mt-1 leading-snug opacity-75 ${typo.cardDesc}`}>
                                          {t.description}
                                        </p>
                                      </div>

                                      <div
                                        className={`mt-2.5 pt-1.5 border-t border-current/15 flex items-center justify-between text-xs opacity-80 ${typo.meta}`}
                                      >
                                        <span className={typo.meta}>
                                          {tId}
                                        </span>
                                        {isSelected && (
                                          <span className="flex items-center text-[10px] font-bold" style={{ color: activePalette.accent }}>
                                            <Check size={12} className="mr-1" /> Active
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ===================== SECTION 2: HOME ASSISTANT ===================== */}
                        {sec.id === 'ha' && (
                          <div className="space-y-4">
                            <div
                              className={`flex items-center justify-between p-3.5 border ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div>
                                <h4 className={`text-sm ${typo.cardTitle}`}>
                                  {isTui ? '[SIMULATED_MOCK_MODE]' : 'Simulated Mock Mode'}
                                </h4>
                                <p className={typo.subtitle}>
                                  Use realistic live mock data when HA server is offline
                                </p>
                              </div>
                              <input
                                type="checkbox"
                                checked={haConfig.useMock}
                                onChange={(e) => setHaConfig({ ...haConfig, useMock: e.target.checked })}
                                className="w-5 h-5 accent-blue-600 cursor-pointer"
                              />
                            </div>

                            <div>
                              <label className={`block mb-1.5 opacity-80 ${typo.label}`}>
                                {isTui ? 'HA_BASE_URL:' : 'Home Assistant Base URL'}
                              </label>
                              <input
                                type="text"
                                value={haConfig.haUrl}
                                disabled={haConfig.useMock}
                                onChange={(e) => setHaConfig({ ...haConfig, haUrl: e.target.value })}
                                placeholder="http://homeassistant.local:8123"
                                className={`w-full px-4 py-2.5 text-sm transition-all disabled:opacity-50 ${getInputClass()}`}
                              />
                            </div>

                            <div>
                              <label className={`block mb-1.5 opacity-80 ${typo.label}`}>
                                {isTui ? 'ACCESS_TOKEN:' : 'Long-Lived Access Token'}
                              </label>
                              <input
                                type="password"
                                value={haConfig.accessToken}
                                disabled={haConfig.useMock}
                                onChange={(e) => setHaConfig({ ...haConfig, accessToken: e.target.value })}
                                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                                className={`w-full px-4 py-2.5 text-sm transition-all disabled:opacity-50 ${getInputClass()}`}
                              />
                              <p className={`mt-1 opacity-70 ${typo.subtitle}`}>
                                Generated in your HA User Profile → Long-Lived Access Tokens.
                              </p>
                            </div>

                            {!haConfig.useMock && (
                              <div>
                                <label className={`block mb-1.5 opacity-80 ${typo.label}`}>
                                  {isTui ? 'TARGET_MEDIA_PLAYER:' : 'Target Media Player Entity'}
                                </label>
                                <select
                                  value={haConfig.preferredMediaPlayer || ''}
                                  onChange={(e) => setHaConfig({ ...haConfig, preferredMediaPlayer: e.target.value || undefined })}
                                  className={`w-full px-4 py-2.5 text-sm transition-all ${getInputClass()}`}
                                >
                                  <option value="">Auto-Detect Active Player (Playing &gt; Paused)</option>
                                  {(haService?.getAvailableMediaPlayers?.() || []).map((p) => (
                                    <option key={p.entity_id} value={p.entity_id}>
                                      {p.friendly_name} ({p.entity_id}) • {p.state}
                                    </option>
                                  ))}
                                </select>
                                <p className={`mt-1 opacity-70 ${typo.subtitle}`}>
                                  Select a specific speaker or let the dashboard automatically track whichever speaker starts playing.
                                </p>
                              </div>
                            )}

                            <button
                              onClick={handleSaveHA}
                              className={`w-full py-2.5 text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer ${getPrimaryButtonClass()}`}
                            >
                              {isSaved ? <Check size={16} /> : <Save size={16} />}
                              <span>{isSaved ? (isTui ? '[SAVED_AND_CONNECTED]' : 'Saved & Reconnected!') : (isTui ? '[SAVE_HA_CONFIG]' : 'Save Home Assistant Config')}</span>
                            </button>
                          </div>
                        )}

                        {/* ===================== SECTION 3: WEATHER & LOCATION ===================== */}
                        {sec.id === 'weather' && (
                          <div className="space-y-4">
                            <div>
                              <label className={`block mb-2 opacity-80 ${typo.label}`}>
                                {isTui ? 'CITY_PRESETS:' : 'City Preset'}
                              </label>
                              <div className="grid grid-cols-3 gap-2">
                                {CITY_PRESETS.map((p) => {
                                  const isSelected = coords.city === p.city;
                                  return (
                                    <button
                                      key={p.city}
                                      onClick={() => setCoords(p)}
                                      className={`p-2.5 text-xs font-semibold border transition-all text-left cursor-pointer ${radiusMd} ${
                                        isSelected
                                          ? isTui
                                            ? isLight
                                              ? 'border-2 border-[var(--color-accent,#059669)] bg-[var(--color-accent,#059669)] text-white font-bold'
                                              : 'border-2 border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)] text-black font-bold'
                                            : isHud
                                            ? isLight
                                              ? 'border-2 border-[var(--color-accent,#0891b2)] bg-[var(--color-accent,#0891b2)] text-white font-bold'
                                              : 'border-2 border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)] text-black font-bold'
                                            : isBrutalist
                                            ? isLight
                                              ? 'border-2 border-black bg-amber-300 text-black shadow-[2px_2px_0px_#000] font-black'
                                              : 'border-2 border-white bg-amber-400 text-black shadow-[2px_2px_0px_#fff] font-black'
                                            : isLight
                                            ? 'bg-blue-50 text-blue-900 border-blue-400 shadow-xs font-bold'
                                            : 'bg-blue-600/30 text-white border-blue-500 shadow-sm'
                                          : isTui
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#059669)]/40 bg-white text-slate-900 hover:bg-emerald-50'
                                            : 'border border-[var(--color-accent,#10b981)]/30 bg-black text-[var(--color-accent,#10b981)]'
                                          : isHud
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#0891b2)]/40 bg-white text-slate-900 hover:bg-cyan-50'
                                            : 'border border-[var(--color-accent,#06b6d4)]/30 bg-black text-[var(--color-accent,#06b6d4)]'
                                          : isBrutalist
                                          ? isLight
                                            ? 'border-2 border-black bg-white text-black shadow-[1px_1px_0px_#000]'
                                            : 'border-2 border-white bg-black text-white shadow-[1px_1px_0px_#fff]'
                                          : isLight
                                          ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-xs'
                                          : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                                      }`}
                                    >
                                      {p.city}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className={`block mb-1 opacity-80 ${typo.label}`}>
                                  Latitude
                                </label>
                                <input
                                  type="number"
                                  step="0.0001"
                                  value={coords.latitude}
                                  onChange={(e) => setCoords({ ...coords, latitude: parseFloat(e.target.value) })}
                                  className={`w-full px-4 py-2 text-sm transition-all ${getInputClass()}`}
                                />
                              </div>
                              <div>
                                <label className={`block mb-1 opacity-80 ${typo.label}`}>
                                  Longitude
                                </label>
                                <input
                                  type="number"
                                  step="0.0001"
                                  value={coords.longitude}
                                  onChange={(e) => setCoords({ ...coords, longitude: parseFloat(e.target.value) })}
                                  className={`w-full px-4 py-2 text-sm transition-all ${getInputClass()}`}
                                />
                              </div>
                            </div>

                            <button
                              onClick={handleSaveWeather}
                              className={`w-full py-2.5 text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer ${getPrimaryButtonClass()}`}
                            >
                              {isSaved ? <Check size={16} /> : <Save size={16} />}
                              <span>{isSaved ? (isTui ? '[SAVED]' : 'Saved!') : (isTui ? '[SAVE_WEATHER]' : 'Save & Refresh Weather')}</span>
                            </button>
                          </div>
                        )}

                        {/* ===================== SECTION 4: PHOTOS & STORAGE ===================== */}
                        {sec.id === 'photos' && (
                          <div className="space-y-4">
                            {/* Ambient Wallpaper Slideshow Controls */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <Camera size={15} style={{ color: 'var(--color-accent)' }} />
                                    <span>Ambient Wallpaper Slideshow</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    The ambient screen cycles wallpapers every 15 seconds. You can also manually step through them.
                                  </p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button
                                    type="button"
                                    onClick={prevPhoto}
                                    title="Previous Photo"
                                    className={`px-3 py-1.5 border rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all cursor-pointer ${
                                      isLight ? 'bg-black/5 hover:bg-black/10 text-slate-800 border-black/10' : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                                    }`}
                                  >
                                    <ChevronLeft size={14} />
                                    <span>Prev</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={nextPhoto}
                                    title="Next Photo"
                                    className={`px-3 py-1.5 border rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all cursor-pointer ${
                                      isLight ? 'bg-black/5 hover:bg-black/10 text-slate-800 border-black/10' : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                                    }`}
                                  >
                                    <span>Next</span>
                                    <ChevronRight size={14} />
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div
                              className={`p-4 border ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className={`flex items-center space-x-2 text-sm mb-1 ${typo.cardTitle}`}>
                                <FolderOpen size={16} />
                                <span>Local Directory Storage</span>
                              </div>
                              <p className={`leading-relaxed opacity-80 ${typo.subtitle}`}>
                                You can drop any photos (<code className="font-bold underline">.jpg</code>, <code className="font-bold underline">.png</code>, <code className="font-bold underline">.webp</code>) into the local folder:
                              </p>
                              <div
                                className={`mt-2 p-2.5 text-xs select-all border ${radiusSm} ${isEink ? 'font-serif' : 'font-mono'} ${
                                  isTui
                                    ? isLight
                                      ? 'border-[var(--color-accent,#059669)] bg-emerald-50 text-slate-900 font-bold'
                                      : 'border-[var(--color-accent,#10b981)] bg-black text-[var(--color-accent,#10b981)]'
                                    : isHud
                                    ? isLight
                                      ? 'border-[var(--color-accent,#0891b2)] bg-cyan-50 text-slate-900 font-bold'
                                      : 'border-[var(--color-accent,#06b6d4)] bg-black text-[var(--color-accent,#06b6d4)]'
                                    : isBrutalist
                                    ? 'border-2 border-black bg-neutral-100 text-black font-bold'
                                    : isLight
                                    ? 'bg-slate-100 text-emerald-800 border-slate-200'
                                    : 'bg-black/60 text-emerald-400 border-white/10'
                                }`}
                              >
                                Dashboard/public/photos/
                              </div>
                              <p className={`mt-2 opacity-70 ${typo.subtitle}`}>
                                The dashboard automatically scans this directory via the built-in <code>/api/photos</code> endpoint, preserves authentic aspect ratios without stretching, and displays them.
                              </p>
                            </div>

                            <div>
                              <label className={`block mb-1.5 opacity-80 ${typo.label}`}>
                                Add Custom Photo URL
                              </label>
                              <div className="flex space-x-2">
                                <input
                                  type="url"
                                  value={customPhotoUrl}
                                  onChange={(e) => setCustomPhotoUrl(e.target.value)}
                                  placeholder="https://example.com/photo.jpg"
                                  className={`flex-1 px-4 py-2 text-sm transition-all ${getInputClass()}`}
                                />
                                <button
                                  onClick={handleAddPhoto}
                                  className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer ${getPrimaryButtonClass()}`}
                                >
                                  Add
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-current/15">
                              <div className={`opacity-80 ${typo.subtitle}`}>
                                Current Source:{' '}
                                <span className="font-bold capitalize">
                                  {photoSource}
                                </span>{' '}
                                ({photoService.getPhotos().length} photos)
                              </div>
                              <button
                                onClick={handleResetPhotos}
                                className={`px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${getSecondaryButtonClass()}`}
                              >
                                <RotateCcw size={13} />
                                <span>Reset to Showcase</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* ===================== SECTION: FORMULA 1 WIDGETS ===================== */}
                        {sec.id === 'f1' && (
                          <div className="space-y-4 text-xs">
                            {/* Race Weekend Simulation Switch */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <Flame size={15} className="text-red-500" />
                                    <span>Simulate F1 Race Weekend</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Force activate Race Weekend view anytime to test live telemetry, standings, countdown timer, and paddock wire outside real race dates.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsRaceWeekendSimulated(!isRaceWeekendSimulated)}
                                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${radiusSm} ${
                                    isRaceWeekendSimulated
                                      ? 'bg-red-600 text-white shadow-sm'
                                      : isLight
                                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                                  }`}
                                >
                                  {isRaceWeekendSimulated ? 'Simulation Active' : 'Real Schedule'}
                                </button>
                              </div>
                            </div>
                            {/* Manual Size & Density Controls */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div>
                                  <h4 className={`text-sm mb-0.5 ${typo.cardTitle}`}>
                                    Manual Widget Size &amp; Density
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Set global widget scale or customize individual widget sizes (Small [S], Medium [M]) to fit your screen.
                                  </p>
                                </div>
                                <div className="flex items-center space-x-1 shrink-0">
                                  <span className={`text-[10px] mr-1.5 opacity-70 font-mono ${typo.subtitle}`}>Set All:</span>
                                  {(['compact', 'normal'] as F1WidgetSize[]).map((sz) => (
                                    <button
                                      key={sz}
                                      type="button"
                                      onClick={() => setAllF1WidgetSizes(sz)}
                                      className={`px-2.5 py-1 text-[11px] font-mono uppercase font-bold transition-all cursor-pointer ${radiusSm} ${
                                        isTui
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#059669)] hover:bg-[var(--color-accent,#059669)] hover:text-white'
                                            : 'border border-[var(--color-accent,#10b981)] hover:bg-[var(--color-accent,#10b981)] hover:text-black'
                                          : isHud
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#0891b2)] hover:bg-[var(--color-accent,#0891b2)] hover:text-white'
                                            : 'border border-[var(--color-accent,#06b6d4)] hover:bg-[var(--color-accent,#06b6d4)] hover:text-black'
                                          : isBrutalist
                                          ? 'border-2 border-black bg-white hover:bg-yellow-300 shadow-[1px_1px_0px_#000]'
                                          : isLight
                                          ? 'border border-slate-300 hover:border-blue-500 hover:bg-blue-50 text-slate-800'
                                          : 'border border-white/20 hover:border-blue-400 hover:bg-blue-600/20 text-white'
                                      }`}
                                    >
                                      {sz === 'compact' ? 'S' : 'M'}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Presets */}
                              <div className="flex items-center space-x-2 pt-2 border-t border-current/10">
                                <span className={`text-[11px] opacity-75 ${typo.subtitle}`}>Quick Presets:</span>
                                <button
                                  type="button"
                                  onClick={() => setF1ActiveWidgets(['countdown', 'podium'])}
                                  className={`px-2 py-0.5 text-[11px] border cursor-pointer ${radiusSm} ${
                                    f1ActiveWidgets.length === 2 && f1ActiveWidgets.includes('countdown')
                                      ? 'border-blue-500 font-bold bg-blue-500/10'
                                      : 'opacity-70 hover:opacity-100 border-current/20'
                                  }`}
                                >
                                  Compact (2)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setF1ActiveWidgets(['countdown', 'podium', 'titleBattle', 'pitstop', 'qualifying'])}
                                  className={`px-2 py-0.5 text-[11px] border cursor-pointer ${radiusSm} ${
                                    f1ActiveWidgets.length === 5 && f1ActiveWidgets.includes('titleBattle')
                                      ? 'border-blue-500 font-bold bg-blue-500/10'
                                      : 'opacity-70 hover:opacity-100 border-current/20'
                                  }`}
                                >
                                  Default (5)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setF1ActiveWidgets(F1_AVAILABLE_WIDGETS.map((w) => w.id))}
                                  className={`px-2 py-0.5 text-[11px] border cursor-pointer ${radiusSm} ${
                                    f1ActiveWidgets.length === F1_AVAILABLE_WIDGETS.length
                                      ? 'border-blue-500 font-bold bg-blue-500/10'
                                      : 'opacity-70 hover:opacity-100 border-current/20'
                                  }`}
                                >
                                  All ({F1_AVAILABLE_WIDGETS.length})
                                </button>
                              </div>
                            </div>

                            {/* Available Widgets List */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <h4 className={`text-xs uppercase tracking-wider ${typo.label}`}>
                                  Available F1 Widgets ({f1ActiveWidgets.length} of {F1_AVAILABLE_WIDGETS.length} Selected)
                                </h4>
                                <span className={`text-[11px] opacity-70 ${isEink ? 'font-serif italic' : 'font-mono'}`}>
                                  Select widgets and toggle size (S / M)
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {F1_AVAILABLE_WIDGETS.map((w) => {
                                  const isActive = f1ActiveWidgets.includes(w.id);
                                  const activeIdx = f1ActiveWidgets.indexOf(w.id);
                                  const currentSize = f1WidgetSizes[w.id] || 'normal';
                                  const canMoveUp = activeIdx > 0;
                                  const canMoveDown = activeIdx !== -1 && activeIdx < f1ActiveWidgets.length - 1;

                                  return (
                                    <div
                                      key={w.id}
                                      onClick={() => toggleF1Widget(w.id)}
                                      className={`p-3 border cursor-pointer transition-all flex flex-col justify-between ${radiusMd} ${
                                        isActive
                                          ? isTui
                                            ? isLight
                                              ? 'border-2 border-[var(--color-accent,#059669)] bg-emerald-50 text-slate-900 shadow-xs'
                                              : 'border-2 border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/15 shadow-[0_0_12px_var(--color-glow,rgba(16,185,129,0.25))]'
                                            : isHud
                                            ? isLight
                                              ? 'border-2 border-[var(--color-accent,#0891b2)] bg-cyan-50 text-slate-900 shadow-xs'
                                              : 'border-2 border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)]/20 shadow-[0_0_12px_var(--color-glow,rgba(6,182,212,0.25))]'
                                            : isBrutalist
                                            ? isLight
                                              ? 'border-2 border-black bg-amber-300 text-black shadow-[3px_3px_0px_#000]'
                                              : 'border-2 border-white bg-amber-400 text-black shadow-[3px_3px_0px_#fff]'
                                            : isLight
                                            ? 'bg-blue-50/80 border-blue-500 shadow-xs ring-1 ring-blue-400/50 text-slate-900'
                                            : 'bg-blue-600/15 border-blue-500 shadow-md ring-1 ring-blue-500/50 text-white'
                                          : isTui
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#059669)]/30 bg-white text-slate-700 opacity-70 hover:opacity-100'
                                            : 'border border-[var(--color-accent,#10b981)]/30 bg-black/60 opacity-60 hover:opacity-90'
                                          : isHud
                                          ? isLight
                                            ? 'border border-[var(--color-accent,#0891b2)]/30 bg-white text-slate-700 opacity-70 hover:opacity-100'
                                            : 'border border-[var(--color-accent,#06b6d4)]/30 bg-black/60 opacity-60 hover:opacity-90'
                                          : isBrutalist
                                          ? isLight
                                            ? 'border-2 border-black bg-white opacity-60 hover:opacity-100 shadow-[2px_2px_0px_#000]'
                                            : 'border-2 border-white bg-black opacity-60 hover:opacity-100 shadow-[2px_2px_0px_#fff]'
                                          : isLight
                                          ? 'bg-white border-slate-200 opacity-60 hover:opacity-100 shadow-xs'
                                          : 'bg-white/5 border-white/10 opacity-60 hover:opacity-100'
                                      }`}
                                    >
                                      <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                          <div className="flex items-center space-x-2">
                                            <div
                                              className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${
                                                isActive
                                                  ? isTui
                                                    ? isLight
                                                      ? 'bg-[var(--color-accent,#059669)] border-[var(--color-accent,#059669)] text-white'
                                                      : 'bg-[var(--color-accent,#10b981)] border-[var(--color-accent,#10b981)] text-black'
                                                    : isHud
                                                    ? isLight
                                                      ? 'bg-[var(--color-accent,#0891b2)] border-[var(--color-accent,#0891b2)] text-white'
                                                      : 'bg-[var(--color-accent,#06b6d4)] border-[var(--color-accent,#06b6d4)] text-black'
                                                    : 'bg-blue-600 border-blue-600 text-white'
                                                  : 'border-current/40 bg-transparent'
                                              }`}
                                            >
                                              {isActive && <Check size={12} strokeWidth={3} />}
                                            </div>
                                            <span className={`text-xs font-semibold ${typo.cardTitle}`}>{w.name}</span>
                                            {isActive && (
                                              <span className="text-[9px] font-mono font-bold px-1 py-0.2 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                                #{activeIdx + 1}
                                              </span>
                                            )}
                                          </div>

                                          {/* Reorder and Size Controls */}
                                          <div
                                            className="flex items-center space-x-1"
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            {/* Reorder Arrows */}
                                            {isActive && (
                                              <div className="flex items-center space-x-0.5 bg-black/10 dark:bg-white/10 p-0.5 rounded">
                                                <button
                                                  type="button"
                                                  title="Move widget up in sequence"
                                                  disabled={!canMoveUp}
                                                  onClick={() => moveF1Widget(w.id, 'up')}
                                                  className={`p-0.5 rounded text-[10px] ${
                                                    canMoveUp ? 'hover:bg-black/20 dark:hover:bg-white/20 cursor-pointer' : 'opacity-20 cursor-not-allowed'
                                                  }`}
                                                >
                                                  <ChevronUp size={11} />
                                                </button>
                                                <button
                                                  type="button"
                                                  title="Move widget down in sequence"
                                                  disabled={!canMoveDown}
                                                  onClick={() => moveF1Widget(w.id, 'down')}
                                                  className={`p-0.5 rounded text-[10px] ${
                                                    canMoveDown ? 'hover:bg-black/20 dark:hover:bg-white/20 cursor-pointer' : 'opacity-20 cursor-not-allowed'
                                                  }`}
                                                >
                                                  <ChevronDown size={11} />
                                                </button>
                                              </div>
                                            )}

                                            {/* Size Toggles [ S | M | L ] */}
                                            {((w.id === 'schedule' || w.id === 'standings' || w.id === 'news'
                                              ? ['compact', 'normal', 'large']
                                              : ['compact', 'normal']) as F1WidgetSize[]).map((sz) => {
                                              const isSzActive = currentSize === sz;
                                              return (
                                                <button
                                                  key={sz}
                                                  type="button"
                                                  title={`Set to ${sz}`}
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setF1WidgetSize(w.id, sz);
                                                  }}
                                                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                                                    isSzActive
                                                      ? 'bg-blue-600 text-white shadow-xs'
                                                      : 'bg-current/10 opacity-60 hover:opacity-100'
                                                  }`}
                                                >
                                                  {sz === 'compact' ? 'S' : sz === 'normal' ? 'M' : 'L'}
                                                </button>
                                              );
                                            })}
                                          </div>
                                        </div>
                                        <p className={`text-[11px] leading-relaxed opacity-75 pl-6 ${typo.subtitle}`}>
                                          {w.description}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ===================== SECTION 5: DISPLAY & HARDWARE ===================== */}
                        {sec.id === 'display' && (
                          <div className="space-y-4 text-xs">
                            {/* Dashboard Mode & Page Switcher */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <Layers size={15} style={{ color: 'var(--color-accent)' }} />
                                    <span>Active Dashboard View &amp; Mode</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Select which full-screen page to display, or rely on automatic time-and-event scheduling.
                                  </p>
                                </div>
                                <span className={getBadgeClass()}>
                                  {manualOverrideMode === null ? `Auto (${autoCalculatedMode})` : `Manual (${activeMode})`}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setManualOverrideMode(null)}
                                  className={`p-2.5 border rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer ${
                                    manualOverrideMode === null
                                      ? 'ring-2 ring-blue-500 bg-blue-500/15 border-blue-500/40 text-blue-400 font-bold'
                                      : isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-black/5' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                                  }`}
                                >
                                  <RotateCcw size={14} />
                                  <span className="text-xs">Auto Mode</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setManualOverrideMode('morning')}
                                  className={`p-2.5 border rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer ${
                                    activeMode === 'morning' && manualOverrideMode === 'morning'
                                      ? 'ring-2 ring-amber-500 bg-amber-500/15 border-amber-500/40 text-amber-400 font-bold'
                                      : isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-black/5' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                                  }`}
                                >
                                  <Sun size={14} className="text-amber-400" />
                                  <span className="text-xs">Morning View</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setManualOverrideMode('news')}
                                  className={`p-2.5 border rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer ${
                                    activeMode === 'news' && manualOverrideMode === 'news'
                                      ? 'ring-2 ring-cyan-500 bg-cyan-500/15 border-cyan-500/40 text-cyan-400 font-bold'
                                      : isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-black/5' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                                  }`}
                                >
                                  <Newspaper size={14} className="text-cyan-400" />
                                  <span className="text-xs">News Wire</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setManualOverrideMode('ambient')}
                                  className={`p-2.5 border rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer ${
                                    activeMode === 'ambient' && manualOverrideMode === 'ambient'
                                      ? 'ring-2 ring-emerald-500 bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-bold'
                                      : isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-black/5' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                                  }`}
                                >
                                  <Camera size={14} className="text-emerald-400" />
                                  <span className="text-xs">Ambient Gallery</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setManualOverrideMode('race')}
                                  className={`p-2.5 border rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer ${
                                    activeMode === 'race' && manualOverrideMode === 'race'
                                      ? 'ring-2 ring-red-500 bg-red-500/15 border-red-500/40 text-red-400 font-bold'
                                      : isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-black/5' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                                  }`}
                                >
                                  <Flame size={14} className="text-red-400" />
                                  <span className="text-xs">Race Weekend</span>
                                </button>

                                {media.state === 'playing' && (
                                  <button
                                    type="button"
                                    onClick={() => setManualOverrideMode('evening')}
                                    className={`p-2.5 border rounded-xl text-left transition-all flex items-center space-x-2 cursor-pointer ${
                                      activeMode === 'evening' && manualOverrideMode === 'evening'
                                        ? 'ring-2 ring-purple-500 bg-purple-500/15 border-purple-500/40 text-purple-400 font-bold'
                                        : isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-black/5' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
                                    }`}
                                  >
                                    <Moon size={14} className="text-purple-400" />
                                    <span className="text-xs">Now Playing</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Mobile Phone Remote Pairing Hub */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <Smartphone size={15} className="text-blue-400" />
                                    <span>Mobile Phone Remote Controller</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Scan QR code to control media, volume, pages, and themes wirelessly from your smartphone.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsPairingModalOpen(true)}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border flex items-center space-x-1.5 transition-all cursor-pointer ${
                                    isLight
                                      ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-sm'
                                      : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border-blue-500/40 shadow-sm'
                                  }`}
                                >
                                  <Smartphone size={13} />
                                  <span>Pair Phone</span>
                                  {connectedRemotesCount > 0 && (
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-1" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Simulate Formula 1 Race Weekend */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <Flame size={15} className="text-red-500" />
                                    <span>Simulate Formula 1 Race Weekend</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Force activate Race Weekend view and F1 telemetry anytime outside official Grand Prix dates.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsRaceWeekendSimulated(!isRaceWeekendSimulated)}
                                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${radiusSm} ${
                                    isRaceWeekendSimulated
                                      ? 'bg-red-600 text-white shadow-sm'
                                      : isLight
                                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                                  }`}
                                >
                                  {isRaceWeekendSimulated ? 'Simulation ON' : 'Off'}
                                </button>
                              </div>
                            </div>

                            {/* Fullscreen Kiosk Mode */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <Maximize2 size={15} style={{ color: 'var(--color-accent)' }} />
                                    <span>Fullscreen Kiosk Mode</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Expand dashboard to fill the entire screen, hiding the top header for wall displays. Press 'K' or 'Esc' to toggle.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={toggleKioskMode}
                                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${radiusSm} ${
                                    isKioskMode
                                      ? 'bg-emerald-600 text-white shadow-sm'
                                      : isLight
                                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                                  }`}
                                >
                                  {isKioskMode ? 'Kiosk ON' : 'Off'}
                                </button>
                              </div>
                            </div>

                            {/* Grid Layout Backup & Restore Panel */}
                            <div
                              className={`p-4 border space-y-3.5 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 flex items-center space-x-1.5 ${typo.cardTitle}`}>
                                    <FileDown size={15} style={{ color: 'var(--color-accent)' }} />
                                    <span>Grid Layout Backup &amp; Restore</span>
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Export your custom 12-column widget positions, active items, and card sizes to JSON or restore from an existing backup.
                                  </p>
                                </div>
                                <span className={getBadgeClass()}>JSON / Presets</span>
                              </div>

                              {/* Feedback Banner */}
                              {layoutBackupFeedback && (
                                <div
                                  className={`p-2 rounded-xl text-xs flex items-center space-x-2 border animate-in fade-in duration-200 ${
                                    layoutBackupFeedback.type === 'success'
                                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-medium'
                                      : 'bg-rose-500/15 border-rose-500/40 text-rose-400 font-medium'
                                  }`}
                                >
                                  {layoutBackupFeedback.type === 'success' ? (
                                    <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
                                  ) : (
                                    <AlertCircle size={14} className="shrink-0 text-rose-400" />
                                  )}
                                  <span>{layoutBackupFeedback.message}</span>
                                </div>
                              )}

                              <input
                                type="file"
                                ref={layoutFileInputRef}
                                onChange={handleSettingsFileImport}
                                accept=".json,application/json"
                                className="hidden"
                              />

                              {/* Action Row 1: File Export & Import */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-bold opacity-75 uppercase tracking-wider block">
                                    Export Backups (.json)
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        downloadLayoutBackup('all');
                                        showLayoutFeedback('success', 'Full dashboard layout exported to JSON.');
                                      }}
                                      className={`px-3 py-1.5 border text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-all ${radiusSm} ${
                                        isLight
                                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                                          : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                                      }`}
                                      title="Download complete layout backup (Morning + F1)"
                                    >
                                      <Download size={12} className="text-blue-400" />
                                      <span>All Grids</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        downloadLayoutBackup('morning');
                                        showLayoutFeedback('success', 'Morning Briefing layout exported to JSON.');
                                      }}
                                      className={`px-3 py-1.5 border text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-all ${radiusSm} ${
                                        isLight
                                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                                          : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                                      }`}
                                      title="Download Morning Briefing layout only"
                                    >
                                      <Download size={12} className="text-amber-400" />
                                      <span>Morning Only</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        downloadLayoutBackup('f1');
                                        showLayoutFeedback('success', 'F1 Race Weekend layout exported to JSON.');
                                      }}
                                      className={`px-3 py-1.5 border text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-all ${radiusSm} ${
                                        isLight
                                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                                          : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                                      }`}
                                      title="Download F1 layout only"
                                    >
                                      <Download size={12} className="text-red-400" />
                                      <span>F1 Only</span>
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-bold opacity-75 uppercase tracking-wider block">
                                    Restore from Backup File
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => layoutFileInputRef.current?.click()}
                                    className={`w-full p-2 border border-dashed text-xs font-semibold flex items-center justify-center space-x-2 cursor-pointer transition-all ${radiusSm} ${
                                      isLight
                                        ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-400 text-emerald-800'
                                        : 'bg-emerald-950/20 hover:bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                                    }`}
                                  >
                                    <Upload size={14} />
                                    <span>Upload &amp; Restore .JSON</span>
                                  </button>
                                </div>
                              </div>

                              {/* Action Row 2: Browser Local Snapshot & Factory Reset */}
                              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <div className="flex items-center space-x-2">
                                  <button
                                    type="button"
                                    onClick={handleSettingsSnapshotSave}
                                    className={`px-2.5 py-1 rounded border flex items-center space-x-1 font-mono transition-colors cursor-pointer ${
                                      isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700' : 'bg-white/10 hover:bg-white/15 border-white/15 text-gray-200'
                                    }`}
                                    title="Save current layout to browser quick snapshot"
                                  >
                                    <Save size={11} />
                                    <span>Save Quick Snapshot</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={handleSettingsSnapshotRestore}
                                    disabled={!snapshotTimestamp}
                                    className={`px-2.5 py-1 rounded border flex items-center space-x-1 font-mono transition-colors ${
                                      snapshotTimestamp
                                        ? isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 cursor-pointer' : 'bg-white/10 hover:bg-white/15 border-white/15 text-gray-200 cursor-pointer'
                                        : 'opacity-40 cursor-not-allowed border-transparent text-gray-500'
                                    }`}
                                    title="Restore quick snapshot from local storage"
                                  >
                                    <RotateCcw size={11} />
                                    <span>Restore Snapshot</span>
                                    {snapshotTimestamp && (
                                      <span className="text-[9px] opacity-60">
                                        ({new Date(snapshotTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                                      </span>
                                    )}
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleSettingsResetDefaults}
                                  className="text-[11px] underline text-gray-400 hover:text-white transition-colors cursor-pointer"
                                  title="Reset all layouts to factory slot definitions"
                                >
                                  Reset All to Factory Defaults
                                </button>
                              </div>
                            </div>

                            {/* Presentation Layout Option */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 ${typo.cardTitle}`}>
                                    Settings Presentation Layout
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Choose whether settings appears as a side drawer sliding in from the right or a centered floating panel.
                                  </p>
                                </div>
                                <span className={getBadgeClass()}>
                                  {settingsLayout}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-3 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setSettingsLayout('drawer')}
                                  className={`p-3.5 border text-left transition-all flex items-start space-x-3 cursor-pointer ${radiusLg} ${
                                    settingsLayout === 'drawer'
                                      ? isTui
                                        ? isLight
                                          ? 'border-2 border-[var(--color-accent,#059669)] bg-emerald-50 text-slate-900 shadow-sm'
                                          : 'border-2 border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/20 shadow-[0_0_15px_var(--color-glow,rgba(16,185,129,0.3))]'
                                        : isHud
                                        ? isLight
                                          ? 'border-2 border-[var(--color-accent,#0891b2)] bg-cyan-50 text-slate-900 shadow-sm'
                                          : 'border-2 border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)]/20 shadow-[0_0_15px_var(--color-glow,rgba(6,182,212,0.3))]'
                                        : isBrutalist
                                        ? isLight
                                          ? 'border-2 border-black bg-amber-300 text-black shadow-[3px_3px_0px_#000]'
                                          : 'border-2 border-white bg-amber-400 text-black shadow-[3px_3px_0px_#fff]'
                                        : isLight
                                        ? 'bg-blue-50 border-blue-500 shadow-xs ring-1 ring-blue-400/50 text-slate-900'
                                        : 'bg-blue-600/15 border-blue-500 shadow-lg ring-1 ring-blue-500/50 text-white'
                                      : isTui
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#059669)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#059669)]'
                                        : 'border border-[var(--color-accent,#10b981)]/30 bg-black/60'
                                      : isHud
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#0891b2)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#0891b2)]'
                                        : 'border border-[var(--color-accent,#06b6d4)]/30 bg-black/60'
                                      : isBrutalist
                                      ? isLight
                                        ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                        : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                      : isLight
                                      ? 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 shadow-xs'
                                      : 'bg-white/5 border-white/10 hover:border-white/20 text-gray-300'
                                  }`}
                                >
                                  <PanelRight size={20} className="mt-0.5" />
                                  <div>
                                    <div className={`text-xs ${typo.cardTitle}`}>
                                      Right Drawer (Default)
                                    </div>
                                    <div className={`text-[11px] mt-0.5 leading-relaxed opacity-75 ${typo.subtitle}`}>
                                      Full-height side panel anchored to the right edge with smooth slide-in.
                                    </div>
                                  </div>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSettingsLayout('modal')}
                                  className={`p-3.5 border text-left transition-all flex items-start space-x-3 cursor-pointer ${radiusLg} ${
                                    settingsLayout === 'modal'
                                      ? isTui
                                        ? isLight
                                          ? 'border-2 border-[var(--color-accent,#059669)] bg-emerald-50 text-slate-900 shadow-sm'
                                          : 'border-2 border-[var(--color-accent,#10b981)] bg-[var(--color-accent,#10b981)]/20 shadow-[0_0_15px_var(--color-glow,rgba(16,185,129,0.3))]'
                                        : isHud
                                        ? isLight
                                          ? 'border-2 border-[var(--color-accent,#0891b2)] bg-cyan-50 text-slate-900 shadow-sm'
                                          : 'border-2 border-[var(--color-accent,#06b6d4)] bg-[var(--color-accent,#06b6d4)]/20 shadow-[0_0_15px_var(--color-glow,rgba(6,182,212,0.3))]'
                                        : isBrutalist
                                        ? isLight
                                          ? 'border-2 border-black bg-amber-300 text-black shadow-[3px_3px_0px_#000]'
                                          : 'border-2 border-white bg-amber-400 text-black shadow-[3px_3px_0px_#fff]'
                                        : isLight
                                        ? 'bg-blue-50 border-blue-500 shadow-xs ring-1 ring-blue-400/50 text-slate-900'
                                        : 'bg-blue-600/15 border-blue-500 shadow-lg ring-1 ring-blue-500/50 text-white'
                                      : isTui
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#059669)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#059669)]'
                                        : 'border border-[var(--color-accent,#10b981)]/30 bg-black/60'
                                      : isHud
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#0891b2)]/30 bg-white text-slate-700 hover:border-[var(--color-accent,#0891b2)]'
                                        : 'border border-[var(--color-accent,#06b6d4)]/30 bg-black/60'
                                      : isBrutalist
                                      ? isLight
                                        ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                        : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                      : isLight
                                      ? 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 shadow-xs'
                                      : 'bg-white/5 border-white/10 hover:border-white/20 text-gray-300'
                                  }`}
                                >
                                  <AppWindow size={20} className="mt-0.5" />
                                  <div>
                                    <div className={`text-xs ${typo.cardTitle}`}>
                                      Floating Panel
                                    </div>
                                    <div className={`text-[11px] mt-0.5 leading-relaxed opacity-75 ${typo.subtitle}`}>
                                      Centered modal dialogue window with backdrop blur.
                                    </div>
                                  </div>
                                </button>
                              </div>
                            </div>

                            {/* Morning Mode Scrolling Index Points Ticker Toggle */}
                            <div
                              className={`p-4 border space-y-3 ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 ${typo.cardTitle}`}>
                                    Morning Scrolling Index Points Ticker
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Show or hide the continuous horizontal scrolling ticker at the bottom of Morning View. Press &apos;I&apos; to toggle anytime.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={toggleMorningFinanceTicker}
                                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${radiusSm} ${
                                    showMorningFinanceTicker
                                      ? isTui
                                        ? isLight
                                          ? 'bg-[var(--color-accent,#059669)] text-white'
                                          : 'bg-[var(--color-accent,#10b981)] text-black'
                                        : isHud
                                        ? isLight
                                          ? 'bg-[var(--color-accent,#0891b2)] text-white'
                                          : 'bg-[var(--color-accent,#06b6d4)] text-black'
                                        : isBrutalist
                                        ? 'bg-amber-400 text-black border-2 border-black shadow-[2px_2px_0px_#000]'
                                        : 'bg-emerald-600 text-white shadow-sm'
                                      : isTui
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#059669)]/40 text-slate-600 bg-white'
                                        : 'border border-[var(--color-accent,#10b981)]/40 text-[var(--color-accent,#10b981)]/60'
                                      : isHud
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#0891b2)]/40 text-slate-600 bg-white'
                                        : 'border border-[var(--color-accent,#06b6d4)]/40 text-[var(--color-accent,#06b6d4)]/60'
                                      : isBrutalist
                                      ? 'bg-neutral-200 text-neutral-600 border-2 border-black'
                                      : isLight
                                      ? 'bg-slate-200 text-slate-600'
                                      : 'bg-white/10 text-slate-400'
                                  }`}
                                >
                                  {showMorningFinanceTicker ? 'Enabled' : 'Disabled'}
                                </button>
                              </div>
                            </div>

                            <div
                              className={`p-4 border ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className={`text-sm mb-0.5 ${typo.cardTitle}`}>
                                    Low-Power Hardware Mode
                                  </h4>
                                  <p className={typo.subtitle}>
                                    Disables heavy backdrop blurs, large blur shadows, and continuous decorative animations for smooth performance on Raspberry Pi or low-spec boards.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={toggleLowPowerMode}
                                  className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${radiusSm} ${
                                    lowPowerMode
                                      ? isTui
                                        ? isLight
                                          ? 'bg-[var(--color-accent,#059669)] text-white'
                                          : 'bg-[var(--color-accent,#10b981)] text-black'
                                        : isHud
                                        ? isLight
                                          ? 'bg-[var(--color-accent,#0891b2)] text-white'
                                          : 'bg-[var(--color-accent,#06b6d4)] text-black'
                                        : isBrutalist
                                        ? 'bg-amber-400 text-black border-2 border-black shadow-[2px_2px_0px_#000]'
                                        : 'bg-emerald-600 text-white shadow-sm'
                                      : isTui
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#059669)]/40 text-slate-600 bg-white'
                                        : 'border border-[var(--color-accent,#10b981)]/40 text-[var(--color-accent,#10b981)]/60'
                                      : isHud
                                      ? isLight
                                        ? 'border border-[var(--color-accent,#0891b2)]/40 text-slate-600 bg-white'
                                        : 'border border-[var(--color-accent,#06b6d4)]/40 text-[var(--color-accent,#06b6d4)]/60'
                                      : isBrutalist
                                      ? 'bg-neutral-200 text-neutral-600 border-2 border-black'
                                      : isLight
                                      ? 'bg-slate-200 text-slate-600'
                                      : 'bg-white/10 text-slate-400'
                                  }`}
                                >
                                  {lowPowerMode ? 'Enabled' : 'Disabled'}
                                </button>
                              </div>
                            </div>

                            <div
                              className={`p-4 border ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <h4 className={`text-sm mb-1 ${typo.cardTitle}`}>
                                Kiosk Hardware Specifications
                              </h4>
                              <p className={`leading-relaxed opacity-75 ${typo.subtitle}`}>
                                Display target: Full HD (1920x1080) at 100% DPI scale.
                                Auto-sleep: Screen sleeps between 00:00 and 06:00 IST via DPMS or smart plug.
                              </p>
                            </div>

                            <div
                              className={`p-4 border ${radiusMd} ${
                                isTui
                                  ? isLight
                                    ? 'border-[var(--color-accent,#059669)]/40 bg-white'
                                    : 'border-[var(--color-accent,#10b981)]/40 bg-black/60'
                                  : isHud
                                  ? isLight
                                    ? 'border-[var(--color-accent,#0891b2)]/40 bg-white'
                                    : 'border-[var(--color-accent,#06b6d4)]/40 bg-black/60'
                                  : isBrutalist
                                  ? isLight
                                    ? 'border-2 border-black bg-white shadow-[2px_2px_0px_#000]'
                                    : 'border-2 border-white bg-black shadow-[2px_2px_0px_#fff]'
                                  : isLight
                                  ? 'bg-white border-slate-200 shadow-xs'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <h4 className={`text-sm mb-2 ${typo.cardTitle}`}>
                                Chromium Kiosk Flags
                              </h4>
                              <pre
                                className={`p-3 text-[11px] overflow-x-auto border ${radiusSm} ${
                                  isEink
                                    ? 'font-serif bg-[#f5f2eb] border-stone-800 text-stone-900'
                                    : isTui
                                    ? isLight
                                      ? 'font-mono bg-emerald-50/60 border-[var(--color-accent,#059669)]/50 text-slate-900'
                                      : 'font-mono bg-black border-[var(--color-accent,#10b981)]/60 text-[var(--color-accent,#10b981)]'
                                    : isHud
                                    ? isLight
                                      ? 'font-mono bg-cyan-50/60 border-[var(--color-accent,#0891b2)]/50 text-slate-900'
                                      : 'font-mono bg-black/80 border-[var(--color-accent,#06b6d4)]/50 text-[#e0f2fe]'
                                    : isBrutalist
                                    ? 'font-mono bg-neutral-100 border-2 border-black text-black font-bold'
                                    : isLight
                                    ? 'font-mono bg-slate-100 border-slate-200 text-slate-800'
                                    : 'font-mono bg-black/60 border-white/10 text-gray-300'
                                }`}
                              >
{`chromium-browser \\
  --noerrdialogs \\
  --disable-infobars \\
  --kiosk \\
  --disable-pinch \\
  --overscroll-history-navigation=0 \\
  http://localhost:3000`}
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

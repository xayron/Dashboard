import React, { Suspense } from 'react';
import { DashboardProvider, useDashboard } from './state/DashboardContext';

function lazyNamed<T extends React.ComponentType<any>, M extends Record<string, any>>(
  loader: () => Promise<M>,
  exportName: keyof M
): React.LazyExoticComponent<T> {
  return React.lazy(() => loader().then((m) => ({ default: m[exportName] as T })));
}

// 1. Modern Glass Components
const StatusHeader = lazyNamed(() => import('./components/common/StatusHeader'), 'StatusHeader');
const AmbientMode = lazyNamed(() => import('./components/modes/AmbientMode'), 'AmbientMode');
const MorningMode = lazyNamed(() => import('./components/modes/MorningMode'), 'MorningMode');
const EveningMode = lazyNamed(() => import('./components/modes/EveningMode'), 'EveningMode');
const RaceWeekendMode = lazyNamed(() => import('./components/modes/RaceWeekendMode'), 'RaceWeekendMode');
const FinanceTicker = lazyNamed(() => import('./components/common/FinanceTicker'), 'FinanceTicker');

// 2. Retro TUI Components
const TuiHeader = lazyNamed(() => import('./components/tui/TuiHeader'), 'TuiHeader');
const TuiMorningMode = lazyNamed(() => import('./components/tui/TuiMorningMode'), 'TuiMorningMode');
const TuiEveningMode = lazyNamed(() => import('./components/tui/TuiEveningMode'), 'TuiEveningMode');
const TuiRaceWeekendMode = lazyNamed(() => import('./components/tui/TuiRaceWeekendMode'), 'TuiRaceWeekendMode');
const TuiAmbientMode = lazyNamed(() => import('./components/tui/TuiAmbientMode'), 'TuiAmbientMode');
const TuiFinanceTicker = lazyNamed(() => import('./components/tui/TuiFinanceTicker'), 'TuiFinanceTicker');

// 3. Neo-Brutalist Components
const BrutalistHeader = lazyNamed(() => import('./components/brutalist/BrutalistHeader'), 'BrutalistHeader');
const BrutalistMorningMode = lazyNamed(() => import('./components/brutalist/BrutalistMorningMode'), 'BrutalistMorningMode');
const BrutalistEveningMode = lazyNamed(() => import('./components/brutalist/BrutalistEveningMode'), 'BrutalistEveningMode');
const BrutalistRaceWeekendMode = lazyNamed(() => import('./components/brutalist/BrutalistRaceWeekendMode'), 'BrutalistRaceWeekendMode');
const BrutalistAmbientMode = lazyNamed(() => import('./components/brutalist/BrutalistAmbientMode'), 'BrutalistAmbientMode');
const BrutalistFinanceTicker = lazyNamed(() => import('./components/brutalist/BrutalistFinanceTicker'), 'BrutalistFinanceTicker');

// 4. Swiss Minimal Components
const MinimalHeader = lazyNamed(() => import('./components/minimal/MinimalHeader'), 'MinimalHeader');
const MinimalMorningMode = lazyNamed(() => import('./components/minimal/MinimalMorningMode'), 'MinimalMorningMode');
const MinimalEveningMode = lazyNamed(() => import('./components/minimal/MinimalEveningMode'), 'MinimalEveningMode');
const MinimalRaceWeekendMode = lazyNamed(() => import('./components/minimal/MinimalRaceWeekendMode'), 'MinimalRaceWeekendMode');
const MinimalAmbientMode = lazyNamed(() => import('./components/minimal/MinimalAmbientMode'), 'MinimalAmbientMode');
const MinimalFinanceTicker = lazyNamed(() => import('./components/minimal/MinimalFinanceTicker'), 'MinimalFinanceTicker');

// 5. Cyber HUD Components
const HudHeader = lazyNamed(() => import('./components/hud/HudHeader'), 'HudHeader');
const HudMorningMode = lazyNamed(() => import('./components/hud/HudMorningMode'), 'HudMorningMode');
const HudEveningMode = lazyNamed(() => import('./components/hud/HudEveningMode'), 'HudEveningMode');
const HudRaceWeekendMode = lazyNamed(() => import('./components/hud/HudRaceWeekendMode'), 'HudRaceWeekendMode');
const HudAmbientMode = lazyNamed(() => import('./components/hud/HudAmbientMode'), 'HudAmbientMode');
const HudFinanceTicker = lazyNamed(() => import('./components/hud/HudFinanceTicker'), 'HudFinanceTicker');

// 6. Paper & Ink (E-Ink) Components
const EinkHeader = lazyNamed(() => import('./components/eink/EinkHeader'), 'EinkHeader');
const EinkMorningMode = lazyNamed(() => import('./components/eink/EinkMorningMode'), 'EinkMorningMode');
const EinkEveningMode = lazyNamed(() => import('./components/eink/EinkEveningMode'), 'EinkEveningMode');
const EinkRaceWeekendMode = lazyNamed(() => import('./components/eink/EinkRaceWeekendMode'), 'EinkRaceWeekendMode');
const EinkAmbientMode = lazyNamed(() => import('./components/eink/EinkAmbientMode'), 'EinkAmbientMode');
const EinkFinanceTicker = lazyNamed(() => import('./components/eink/EinkFinanceTicker'), 'EinkFinanceTicker');

// 7. 80s Synthwave Components
const RetrowaveHeader = lazyNamed(() => import('./components/retrowave/RetrowaveHeader'), 'RetrowaveHeader');
const RetrowaveMorningMode = lazyNamed(() => import('./components/retrowave/RetrowaveMorningMode'), 'RetrowaveMorningMode');
const RetrowaveEveningMode = lazyNamed(() => import('./components/retrowave/RetrowaveEveningMode'), 'RetrowaveEveningMode');
const RetrowaveRaceWeekendMode = lazyNamed(() => import('./components/retrowave/RetrowaveRaceWeekendMode'), 'RetrowaveRaceWeekendMode');
const RetrowaveAmbientMode = lazyNamed(() => import('./components/retrowave/RetrowaveAmbientMode'), 'RetrowaveAmbientMode');
const RetrowaveFinanceTicker = lazyNamed(() => import('./components/retrowave/RetrowaveFinanceTicker'), 'RetrowaveFinanceTicker');

// 8. Soft Neumorphic Components
const NeumorphicHeader = lazyNamed(() => import('./components/neumorphic/NeumorphicHeader'), 'NeumorphicHeader');
const NeumorphicMorningMode = lazyNamed(() => import('./components/neumorphic/NeumorphicMorningMode'), 'NeumorphicMorningMode');
const NeumorphicEveningMode = lazyNamed(() => import('./components/neumorphic/NeumorphicEveningMode'), 'NeumorphicEveningMode');
const NeumorphicRaceWeekendMode = lazyNamed(() => import('./components/neumorphic/NeumorphicRaceWeekendMode'), 'NeumorphicRaceWeekendMode');
const NeumorphicAmbientMode = lazyNamed(() => import('./components/neumorphic/NeumorphicAmbientMode'), 'NeumorphicAmbientMode');
const NeumorphicFinanceTicker = lazyNamed(() => import('./components/neumorphic/NeumorphicFinanceTicker'), 'NeumorphicFinanceTicker');

// 9. Obsidian Intelligence Components
const ObsidianHeader = lazyNamed(() => import('./components/obsidian/ObsidianHeader'), 'ObsidianHeader');
const ObsidianMorningMode = lazyNamed(() => import('./components/obsidian/ObsidianMorningMode'), 'ObsidianMorningMode');
const ObsidianEveningMode = lazyNamed(() => import('./components/obsidian/ObsidianEveningMode'), 'ObsidianEveningMode');
const ObsidianRaceWeekendMode = lazyNamed(() => import('./components/obsidian/ObsidianRaceWeekendMode'), 'ObsidianRaceWeekendMode');
const ObsidianAmbientMode = lazyNamed(() => import('./components/obsidian/ObsidianAmbientMode'), 'ObsidianAmbientMode');
const ObsidianFinanceTicker = lazyNamed(() => import('./components/obsidian/ObsidianFinanceTicker'), 'ObsidianFinanceTicker');

// 10. Andhbhakt Civic Transparency Components
const CivicHeader = lazyNamed(() => import('./components/civic/CivicHeader'), 'CivicHeader');
const CivicMorningMode = lazyNamed(() => import('./components/civic/CivicMorningMode'), 'CivicMorningMode');
const CivicEveningMode = lazyNamed(() => import('./components/civic/CivicEveningMode'), 'CivicEveningMode');
const CivicRaceWeekendMode = lazyNamed(() => import('./components/civic/CivicRaceWeekendMode'), 'CivicRaceWeekendMode');
const CivicAmbientMode = lazyNamed(() => import('./components/civic/CivicAmbientMode'), 'CivicAmbientMode');
const CivicFinanceTicker = lazyNamed(() => import('./components/civic/CivicFinanceTicker'), 'CivicFinanceTicker');

// Global Kiosk Controls & Settings
const CarouselIndicator = lazyNamed(() => import('./components/kiosk/CarouselIndicator'), 'CarouselIndicator');
const SettingsModal = lazyNamed(() => import('./components/settings/SettingsModal'), 'SettingsModal');
const PairingModal = lazyNamed(() => import('./components/kiosk/PairingModal'), 'PairingModal');
const NewsModal = lazyNamed(() => import('./components/news/NewsModal'), 'NewsModal');
const NewsMode = lazyNamed(() => import('./components/modes/NewsMode'), 'NewsMode');

class SettingsErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('SettingsErrorBoundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md">
          <div className="max-w-md w-full p-6 rounded-2xl bg-slate-900 border border-red-500/50 shadow-2xl text-white space-y-3">
            <h3 className="text-sm font-bold text-red-400">Settings Error Encountered</h3>
            <p className="text-xs text-gray-300">
              {this.state.error?.message || 'An unexpected rendering error occurred in the settings panel.'}
            </p>
            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold"
              >
                Retry
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-300"
              >
                Reload Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const DashboardContent: React.FC = () => {
  const {
    activeMode,
    uiStyle,
    theme,
    colorMode,
    media,
    showMorningFinanceTicker,
    lowPowerMode,
    isKioskMode,
    isKioskBarVisible,
    isSettingsOpen,
    isNewsOpen,
    isPairingModalOpen,
  } = useDashboard();
  const isLight = colorMode === 'light';
  const isPlaying = media.state === 'playing';
  const effectiveMode = (activeMode === 'evening' && !isPlaying) ? 'ambient' : activeMode;

  const renderActiveMode = () => {
    if (effectiveMode === 'news') {
      return <NewsMode />;
    }

    switch (uiStyle) {
      case 'tui':
        switch (effectiveMode) {
          case 'race':
            return <TuiRaceWeekendMode />;
          case 'evening':
            return <TuiEveningMode />;
          case 'morning':
            return <TuiMorningMode />;
          case 'ambient':
          default:
            return <TuiAmbientMode />;
        }

      case 'brutalist':
        switch (effectiveMode) {
          case 'race':
            return <BrutalistRaceWeekendMode />;
          case 'evening':
            return <BrutalistEveningMode />;
          case 'morning':
            return <BrutalistMorningMode />;
          case 'ambient':
          default:
            return <BrutalistAmbientMode />;
        }

      case 'minimal':
        switch (effectiveMode) {
          case 'race':
            return <MinimalRaceWeekendMode />;
          case 'evening':
            return <MinimalEveningMode />;
          case 'morning':
            return <MinimalMorningMode />;
          case 'ambient':
          default:
            return <MinimalAmbientMode />;
        }

      case 'hud':
        switch (effectiveMode) {
          case 'race':
            return <HudRaceWeekendMode />;
          case 'evening':
            return <HudEveningMode />;
          case 'morning':
            return <HudMorningMode />;
          case 'ambient':
          default:
            return <HudAmbientMode />;
        }

      case 'eink':
        switch (effectiveMode) {
          case 'race':
            return <EinkRaceWeekendMode />;
          case 'evening':
            return <EinkEveningMode />;
          case 'morning':
            return <EinkMorningMode />;
          case 'ambient':
          default:
            return <EinkAmbientMode />;
        }

      case 'retrowave':
        switch (effectiveMode) {
          case 'race':
            return <RetrowaveRaceWeekendMode />;
          case 'evening':
            return <RetrowaveEveningMode />;
          case 'morning':
            return <RetrowaveMorningMode />;
          case 'ambient':
          default:
            return <RetrowaveAmbientMode />;
        }

      case 'neumorphic':
        switch (effectiveMode) {
          case 'race':
            return <NeumorphicRaceWeekendMode />;
          case 'evening':
            return <NeumorphicEveningMode />;
          case 'morning':
            return <NeumorphicMorningMode />;
          case 'ambient':
          default:
            return <NeumorphicAmbientMode />;
        }

      case 'obsidian':
        switch (effectiveMode) {
          case 'race':
            return <ObsidianRaceWeekendMode />;
          case 'evening':
            return <ObsidianEveningMode />;
          case 'morning':
            return <ObsidianMorningMode />;
          case 'ambient':
          default:
            return <ObsidianAmbientMode />;
        }

      case 'civic':
        switch (effectiveMode) {
          case 'race':
            return <CivicRaceWeekendMode />;
          case 'evening':
            return <CivicEveningMode />;
          case 'morning':
            return <CivicMorningMode />;
          case 'ambient':
          default:
            return <CivicAmbientMode />;
        }

      case 'modern':
      default:
        switch (effectiveMode) {
          case 'race':
            return <RaceWeekendMode />;
          case 'evening':
            return <EveningMode />;
          case 'morning':
            return <MorningMode />;
          case 'ambient':
          default:
            return <AmbientMode />;
        }
    }
  };

  const renderHeader = () => {
    switch (uiStyle) {
      case 'tui':
        return <TuiHeader />;
      case 'brutalist':
        return <BrutalistHeader />;
      case 'minimal':
        return <MinimalHeader />;
      case 'hud':
        return <HudHeader />;
      case 'eink':
        return <EinkHeader />;
      case 'retrowave':
        return <RetrowaveHeader />;
      case 'neumorphic':
        return <NeumorphicHeader />;
      case 'obsidian':
        return <ObsidianHeader />;
      case 'civic':
        return <CivicHeader />;
      case 'modern':
      default:
        return <StatusHeader />;
    }
  };

  const renderFinanceTicker = () => {
    // Scrolling index points ticker removed from Race Weekend and other non-morning modes.
    // In Morning mode, it is an optional widget controlled by user preference.
    if (activeMode !== 'morning' || !showMorningFinanceTicker) return null;

    switch (uiStyle) {
      case 'tui':
        return <TuiFinanceTicker />;
      case 'brutalist':
        return <BrutalistFinanceTicker />;
      case 'minimal':
        return <MinimalFinanceTicker />;
      case 'hud':
        return <HudFinanceTicker />;
      case 'eink':
        return <EinkFinanceTicker />;
      case 'retrowave':
        return <RetrowaveFinanceTicker />;
      case 'neumorphic':
        return <NeumorphicFinanceTicker />;
      case 'obsidian':
        return <ObsidianFinanceTicker />;
      case 'civic':
        return <CivicFinanceTicker />;
      case 'modern':
      default:
        return <FinanceTicker mode="ticker" />;
    }
  };

  // Background styling per design style and color mode
  const getBackgroundStyle = () => {
    if (isLight) {
      switch (uiStyle) {
        case 'eink':
          return { backgroundColor: '#f5f2eb' };
        case 'neumorphic':
          return { backgroundColor: '#e2e8f0' };
        case 'brutalist':
          return { backgroundColor: '#ffffff' };
        case 'civic':
        case 'tui':
        case 'hud':
        case 'minimal':
        case 'retrowave':
        case 'obsidian':
        case 'modern':
        default:
          return { backgroundColor: 'var(--color-bg-base, #f8fafc)' };
      }
    }

    // Dark Mode
    switch (uiStyle) {
      case 'eink':
        return { backgroundColor: '#1c1917' };
      case 'neumorphic':
        return { backgroundColor: '#14171c' };
      case 'brutalist':
        return { backgroundColor: '#000000' };
      case 'civic':
      case 'tui':
      case 'minimal':
      case 'hud':
      case 'retrowave':
      case 'obsidian':
      case 'modern':
      default:
        return { backgroundColor: 'var(--color-bg-base, #030712)' };
    }
  };

  const getFontClass = () => {
    if (uiStyle === 'tui' || uiStyle === 'hud') return 'font-mono';
    if (uiStyle === 'eink') return 'font-serif';
    return 'font-sans';
  };

  return (
    <div
      data-theme={theme}
      data-style={uiStyle}
      data-color-mode={colorMode}
      data-low-power={lowPowerMode ? 'true' : 'false'}
      style={getBackgroundStyle()}
      className={`relative w-full h-full max-w-full overflow-hidden ${
        isLight ? 'text-slate-900' : 'text-white'
      } flex flex-col select-none transition-colors duration-500 ${getFontClass()}`}
    >
      {/* Background ambient radial highlight */}
      <div
        className="absolute inset-0 pointer-events-none z-0 transition-all duration-700 opacity-90"
        style={{ backgroundImage: 'var(--bg-radial)' }}
      />

      {/* Top Status Header - Hidden in Kiosk Mode */}
      {!isKioskMode && (
        <Suspense fallback={<div className="h-12 shrink-0" />}>
          {renderHeader()}
        </Suspense>
      )}

      {/* Main Mode View Container */}
      <main className="relative flex-1 w-full min-h-0 overflow-hidden transition-all duration-500 ease-in-out">
        <Suspense fallback={<div className="w-full h-full" />}>
          {renderActiveMode()}
        </Suspense>
      </main>

      {/* Optional Bottom Financial Strip in Morning Mode (Removed from Race Weekend) */}
      <Suspense fallback={null}>
        {renderFinanceTicker()}
      </Suspense>

      {/* Bottom Page Carousel Indicator */}
      {!isKioskMode && isKioskBarVisible && (
        <Suspense fallback={null}>
          <CarouselIndicator />
        </Suspense>
      )}

      {/* Settings Modal with Error Boundary (mounted only when open) */}
      {isSettingsOpen && (
        <SettingsErrorBoundary>
          <Suspense fallback={null}>
            <SettingsModal />
          </Suspense>
        </SettingsErrorBoundary>
      )}

      {/* Top News Headlines Modal (mounted only when open) */}
      {isNewsOpen && (
        <Suspense fallback={null}>
          <NewsModal />
        </Suspense>
      )}

      {/* Phone Remote Pairing Modal (mounted only when open) */}
      {isPairingModalOpen && (
        <Suspense fallback={null}>
          <PairingModal />
        </Suspense>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
};

export default App;

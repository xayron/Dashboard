import React from 'react';
import { useDashboard } from '../../state/DashboardContext';
import { ClockWidget } from '../common/ClockWidget';
import { WeatherWidget } from '../common/WeatherWidget';
import { AudioBanner } from '../common/AudioBanner';
import { PhotoStack } from '../ambient/PhotoStack';

export const AmbientMode: React.FC = () => {
  const { currentPhoto, photoProgress, media, colorMode, lowPowerMode } = useDashboard();
  const isLight = colorMode === 'light';
  const { orientation, url } = currentPhoto;

  const isPortrait = orientation === 'portrait';
  const isStandard = orientation === 'standard';

  return (
    <div className={`relative w-full h-full flex flex-col justify-between overflow-hidden select-none transition-colors duration-300 ${
      isLight ? 'bg-slate-100 text-slate-900' : 'bg-black text-white'
    }`}>
      {/* 1. BACKGROUND / WINGS RENDERING ENGINE (skipped in low-power mode to avoid GPU texture bloat) */}
      {lowPowerMode ? (
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background: isLight
              ? 'radial-gradient(circle at 50% 45%, rgba(148,163,184,0.2) 0%, #f1f5f9 75%)'
              : 'radial-gradient(circle at 50% 45%, rgba(30,41,59,0.55) 0%, #030712 75%)',
          }}
        />
      ) : isPortrait ? (
        /* Portrait Mode: Dual-Blur Wings Backdrop */
        <div className="absolute inset-0 z-0 flex pointer-events-none overflow-hidden">
          {/* Left Wing (blurred, darkened) */}
          <div
            className={`w-1/2 h-full bg-cover bg-center transform scale-110 filter blur-[40px] transition-opacity duration-700 ease-in-out ${
              isLight ? 'brightness-[0.8] contrast-105 opacity-30' : 'brightness-[0.38] contrast-125'
            }`}
            style={{ backgroundImage: `url(${url})` }}
          />
          {/* Right Wing (blurred, darkened, slightly mirrored) */}
          <div
            className={`w-1/2 h-full bg-cover bg-center transform scale-110 -scale-x-100 filter blur-[40px] transition-opacity duration-700 ease-in-out ${
              isLight ? 'brightness-[0.8] contrast-105 opacity-30' : 'brightness-[0.38] contrast-125'
            }`}
            style={{ backgroundImage: `url(${url})` }}
          />
          {/* Subtle vignette gradient */}
          <div className={`absolute inset-0 ${
            isLight
              ? 'bg-gradient-to-t from-slate-100/80 via-transparent to-slate-100/50'
              : 'bg-gradient-to-t from-black/60 via-transparent to-black/40'
          }`} />
        </div>
      ) : isStandard ? (
        /* Standard / Squarish Mode: Mild blur backdrop */
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div
            className={`w-full h-full bg-cover bg-center transform scale-105 filter blur-[30px] transition-opacity duration-700 ease-in-out ${
              isLight ? 'brightness-[0.8] opacity-35' : 'brightness-[0.4]'
            }`}
            style={{ backgroundImage: `url(${url})` }}
          />
          <div className={`absolute inset-0 ${isLight ? 'bg-white/30' : 'bg-black/30'}`} />
        </div>
      ) : (
        /* Landscape Mode: Blurred ambient backdrop and subtle gradient */
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div
            className={`w-full h-full bg-cover bg-center transform scale-110 filter blur-[35px] transition-opacity duration-700 ease-in-out ${
              isLight ? 'brightness-[0.8] contrast-105 opacity-35' : 'brightness-[0.35] contrast-110'
            }`}
            style={{ backgroundImage: `url(${url})` }}
          />
          <div className={`absolute inset-0 z-10 ${
            isLight
              ? 'bg-gradient-to-t from-slate-100/80 via-transparent to-slate-100/40'
              : 'bg-gradient-to-t from-black/60 via-transparent to-black/30'
          }`} />
        </div>
      )}

      {/* 2. PHOTO STACK RENDERING ENGINE (Interactive Multi-Layer Physical Photo Deck) */}
      <div className="absolute inset-0 z-10 flex items-center justify-center p-1 sm:p-2 md:p-3 pointer-events-auto">
        <PhotoStack isLight={isLight} uiStyle="modern" />
      </div>

      {/* 3. DYNAMIC UI WIDGET OVERLAYS */}
      <div className="relative z-20 w-full h-full flex flex-col justify-between p-3 sm:p-4 lg:p-6 xl:p-10 pointer-events-none">
        {/* Top Section: Clock & Weather */}
        <div className="flex justify-between items-start gap-3">
          <div className="glass-panel p-3 lg:p-5 xl:p-6 rounded-2xl lg:rounded-3xl shadow-2xl pointer-events-auto max-w-[220px] lg:max-w-xs xl:max-w-md">
            <ClockWidget size="normal" showSeconds={true} showDate={true} />
          </div>

          <div className="pointer-events-auto max-w-[240px] lg:max-w-xs xl:max-w-sm">
            <WeatherWidget layout="compact" />
          </div>
        </div>

        {/* Bottom Section: Media Audio Banner if playing */}
        <div className="flex justify-between items-end pb-3">
          {media.state === 'playing' ? (
            <div className="pointer-events-auto max-w-md">
              <AudioBanner />
            </div>
          ) : (
            <div />
          )}
        </div>
      </div>

      {/* 4. 15-SECOND TIMER BAR */}
      <div className="absolute inset-x-0 bottom-0 z-30 pointer-events-none">
        <div className={`w-full h-1 overflow-hidden ${isLight ? 'bg-black/10' : 'bg-white/10'}`}>
          <div
            className={`w-full h-full origin-left ${photoProgress > 0 ? 'transition-transform duration-1000 ease-linear' : ''}`}
            style={{
              transform: `scaleX(${photoProgress / 100})`,
              backgroundColor: 'var(--color-accent, #38bdf8)',
              boxShadow: isLight ? 'none' : '0 0 8px var(--color-glow, rgba(56,189,248,0.5))',
            }}
          />
        </div>
      </div>
    </div>
  );
};

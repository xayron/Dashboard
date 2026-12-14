import type { F1WidgetId, F1WidgetSize, UIStyle } from '../types/dashboard';

export interface UIStyleInfo {
  id: UIStyle;
  name: string;
  tagline: string;
  description: string;
}

export const UI_STYLES: UIStyleInfo[] = [
  {
    id: 'modern',
    name: 'Modern Glass',
    tagline: 'Glassmorphism & Depth',
    description: 'Translucent frosted glass panels with dynamic ambient glow and smooth blurs.',
  },
  {
    id: 'tui',
    name: 'Retro Terminal',
    tagline: 'Phosphor Green Monospace',
    description: 'NCurses ASCII command center with block graphs and pure terminal aesthetics.',
  },
  {
    id: 'brutalist',
    name: 'Neo-Brutalist',
    tagline: 'High-Impact Industrial',
    description: 'Solid contrast borders, offset hard drop-shadows, and vivid pop stickers.',
  },
  {
    id: 'minimal',
    name: 'Swiss Minimal',
    tagline: 'Architectural Typographic',
    description: 'Ultra-thin hairline dividers, oversized clean numerals, and zero visual clutter.',
  },
  {
    id: 'hud',
    name: 'Cyber HUD',
    tagline: 'Tactical Cockpit Avionics',
    description: 'Sci-fi telemetry cockpit with targeting reticles, corner brackets, and cyan meters.',
  },
  {
    id: 'eink',
    name: 'Paper & Ink',
    tagline: 'Warm E-Paper Editorial',
    description: 'Serif newspaper typography, warm matte paper, and crisp ink borders.',
  },
  {
    id: 'retrowave',
    name: '80s Synthwave',
    tagline: 'Outrun Neon Glow',
    description: 'Deep midnight indigo, hot laser magenta, electric cyan, and sunset gradients.',
  },
  {
    id: 'neumorphic',
    name: 'Soft Neumorphic',
    tagline: 'Embossed Tactile Titanium',
    description: 'Soft sculpted matte surfaces with dual inner/outer shadows and physical buttons.',
  },
  {
    id: 'obsidian',
    name: 'Stealth Facet',
    tagline: 'Crystalline Dark Monolith',
    description: 'Void black surfaces with razor lit facet borders, cryptographic telemetry, and emerald status indicators.',
  },
  {
    id: 'civic',
    name: 'Public Gazette',
    tagline: 'Institutional Data Ledger',
    description: 'High-contrast institutional layout with crisp white scorecards, tricolor accents, and official audit typography.',
  },
];

export const UI_STYLE_ORDER: UIStyle[] = [
  'modern',
  'tui',
  'brutalist',
  'minimal',
  'hud',
  'eink',
  'retrowave',
  'neumorphic',
  'obsidian',
  'civic',
];

export const DEFAULT_F1_WIDGETS: F1WidgetId[] = [
  'countdown',
  'schedule',
  'standings',
  'news',
  'podium',
  'titleBattle',
  'pitstop',
  'qualifying',
];

export const DEFAULT_F1_WIDGET_SIZES: Record<F1WidgetId, F1WidgetSize> = {
  countdown: 'normal',
  podium: 'normal',
  titleBattle: 'normal',
  qualifying: 'normal',
  pitstop: 'normal',
  upcomingRaces: 'normal',
  circuitTelemetry: 'normal',
  news: 'normal',
  schedule: 'normal',
  standings: 'normal',
};

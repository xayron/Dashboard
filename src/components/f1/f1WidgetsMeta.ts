import type React from 'react';
import {
  Timer,
  Calendar,
  Award,
  Zap,
  Trophy,
  Wrench,
  Flag,
  Gauge,
  Newspaper,
} from 'lucide-react';
import type { F1WidgetId } from '../../types/dashboard';

export interface F1WidgetDef {
  id: F1WidgetId;
  name: string;
  badge: string;
  description: string;
  icon: React.ElementType;
}

export const F1_AVAILABLE_WIDGETS: F1WidgetDef[] = [
  {
    id: 'countdown',
    name: 'Target Session Countdown',
    badge: 'LIVE IST',
    description: 'Upcoming session countdown, IST date/time, and circuit telemetry specs.',
    icon: Timer,
  },
  {
    id: 'podium',
    name: 'Previous GP Podium',
    badge: 'LAST RACE',
    description: 'Top 3 finishers and DHL fastest lap winner from the previous Grand Prix.',
    icon: Award,
  },
  {
    id: 'titleBattle',
    name: 'Championship Title Fight',
    badge: 'WDC / WCC GAP',
    description: 'Leader vs Contender points margin, remaining rounds, and constructor lead.',
    icon: Trophy,
  },
  {
    id: 'qualifying',
    name: 'Qualifying Shootout',
    badge: 'POLE POSITION',
    description: 'Pole position time and front row grid battle from the previous race.',
    icon: Zap,
  },
  {
    id: 'pitstop',
    name: 'DHL Fastest Pit Stop',
    badge: 'CREW RECORD',
    description: 'Fastest pit stop duration, team, driver, and lap number.',
    icon: Wrench,
  },
  {
    id: 'upcomingRaces',
    name: 'Upcoming Grand Prix Calendar',
    badge: 'CALENDAR',
    description: 'Next 2-3 races on the official FIA calendar with IST timings.',
    icon: Flag,
  },
  {
    id: 'circuitTelemetry',
    name: 'Circuit Technical Telemetry',
    badge: 'TECH DATA',
    description: 'Full throttle %, gear changes per lap, speed traps, and pit delta.',
    icon: Gauge,
  },
  {
    id: 'news',
    name: 'F1 News & Paddock Wire',
    badge: 'LIVE WIRE',
    description: 'Latest breaking F1 headlines, paddock reports, and driver news.',
    icon: Newspaper,
  },
  {
    id: 'schedule',
    name: 'Weekend Session Schedule',
    badge: 'TIMETABLE',
    description: 'FP1, FP2, FP3, Qualifying, and Race start times in IST with live status.',
    icon: Calendar,
  },
  {
    id: 'standings',
    name: 'Championship Standings',
    badge: 'WDC / WCC',
    description: 'Driver & constructor championship standings with live points.',
    icon: Trophy,
  },
];

import {
  Activity, ArrowRight, BookOpen, Building2, ChartColumn, Check, CodeXml,
  Database, FlaskConical, Folder, Globe, HeartPulse, Leaf, Menu, Moon, Network,
  Radio, Search, Settings, Sun, User, Clock, Zap
} from 'lucide-react';

const icons = {
  network: Network, arrow: ArrowRight, search: Search, moon: Moon, sun: Sun,
  menu: Menu, zap: Zap, radio: Radio, building: Building2, leaf: Leaf,
  chart: ChartColumn, heart: HeartPulse, code: CodeXml, settings: Settings,
  globe: Globe, book: BookOpen, database: Database, flask: FlaskConical,
  check: Check, clock: Clock, folder: Folder, user: User, activity: Activity
};

export function Icon({name, size = 22}: {name: string; size?: number}) {
  const Glyph = icons[name as keyof typeof icons] ?? Folder;
  return <Glyph size={size} strokeWidth={1.7} aria-hidden="true" />;
}

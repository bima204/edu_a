import {
  CheckCircle2,
  CalendarClock,
  Wallet,
  Building2,
  Users,
  ShieldCheck,
  BarChart3,
  GraduationCap,
  Clock,
  Layers,
  Sparkles,
  FileSpreadsheet,
  MessageSquare,
  Award,
  Globe,
  Headphones,
  Zap,
  BookOpen,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const ICON_MAP: Record<string, LucideIcon> = {
  CheckCircle2,
  CalendarClock,
  Wallet,
  Building2,
  Users,
  ShieldCheck,
  BarChart3,
  GraduationCap,
  Clock,
  Layers,
  Sparkles,
  FileSpreadsheet,
  MessageSquare,
  Award,
  Globe,
  Headphones,
  Zap,
  BookOpen,
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export function IconRenderer({
  name,
  className = 'w-5 h-5',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name] || CheckCircle2;
  return <Icon className={className} style={style} />;
}

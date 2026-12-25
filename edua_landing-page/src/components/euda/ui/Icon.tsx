import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Facebook,
  GraduationCap,
  Image as ImageIcon,
  Instagram,
  Laptop,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessageCircle,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  UserRound,
  Users,
  X,
  Youtube,
} from 'lucide-react'
import type { LucideIcon, LucideProps } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
  award: Award,
  barChart: BarChart3,
  bookOpen: BookOpen,
  briefcase: Briefcase,
  calendar: CalendarDays,
  check: Check,
  checkCircle: CheckCircle2,
  clock: Clock,
  compass: Compass,
  expand: Maximize2,
  eye: Eye,
  eyeOff: EyeOff,
  facebook: Facebook,
  graduationCap: GraduationCap,
  image: ImageIcon,
  instagram: Instagram,
  laptop: Laptop,
  linkedin: Linkedin,
  lock: Lock,
  mail: Mail,
  mapPin: MapPin,
  menu: Menu,
  phone: Phone,
  play: Play,
  send: Send,
  shield: ShieldCheck,
  sparkles: Sparkles,
  star: Star,
  target: Target,
  user: UserRound,
  users: Users,
  whatsapp: MessageCircle,
  close: X,
  youtube: Youtube,
}

export const EUDA_ICON_NAMES = Object.keys(ICONS)

export type EudaIconName = keyof typeof ICONS

export interface IconProps extends Omit<LucideProps, 'ref'> {
  name?: string
}

export default function Icon({ name, size = 18, strokeWidth = 2, ...props }: IconProps) {
  const Component = (name ? ICONS[name] : undefined) || CheckCircle2

  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      aria-hidden="true"
      {...props}
    />
  )
}

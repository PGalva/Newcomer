import {
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Ellipsis,
  Heart,
  House,
  Image as ImageIcon,
  ListFilter,
  LocateFixed,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  TriangleAlert,
  User,
  type LucideIcon,
} from 'lucide-react'

/**
 * Figma "Icons" section (232:2) -> lucide-react. See ADR 0007.
 * Components ask for `Icon.hub`, never for the lucide name, so if the
 * design swaps an icon we change one line here.
 */
export const Icon = {
  back: ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-down': ChevronDown,
  search: Search,
  locate: LocateFixed,
  check: Check,
  'arrow-up-right': ArrowUpRight,
  home: House,
  hub: ShieldCheck,
  chat: MessageCircle,
  user: User,
  bell: Bell,
  alert: TriangleAlert,
  plus: Plus,
  pen: Pencil,
  lock: Lock,
  settings: SlidersHorizontal,
  calendar: Calendar,
  heart: Heart,
  pin: MapPin,
  clock: Clock,
  directions: Navigation,
  filter: ListFilter,
  send: Send,
  more: Ellipsis,
  phone: Phone,
  image: ImageIcon,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof Icon

/** Figma icons are drawn with a 1.9 stroke */
export const ICON_STROKE = 1.9

import {
  Banknote,
  Bus,
  Car,
  Coffee,
  Coins,
  Dumbbell,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Receipt,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  prepaid: Banknote,
  heart: HeartPulse,
  present: Gift,
  purse: ShoppingBag,
  bank: Landmark,
  home: Home,
  other: Tag,
  cafe: Coffee,
  education: GraduationCap,
  products: ShoppingCart,
  family: Users,
  sport: Dumbbell,
  transport: Bus,
  bill: Receipt,
  coin: Coins,
  car: Car,
  basket: ShoppingBasket,
};

export function categoryIcon(icon?: string | null): LucideIcon {
  return (icon && ICONS[icon]) || Tag;
}

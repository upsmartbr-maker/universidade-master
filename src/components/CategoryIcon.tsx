import {
  TrendingUp,
  BookOpenCheck,
  BookOpen,
  Wrench,
  Layers,
  Cpu,
  GraduationCap,
  Users,
  Award,
} from "lucide-react";
import type { CategoryConfig } from "@/config/categories.config";

const ICON_MAP: Record<CategoryConfig["icon"], React.ElementType> = {
  TrendingUp,
  BookOpenCheck,
  BookOpen,
  Wrench,
  Layers,
  Cpu,
  GraduationCap,
  Users,
  Award,
};

export function CategoryIcon({
  icon,
  className = "w-5 h-5",
}: {
  icon: CategoryConfig["icon"];
  className?: string;
}) {
  const Icon = ICON_MAP[icon] ?? GraduationCap;
  return <Icon className={className} aria-hidden="true" />;
}

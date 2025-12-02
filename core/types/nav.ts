import type { LucideIcon } from "lucide-react";

type NavItem = {
  title: string;
  href: string;
  disabled?: boolean;
};

export type SidebarNavItem = {
  title: string;
  disabled?: boolean;
  external?: boolean;
  icon: LucideIcon;
} & (
  | {
      href: string;
      items?: never;
    }
  | {
      href?: string;
      items: NavItem[];
    }
);

export type SidebarNavItems = ({
  heading?: string;
  items: (SidebarNavItem | null)[];
} | null)[];

type BottomNavItem = {
  title: string;
  href: string;
  icon?: LucideIcon;
};

export type DashboardConfig = {
  sidebarNav: SidebarNavItems;
  bottomNav?: BottomNavItem[];
};

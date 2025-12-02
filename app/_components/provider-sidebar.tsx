"use client";

import type * as React from "react";

import { providerDashboardConfig } from "@/app/_config/dashboard/provider";
import { NavGroups } from "@/core/components/sidebar/nav-groups";
import { NavUser } from "@/core/components/sidebar/nav-user";
import { findBestMatchingItem } from "@/core/components/sidebar/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/core/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { siteConfig } from "../_config/site-config";
import { MiniAppSelector } from "./mini-app-selector";

// 自治体アプリ向けサイドバー
export function ProviderSidebar(
  props: React.ComponentProps<typeof Sidebar> & {
    user: {
      name: string;
      email: string;
    };
    isSuperUser: boolean;
    isProviderAdmin: boolean;
    isOdakyuOneOPGiftEnabled?: boolean;
  },
) {
  const {
    user,
    isSuperUser,
    isProviderAdmin,
    isOdakyuOneOPGiftEnabled,
    ...sidebarProps
  } = props;

  // サイドバーの設定
  const sideConfig = providerDashboardConfig({
    isSuperUser,
    isProviderAdmin,
    isOdakyuOneOPGiftEnabled,
  });

  const groups = sideConfig.sidebarNav;
  const path = usePathname();
  const bestMatchingItem = findBestMatchingItem(groups, path);
  return (
    <Sidebar collapsible="offcanvas" {...sidebarProps}>
      <SidebarHeader className="flex h-14 items-start justify-center px-2">
        {/* ロゴ */}
        <img
          alt={siteConfig.name}
          src="/images/logo.svg"
          height="40"
          className="h-10"
        />
      </SidebarHeader>
      <SidebarContent>
        {/* ミニアプリセレクター */}
        <MiniAppSelector />

        {/* ナビゲーション */}
        {groups.map((group, index) => (
          <NavGroups
            key={index}
            group={group}
            bestMatchingHref={bestMatchingItem?.href}
          />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

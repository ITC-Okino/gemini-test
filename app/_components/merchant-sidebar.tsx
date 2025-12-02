"use client";

import type * as React from "react";

import { NavGroups } from "@/core/components/sidebar/nav-groups";
import { NavUser } from "@/core/components/sidebar/nav-user";
import { findBestMatchingItem } from "@/core/components/sidebar/utils";
import { buttonVariants } from "@/core/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/core/components/ui/sidebar";
import { cn } from "@/core/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { merchantDashboardConfig } from "../_config/dashboard/merchant";
import { siteConfig } from "../_config/site-config";
import { MiniAppSelector } from "./mini-app-selector";

// 加盟店アプリ向けサイドバー
export function MerchantSidebar(
  props: React.ComponentProps<typeof Sidebar> & {
    user: {
      name: string;
      email: string;
    };
    canProviderAccess: boolean;
    merchantId: string;
  },
) {
  const { user, canProviderAccess, merchantId, ...sidebarProps } = props;
  // サイドバーの設定
  const sideConfig = merchantDashboardConfig({
    merchantId,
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

        {/* 自治体担当者の場合、加盟店切り替えボタンを出力する。 */}
        {canProviderAccess && (
          <Link
            href="/merchant?active=true"
            className={cn(buttonVariants({ size: "sm" }), "mx-2")}
            prefetch={false}
          >
            <ArrowLeft className="mr-2 size-4" />
            <span className="w-full text-center">加盟店切り替え</span>
          </Link>
        )}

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

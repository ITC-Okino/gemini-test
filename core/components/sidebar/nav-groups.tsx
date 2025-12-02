"use client";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/core/components/ui/sidebar";
import type { SidebarNavItems } from "@/core/types/nav";

export function NavGroups({
  group,
  bestMatchingHref,
}: {
  group: SidebarNavItems[number];
  bestMatchingHref?: string;
}) {
  if (!group) {
    return null;
  }

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>{group?.heading}</SidebarGroupLabel>
      <SidebarMenu>
        {group.items.map(
          (item) =>
            item && (
              <SidebarMenuItem key={item?.title}>
                <SidebarMenuButton
                  asChild
                  isActive={item.href === bestMatchingHref}
                >
                  <a href={item.href}>
                    <item.icon />
                    <span>{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ),
        )}
      </SidebarMenu>
    </SidebarGroup>
  );
}

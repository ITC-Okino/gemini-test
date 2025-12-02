import type { SidebarNavItem, SidebarNavItems } from "@/core/types/nav";

// 最も長いパスマッチを返す
export function findBestMatchingItem(
  items: SidebarNavItems,
  currentPath: string,
) {
  let bestMatch: SidebarNavItem | undefined = undefined;
  let longestMatchLength = 0;
  for (const group of items) {
    if (group?.items) {
      for (const item of group.items) {
        // item.hrefのクエリパラメータを無視して比較
        const itemPath = item?.href ? item.href.split("?")[0] : "";
        const currentPathWithoutQuery = currentPath.split("?")[0];
        if (itemPath && currentPathWithoutQuery.startsWith(itemPath)) {
          if (itemPath.length > longestMatchLength) {
            longestMatchLength = itemPath.length;
            bestMatch = item ?? undefined;
          }
        }
      }
    }
  }
  return bestMatch;
}

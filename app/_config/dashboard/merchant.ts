import type { DashboardConfig } from "@/core/types/nav";
import {
  FileCheck,
  FilePieChart,
  Files,
  Flag,
  Gift,
  InfoIcon,
  Store,
  Ticket,
  TicketCheck,
  UserCog,
} from "lucide-react";
import { siteConfig } from "../site-config";

/**
 * 加盟店単体のサイドメニュー
 */
export function merchantDashboardConfig({
  merchantId,
}: {
  merchantId: string;
}): DashboardConfig {
  const menuVisibility = siteConfig.merchant.menuVisibility;

  return {
    sidebarNav: [
      {
        heading: "管理",
        items: [
          {
            title: "店舗管理",
            icon: Store,
            href: `/merchant/${merchantId}/stores?active=true`,
          },
          ...(menuVisibility.couponManagement
            ? [
                {
                  title: "クーポン管理",
                  icon: Ticket,
                  href: `/merchant/${merchantId}/coupons`,
                },
              ]
            : []),
          ...(menuVisibility.pointEvent
            ? [
                {
                  title: "ポイントイベント",
                  icon: Flag,
                  href: `/merchant/${merchantId}/point/event?status=DRAFT&status=PENDING&status=REJECTED&status=ACTIVE&status=INACTIVE`,
                },
              ]
            : []),
          {
            title: "ポイント交換商品",
            icon: Gift,
            href: `/merchant/${merchantId}/point/reward?status=DRAFT&status=PENDING&status=REJECTED&status=ACTIVE`,
          },
        ],
      },
      {
        heading: "取引",
        items: [
          ...(menuVisibility.paymentHistory
            ? [
                {
                  title: "取引履歴一覧",
                  icon: FileCheck,
                  href: `/merchant/${merchantId}/payment/history`,
                },
              ]
            : []),
          {
            title: "ポイント交換商品利用履歴",
            icon: TicketCheck,
            href: `/merchant/${merchantId}/payment/point-reward-usage-history`,
          },
          ...(menuVisibility.paymentSummary
            ? [
                {
                  title: "取引集計",
                  icon: FilePieChart,
                  href: `/merchant/${merchantId}/payment/summary`,
                },
              ]
            : []),
        ],
      },
      {
        heading: "精算",
        items: [
          {
            title: "精算管理",
            icon: Files,
            href: `/merchant/${merchantId}/settlement`,
          },
        ],
      },
      {
        heading: "設定",
        items: [
          {
            title: "加盟店情報",
            icon: InfoIcon,
            href: `/merchant/${merchantId}`,
          },
          {
            title: "メンバー",
            icon: UserCog,
            href: `/merchant/${merchantId}/members?active=true`,
          },
        ],
      },
    ],
  };
}

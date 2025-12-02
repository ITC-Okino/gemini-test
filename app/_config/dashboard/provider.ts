import type { DashboardConfig } from "@/core/types/nav";
import {
  AppWindow,
  Building,
  ClipboardSignature,
  Coins,
  CreditCard,
  FileClock,
  FilePieChart,
  FileSymlink,
  Files,
  Flag,
  Gift,
  Info,
  ListPlus,
  Megaphone,
  Monitor,
  Network,
  Newspaper,
  SquareCheck,
  UserCog,
  Users,
} from "lucide-react";

/**
 * 自治体単体のサイドメニュー設定
 */
export function providerDashboardConfig({
  isSuperUser,
  isProviderAdmin,
  isOdakyuOneOPGiftEnabled,
}: {
  isSuperUser: boolean;
  isProviderAdmin: boolean;
  isOdakyuOneOPGiftEnabled?: boolean;
}): DashboardConfig {
  return {
    sidebarNav: [
      // 管理メニュー
      {
        heading: "管理",
        items: [
          {
            title: "加盟店情報",
            icon: Building,
            href: "/merchant?active=true",
          },
          // 部門情報
          {
            title: "部門管理",
            icon: Network,
            href: "/provider/divisions",
          },
          // 自治体管理者とその上位限限のユーザーのみ表示
          isProviderAdmin
            ? {
                title: "カード番号管理",
                icon: CreditCard,
                href: "/provider/card-stock",
              }
            : null,
          {
            title: "ユーザー管理",
            icon: Users,
            href: "/provider/users?active=true",
          },
        ],
      },
      // コンテンツメニュー
      {
        heading: "コンテンツ管理",
        items: [
          {
            title: "お知らせ",
            icon: Megaphone,
            href: "/provider/contents/information?active=true",
          },
          {
            title: "手続き",
            icon: ClipboardSignature,
            href: "/provider/contents/process?active=true",
          },
          {
            title: "手続きカテゴリ",
            icon: ListPlus,
            href: "/provider/contents/process/category",
          },
          {
            title: "地域情報",
            icon: Newspaper,
            href: "/provider/contents/local?active=true",
          },
          {
            title: "地域情報カテゴリ",
            icon: ListPlus,
            href: "/provider/contents/local/category",
          },
        ],
      },
      // ポイントメニュー
      {
        heading: "ポイント",
        items: [
          {
            title: "ポイント種別",
            icon: Coins,
            href: "/provider/point/category",
          },
          {
            title: "ポイントイベント",
            icon: Flag,
            href: "/provider/point/event?status=ACTIVE&status=INACTIVE&status=PENDING",
          },
          {
            title: "ポイント交換商品",
            icon: Gift,
            href: "/provider/point/reward?status=ACTIVE&&status=PENDING",
          },
          // 小田急OPギフト機能が有効な場合のみ表示
          isOdakyuOneOPGiftEnabled
            ? {
                title: "小田急ポイント交換",
                icon: Gift,
                href: "/provider/point/op-gift?status=ACTIVE&&status=PENDING",
              }
            : null,
          {
            title: "ポイント発行集計",
            icon: FilePieChart,
            href: "/provider/point/issuance-summary",
          },
        ],
      },

      // 取引メニュー
      {
        heading: "取引",
        items: [
          {
            title: "取引履歴一覧",
            icon: FileClock,
            href: "/provider/payment/history",
          },
          {
            title: "取引集計",
            icon: FilePieChart,
            href: "/provider/payment/summary",
          },
        ],
      },
      // 精算メニュー
      {
        heading: "精算",
        items: [
          {
            title: "精算管理",
            icon: Files,
            href: "/provider/settlement",
          },
          {
            title: "繰越残高",
            icon: FileSymlink,
            href: "/provider/settlement/carryover",
          },
        ],
      },
      // 設定メニュー
      {
        heading: "設定",
        items: [
          {
            title: "自治体情報",
            icon: Info,
            href: "/provider",
          },
          {
            title: "メンバー",
            icon: UserCog,
            href: "/provider/members?active=true",
          },
        ],
      },
      // 管理者のみ管理ツールを表示
      isSuperUser
        ? {
            heading: "管理ツール",
            items: [
              {
                title: "ミニアプリ",
                icon: AppWindow,
                href: "/provider/mini-app",
              },
              {
                title: "モニタリング",
                icon: Monitor,
                href: "/provider/monitoring",
              },
              {
                title: "バリューカード",
                icon: SquareCheck,
                href: "/provider/test-tool/valuecard/activate",
              },
            ],
          }
        : null,
    ],
  };
}

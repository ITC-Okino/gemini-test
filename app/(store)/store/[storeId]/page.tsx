import { siteConfig } from "@/app/_config/site-config";
import { cn } from "@/core/lib/utils";
import { checkStoreUserAccess } from "../(auth)/_services/get-store-user-access";
import Header from "../_components/header";
import { UnpublishedStoreAlertCard } from "../_components/unpublished-store-alert-card";
import LogoutButton from "./_components/logout-button";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
};

/**
 * [概要]
 * 店舗トップページ
 *
 * [詳細]
 * 店舗トップページを表示する。
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const user = await checkStoreUserAccess(params.storeId);

  const isPublishedStore = user.store.published;
  const topMenuVisibility = siteConfig.store.topMenuVisibility;

  const links: {
    name: string;
    description: string;
    href?: string | null;
    isTargetBlank?: boolean;
  }[] = [
    ...(topMenuVisibility.payment
      ? [
          {
            name: "決済",
            description: "バーコードを読み取って決済",
            href: isPublishedStore
              ? `/store/${user.store.id}/payment/pay`
              : null,
          },
        ]
      : []),
    ...(siteConfig.couponMode === "qr"
      ? [
          {
            name: "クーポン",
            description: "クーポンのQRコード読み取り",
            href: isPublishedStore
              ? `/store/${user.store.id}/payment/coupon/scan`
              : null,
          },
        ]
      : []),
    ...(siteConfig.operationMode !== "point"
      ? [
          {
            name: "チャージ",
            description: "現金を受け取ってチャージ",
            href: isPublishedStore
              ? `/store/${user.store.id}/payment/charge`
              : null,
          },
        ]
      : []),
    ...(topMenuVisibility.history
      ? [
          {
            name: "履歴",
            description: "取引履歴の確認・返金/取り消し",
            href: `/store/${user.store.id}/payment/history`,
          },
        ]
      : []),
    {
      name: "ポイント交換商品利用履歴",
      description: "ポイント交換のクーポン",
      href: `/store/${user.store.id}/payment/point-reward-usage-history`,
    },
    ...(topMenuVisibility.summary
      ? [
          {
            name: "集計",
            description: "取引の全体集計",
            href: `/store/${user.store.id}/payment/summary`,
          },
        ]
      : []),
    {
      name: "使い方",
      description: `${siteConfig.name}の使い方ガイド`,
      href: siteConfig.provider.storeAppGuide,
      isTargetBlank: true,
    },
  ];

  return (
    <div className="h-full w-full bg-muted">
      <Header storeName={user.store.name} />
      <div className="mx-auto grid w-full max-w-2xl items-center gap-4 p-3">
        {!isPublishedStore && <UnpublishedStoreAlertCard />}

        {links.map((link) => {
          const isLink = !!link.href;
          const Tag = isLink ? "a" : "div";
          return (
            <Tag
              key={link.name}
              href={link.href as string}
              className={cn("rounded-xl border bg-white p-4 text-center", {
                "cursor-not-allowed opacity-50": !isLink,
                "hover:bg-gray-50": isLink,
              })}
              {...(link.isTargetBlank && Tag === "a"
                ? { target: "_blank" }
                : {})}
            >
              <p className="text-xl">{link.name}</p>
              <p className="mt-2 text-sm">{link.description}</p>
            </Tag>
          );
        })}
      </div>

      <div className="mx-auto grid w-full max-w-2xl items-center gap-4 p-3">
        <LogoutButton />
      </div>
    </div>
  );
}

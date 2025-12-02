import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { Separator } from "@/core/components/ui/separator";
import { dateFormat } from "@/core/lib/date";
import { telDisplayFn, zipDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import { prefectureOptions } from "@/core/lib/options/prefecture-options";
import { ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Subheader from "../../../_components/subheader";
import { StoreMapWrapper } from "./_components/store-map-wrapper";
import { type GetStoreReturnType, getStore } from "./_service/get-store";
import { getStoreMetadata } from "./_service/get-store-metadata";

type Props = {
  params: Promise<{ storeId: string }>;
};

type StoreDisplayInfo = {
  tel: string;
  zip: string;
  address: string;
  genreName: string;
  genreIcon: string;
};

function getStoreDisplayInfo({
  store,
}: { store: GetStoreReturnType["store"] }): StoreDisplayInfo {
  const prefName = getOptionName({
    id: store.prefecture,
    options: prefectureOptions,
  });

  const genreName = getOptionName({
    id: store.genre,
    options: merchantStoreGenreOptions,
  });

  return {
    tel: telDisplayFn(store.tel),
    zip: zipDisplayFn(store.zip),
    address: `${prefName}${store.city} ${store.address1}`,
    genreName: genreName || "不明",
    genreIcon: getStoreGenreIcon(store.genre),
  };
}

// ログイン状況に応じてクーポン詳細ページのリンクまたはログイン画面にリダイレクトするリンクを返す
function getCouponLink(couponId: string, isLogin: boolean) {
  const url = `/payment/coupon/${couponId}`;

  // ログイン済みの場合は直接リンクを返す
  if (isLogin) {
    return url;
  }

  // ログインしていない場合はログイン画面にリダイレクト
  const searchParams = new URLSearchParams({ from: url });
  return `/login?${searchParams.toString()}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // メタデータ用の最小限の店舗情報を取得
  const { storeId } = await params;
  const store = await getStoreMetadata({ storeId });

  return {
    title: `${store.name}｜${siteConfig.name}`,
    openGraph: {
      title: `${store.name}｜${siteConfig.name}`,
    },
  };
}

/**
 * [概要]
 * 使えるお店詳細ページ
 *
 * [詳細]
 * 未ログインでのページアクセス可
 */
export default async function Page(props: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await props.params;

  // 店舗情報を取得
  const { store, coupons, isLogin } = await getStore({ storeId });

  const displayInfo = getStoreDisplayInfo({ store });

  return (
    <DashboardShell className="w-full gap-0">
      {/* ヘッダー */}
      <Subheader title="使えるお店" backButton />

      <div className="">
        <div className="flex flex-col gap-4 p-4">
          {/* ジャンル */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <Image
                src={displayInfo.genreIcon}
                alt={store.genre}
                width={24}
                height={24}
                className="shrink-0"
              />
            </div>
            <div className="text-sm">{displayInfo.genreName}</div>
          </div>
          {/* 店名 */}
          <div className="-mt-2 font-bold">{store.name}</div>
          {/* 説明 */}
          <div className="whitespace-pre-wrap text-sm">{store.description}</div>
        </div>

        <div className="flex flex-col gap-4 p-4 text-sm">
          <Separator />

          <div className="font-bold">地図・アクセス</div>
          {/* 地図 */}
          {store.latitude && store.longitude && (
            <div className="space-y-2">
              <div className="h-[156px] w-full md:h-[300px]">
                <StoreMapWrapper
                  latitude={store.latitude}
                  longitude={store.longitude}
                />
              </div>
              <div className="ml-auto w-fit px-3 pt-1.5">
                <Link
                  href={store.googleMapUrl}
                  target="_blank"
                  className="flex items-center gap-2 font-semibold text-primary"
                  prefetch={false}
                >
                  地図アプリで見る
                  <ExternalLinkIcon className="size-4" />
                </Link>
              </div>
            </div>
          )}
          <div className="grid grid-cols-[80px_1fr] gap-4">
            <div>住所</div>
            <div>
              <div>〒{displayInfo.zip}</div>
              <div>{displayInfo.address}</div>
            </div>

            {store.access && (
              <>
                <div>アクセス</div>
                <div>{store.access}</div>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 p-4 text-sm">
          <Separator />

          <div className="font-bold">店舗情報</div>

          <div className="grid grid-cols-[80px_1fr] gap-2">
            <div>電話番号</div>
            <div>
              <Link
                href={`tel:${store.tel}`}
                className="underline decoration-foreground"
                prefetch={false}
              >
                {displayInfo.tel}
              </Link>
            </div>
            {store.businessHours && (
              <>
                <div>営業時間</div>
                <div className="whitespace-pre-wrap">{store.businessHours}</div>
              </>
            )}

            {store.closedDay && (
              <>
                <div>定休日</div>
                <div className="whitespace-pre-wrap">{store.closedDay}</div>
              </>
            )}

            {store.url && (
              <>
                <div>URL</div>
                <div>
                  <Link
                    href={store.url}
                    target="_blank"
                    className="underline decoration-foreground"
                    prefetch={false}
                  >
                    {store.url}
                  </Link>
                </div>
              </>
            )}

            {/* 問い合わせ先メールアドレス（未入力 = 空文字 の場合は表示しない） */}
            {store.email !== "" && (
              <>
                <div>メール</div>
                <div>
                  <Link
                    href={`mailto:${store.email}`}
                    className="underline decoration-foreground"
                    prefetch={false}
                  >
                    {store.email}
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        {coupons.length > 0 ? (
          <div className="flex flex-col gap-4 p-4 text-sm">
            <Separator />

            <div className="font-bold">使えるクーポン</div>

            <div className="flex flex-col gap-4">
              {coupons.map((coupon, index) => (
                <Link
                  key={coupon.id + index}
                  href={getCouponLink(coupon.id, isLogin)}
                  prefetch={false}
                  className="flex gap-4 rounded-lg border border-border p-4"
                >
                  <Image
                    src={displayInfo.genreIcon}
                    alt={store.genre}
                    width={36}
                    height={36}
                    className="shrink-0"
                  />

                  <div className="">
                    <div className="font-bold text-sm">{coupon.name}</div>
                    <div className="mt-2 text-muted-foreground text-xs">
                      <span className="pr-1">期限:</span>
                      {dateFormat(coupon.expiresAt, "yyyy年M月d日 HH時mm分")}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-4 p-3">
          <Link
            href="/"
            className={buttonVariants({
              variant: "secondary",
              size: "lg",
              className: "w-full",
            })}
            prefetch={false}
          >
            {siteConfig.name}TOPへ
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}

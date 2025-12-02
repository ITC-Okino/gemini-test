import Subheader from "@/app/(user)/_components/subheader";
import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { Separator } from "@/core/components/ui/separator";
import { dateFormat } from "@/core/lib/date";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CouponActionButton } from "./_components/coupon-action-button";
import { type GetCouponReturnType, getCoupon } from "./_service/get-coupon";

type CouponDisplayInfo = {
  storeName: string;
  genreName: string;
  genreIcon: string;
};

type CouponDisplayProps = {
  coupon: NonNullable<GetCouponReturnType>;
};

function getCouponDisplayInfo({
  coupon,
}: CouponDisplayProps): CouponDisplayInfo {
  const genreName = getOptionName({
    id: coupon.store.genre,
    options: merchantStoreGenreOptions,
  });

  return {
    storeName: coupon.store.name,
    genreName: genreName || "不明",
    genreIcon: getStoreGenreIcon(coupon.store.genre),
  };
}

type PageProps = {
  params: {
    couponId: string;
  };
};

/**
 * [概要]
 * クーポン詳細ページ
 */
export default async function Page({ params }: PageProps) {
  const { couponId } = await params;

  const coupon = await getCoupon(couponId);

  // クーポンが見つからない場合は404表示
  if (!coupon) {
    return notFound();
  }

  const displayInfo = getCouponDisplayInfo({ coupon });

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-0 bg-background">
      {/* ヘッダー */}
      <Subheader title="クーポン" backButton className="relative z-10" />

      {/* クーポン詳細 */}
      <div className="px-4">
        <div className="flex flex-col gap-4 py-4">
          {/* ジャンル */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <Image
                src={displayInfo.genreIcon}
                alt={displayInfo.genreName}
                width={24}
                height={24}
                className="shrink-0"
              />
            </div>
            {/* 店名 */}
            <div className="text-sm">{displayInfo.storeName}</div>
          </div>

          {/* クーポン名 */}
          <div className="-mt-2 font-bold">{coupon.name}</div>

          {/* クーポン説明 */}
          <div className="whitespace-pre-wrap text-sm">
            {coupon.description}
          </div>

          {/* クーポン利用期限 */}
          <div className="flex justify-between text-sm">
            <span>期限</span>
            {dateFormat(coupon.expiresAt, "yyyy年M月d日 HH時mm分")}
          </div>
        </div>

        <div className="flex flex-col gap-4 py-4">
          <Separator />

          {/* 利用条件 */}
          <div className="flex flex-col gap-2 text-sm">
            <div className="font-bold">利用条件</div>
            <div className="whitespace-pre-wrap">{coupon.terms}</div>
          </div>

          {/* 注意事項 */}
          <div className="flex flex-col gap-2 text-sm">
            <div className="font-bold">注意事項</div>
            <div className="whitespace-pre-wrap text-muted-foreground">
              {coupon.notes}
            </div>
          </div>

          {/* クーポン発行元 */}
          <div className="flex flex-col gap-4 text-sm">
            <div className="font-bold">クーポン発行元</div>
            <Link
              href={`/stores/${coupon.merchantStoreId}`}
              className="w-fit text-primary underline-offset-4 hover:underline"
            >
              {displayInfo.storeName}
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-6 pt-3 pb-6">
          {/* クーポンのアクションボタン */}
          <CouponActionButton coupon={coupon} />

          {
            // クーポンを獲得していない場合は一覧へ戻る
            !coupon.usage ? (
              <Link
                href={"/payment/coupon"}
                className={buttonVariants({
                  variant: "secondary",
                  size: "lg",
                })}
                prefetch={false}
              >
                一覧へ戻る
              </Link>
            ) : (
              // クーポンを獲得している場合はMyクーポン一覧へ戻る
              <Link
                href={"/payment/coupon/my"}
                className={buttonVariants({
                  variant: "secondary",
                  size: "lg",
                })}
                prefetch={false}
              >
                Myクーポン一覧へ戻る
              </Link>
            )
          }
        </div>
      </div>
    </DashboardShell>
  );
}

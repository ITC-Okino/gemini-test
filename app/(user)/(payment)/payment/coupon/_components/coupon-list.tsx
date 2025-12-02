import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import EmptyStateAlert from "@/app/_components/empty-state-alert";
import { Tag } from "@/core/components/ui/tag";
import { dateFormat } from "@/core/lib/date";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import Image from "next/image";
import Link from "next/link";
import type { ListCouponsReturnType } from "../_service/list-coupon";
type CouponItemProps = ListCouponsReturnType[number];

/**
 * クーポンカード
 */
function CouponItem({ coupon }: { coupon: CouponItemProps }) {
  const { store } = coupon;
  if (!store) {
    return null;
  }

  const genreName = getOptionName({
    id: store.genre,
    options: merchantStoreGenreOptions,
  });

  const genreIcon = getStoreGenreIcon(store.genre);

  return (
    <Link
      href={`/payment/coupon/${coupon.id}`}
      className="flex items-start gap-4 rounded-lg border border-border p-4"
      prefetch={false}
    >
      <Image
        src={genreIcon}
        alt={genreName || ""}
        width={36}
        height={36}
        className="shrink-0"
      />
      <div className="flex flex-col gap-1">
        {coupon.usage ? (
          <div>
            <Tag
              variant={coupon.usage.status === "UNUSED" ? "secondary" : "muted"}
            >
              {coupon.usage.status === "UNUSED" ? "利用可能" : "利用済み"}
            </Tag>
          </div>
        ) : undefined}

        <div className="text-xs">{store.name}</div>
        <div className="font-bold text-sm">{coupon.name}</div>
        <div className="mt-1 text-muted-foreground text-xs">
          <span className="pr-1">期限:</span>
          {dateFormat(coupon.expiresAt, "yyyy年M月d日 HH時mm分")}
        </div>
      </div>
    </Link>
  );
}

/**
 * クーポン一覧
 */
export function CouponList({ coupons }: { coupons: ListCouponsReturnType }) {
  return (
    <div className="flex flex-col gap-2">
      {coupons.length > 0 ? (
        coupons.map((coupon) => <CouponItem key={coupon.id} coupon={coupon} />)
      ) : (
        <EmptyStateAlert title="クーポンはありません" />
      )}
    </div>
  );
}

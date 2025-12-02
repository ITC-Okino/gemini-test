import { getPointRewardIssuer } from "@/app/(user)/_utils/pointReward/get-point-reward-issuer";
import { opGiftConfig } from "@/app/_config/op-gift/config";
import { Card } from "@/core/components/ui/card";
import { Tag } from "@/core/components/ui/tag";
import { DateTime, dateFormat } from "@/core/lib/date";
import Image from "next/image";
import Link from "next/link";
import type { ListPaymentsWithPointRewardType } from "../_service/list-payments-with-point-reward";

/**
 * クーポンの利用状況バッジ
 */
function CouponBadge({
  now,
  payment,
}: {
  now: Date;
  payment: ListPaymentsWithPointRewardType[number];
}) {
  // 利用済み
  if (payment.pointRewardUsage?.used) {
    return (
      <Tag variant="muted" className="mt-1">
        利用済みクーポン
      </Tag>
    );
  }

  // 利用済みでないかつクーポンの期限が過ぎている場合
  if (payment.reward.validUntil && payment.reward.validUntil < now) {
    return (
      <Tag variant="muted" className="mt-1">
        期限切れクーポン
      </Tag>
    );
  }
}

/**
 * クーポンカード
 */
function PointRewardHistoryItem({
  payment,
}: { payment: ListPaymentsWithPointRewardType[number] }) {
  const now = DateTime.now().toJSDate();

  const isOPGift = payment.reward.category === "OP_GIFT";

  const issuer = isOPGift
    ? opGiftConfig.issuer
    : getPointRewardIssuer({
        isCreatedMerchant: !!payment.reward.createdByMerchantId,
        storeName: payment.store?.name,
        merchantName: payment.merchant?.name,
        providerDivisionName: payment.providerDivision?.name,
      });

  return (
    <Link
      key={payment.id}
      href={
        payment.paymentOrderId
          ? `/payment/point/rewards/history/${payment.paymentOrderId}`
          : "#"
      }
    >
      <Card className="flex flex-col gap-2 p-3">
        {/** 決済日時 */}
        <div className="text-muted-foreground text-xs">
          {dateFormat(payment.tranAt, "yyyy年M月d日 HH時mm分")}
        </div>

        <div className="flex gap-2">
          <div className="shrink-0">
            {/** サムネイル */}
            <Image
              src={payment.reward.image || opGiftConfig.defaultImage}
              // 元の画像のサイズは3:2。これを1:1のcoverで表示する。
              width={90}
              height={60}
              alt="thumbnail"
              className="h-[60px] w-[60px] rounded-lg object-cover"
            />
          </div>

          <div className="flex flex-grow flex-col">
            {/** 商品発行元 */}
            <div className="mb-1 text-muted-foreground text-xs">{issuer}</div>

            {/** 商品名 */}
            <div className="font-bold text-sm">{payment.reward.name}</div>

            {/** 利用状況ラベル */}
            {(payment.reward.category === "COUPON" ||
              payment.reward.category === "EXPERIENCE") && (
              <CouponBadge now={now} payment={payment} />
            )}

            {/** クーポン期限 */}
            {(payment.reward.category === "COUPON" ||
              payment.reward.category === "EXPERIENCE") &&
            payment.reward.validUntil ? (
              <div className="mt-1 text-xs">
                期限：
                {dateFormat(payment.reward.validUntil, "yyyy年M月d日 HH時mm分")}
              </div>
            ) : null}
          </div>
        </div>
      </Card>
    </Link>
  );
}

/**
 * ポイント交換商品一覧
 */
export function PointRewardHistoryList({
  payments,
}: {
  payments: ListPaymentsWithPointRewardType;
}) {
  return (
    <div className="flex flex-col gap-2">
      {payments.map((payment) => (
        <PointRewardHistoryItem key={payment.id} payment={payment} />
      ))}
    </div>
  );
}

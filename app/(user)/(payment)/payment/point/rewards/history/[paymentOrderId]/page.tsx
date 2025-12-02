import Subheader from "@/app/(user)/_components/subheader";
import { getPointRewardIssuer } from "@/app/(user)/_utils/pointReward/get-point-reward-issuer";
import { opGiftConfig } from "@/app/_config/op-gift/config";
import { isExpiredRewardAt } from "@/app/_utils/point/reward/is-expired-reward-at";
import { buttonVariants } from "@/core/components/ui/button";
import { dateFormat } from "@/core/lib/date";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { prefectureOptions } from "@/core/lib/options/prefecture-options";
import { AlertTriangle, CheckCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getRewardCount } from "../../../../_utils/get-point-reward-count";
import { PointRewardCouponApplyButton } from "./_components/point-reward-coupon-apply-button";
import { getPaymentWithPointReward } from "./_service/get-payment-with-point-reward";

// 利用状況のバナー
function getUsedStatusBanner({
  isUsed,
  usedAt,
  merchantStoreName,
  isExpiredCoupon,
}: {
  isUsed: boolean;
  usedAt: Date | null | undefined;
  merchantStoreName: string | null | undefined;
  isExpiredCoupon: boolean;
}) {
  // 利用済みの場合
  if (isUsed) {
    return (
      <div className="px-4 pb-4">
        <div className="space-y-4 rounded-xl bg-success p-4">
          <h2 className="flex items-center justify-center gap-2 font-semibold text-lg text-success-foreground">
            <CheckCircle className="size-4" />
            利用済み
          </h2>

          <dl className="grid grid-cols-[auto,auto] justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
            {usedAt ? (
              <>
                <dt>利用日時</dt>
                <dd className="text-right">
                  {dateFormat(usedAt, "yyyy年M月d日 HH時mm分")}
                </dd>
              </>
            ) : null}

            <dt>利用店舗</dt>
            <dd className="text-right">
              {merchantStoreName ? merchantStoreName : "-"}
            </dd>
          </dl>
        </div>
      </div>
    );
  }

  // 利用期限切れの場合
  if (isExpiredCoupon) {
    return (
      <div className="px-4 pb-4">
        <div className="rounded-xl bg-muted p-4">
          <h2 className="flex items-center justify-center gap-2 font-semibold text-lg text-muted-foreground">
            <AlertTriangle className="size-4" />
            利用期限切れ
          </h2>
        </div>
      </div>
    );
  }

  // それ以外の場合は表示しない
  return null;
}

type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換履歴ページ
 *
 * [注意]
 * - クーポン適応ボタンは、商品履歴種別がクーポンの場合のみに表示
 */
export default async function Page(props: Props) {
  const { paymentOrderId } = await props.params;

  // 決済情報を取得
  const payment = await getPaymentWithPointReward(paymentOrderId);

  // OP_GIFTかどうかを判定
  const isOPGift = payment.reward.category === "OP_GIFT";

  // 数量を取得
  const count = getRewardCount(payment.reward.category, {
    shipment: payment.rewardShipment,
    donation: payment.rewardDonation,
  });

  const issuer = isOPGift
    ? opGiftConfig.issuer
    : getPointRewardIssuer({
        isCreatedMerchant: !!payment.reward.createdByMerchantId,
        storeName: payment.store?.name,
        merchantName: payment.merchant?.name,
        providerDivisionName: payment.providerDivision?.name,
      });

  return (
    <div className="flex h-full flex-col bg-background pb-20">
      <Subheader title="交換履歴" backButton />

      <div className="flex flex-col">
        <Image
          src={
            isOPGift && !payment.reward.image
              ? opGiftConfig.defaultImage
              : payment.reward.image
          }
          width={450}
          height={300}
          alt="thumbnail"
          className="aspect-[3/2] w-full object-cover"
        />

        <div className="flex flex-col gap-2 p-4">
          <div className="text-muted-foreground text-xs">{issuer}</div>

          <h2 className="font-bold">{payment.reward.name}</h2>

          {isOPGift ? (
            <dl className="mt-2 grid grid-cols-[auto,auto] justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
              <dt>利用期限</dt>
              <dd className="text-right">
                {payment.rewardOPGift?.expirationLabel ||
                  opGiftConfig.expirationLabel}
              </dd>
            </dl>
          ) : (payment.reward.category === "COUPON" ||
              payment.reward.category === "EXPERIENCE") &&
            payment.reward.validUntil ? (
            <dl className="mt-2 grid grid-cols-[auto,auto] justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
              <dt>利用期限</dt>
              <dd className="text-right">
                {dateFormat(payment.reward.validUntil, "yyyy年M月d日")}
              </dd>
            </dl>
          ) : null}
        </div>

        {/* 利用済み / 利用期限切れ のバナー */}
        {
          // 商品種別がクーポンまたは体験の場合のみ表示
          payment.reward.category === "COUPON" ||
          payment.reward.category === "EXPERIENCE"
            ? getUsedStatusBanner({
                isUsed: Boolean(payment.rewardUsage?.used),
                usedAt: payment.rewardUsage?.usedAt,
                merchantStoreName:
                  payment.rewardUsage?.merchantStoreName ?? undefined,
                isExpiredCoupon: isExpiredRewardAt(payment.reward.validUntil),
              })
            : null
        }

        <div className="w-full px-4">
          <div className="h-[1px] bg-border" />
        </div>

        {isOPGift ? (
          <div className="flex flex-col gap-4 p-4">
            {/* 冒頭説明 */}
            <div className="whitespace-pre-wrap text-sm">
              {opGiftConfig.description.intro}
            </div>

            {/* メール案内ボックス */}
            <div className="whitespace-pre-wrap rounded-2xl bg-muted p-3.5 font-bold text-sm">
              {opGiftConfig.description.emailNotice}
            </div>

            {/* ご利用方法 */}
            <div className="whitespace-pre-wrap text-sm">
              {opGiftConfig.description.usage}
            </div>

            {/* 注意事項 */}
            <div className="whitespace-pre-wrap text-muted-foreground text-xs">
              {opGiftConfig.notice}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 p-4">
            <div className="text-sm">{payment.reward.description}</div>
            <div className="text-muted-foreground text-xs">
              {payment.reward.notice}
            </div>
          </div>
        )}

        <div className="w-full px-4">
          <div className="h-[1px] bg-border" />
        </div>

        <div className="flex flex-col gap-4 p-4">
          <h3 className="font-semibold">申し込み内容</h3>

          <dl className="grid grid-cols-[auto,auto] justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
            <dt>申し込み日時</dt>
            <dd className="text-right">
              {dateFormat(payment.tranAt, "yyyy年M月d日 HH時mm分")}
            </dd>

            <dt>申し込み番号</dt>
            <dd className="text-right">{payment.paymentOrderId}</dd>

            <dt>交換ポイント</dt>
            <dd className="text-right">{payment.price}</dd>

            {/* 商品履歴種別が「商品」か「寄付」の場合のみ、数量を表示 */}
            {count ? (
              <>
                <dt>数量</dt>
                <dd className="text-right">{count}</dd>
              </>
            ) : null}

            {/* 商品履歴種別が商品の場合のみ、お届け先を表示 */}
            {payment.reward.category === "PRODUCT" && payment.rewardShipment ? (
              <>
                <dt>お届け先</dt>
                <dd className="text-right">
                  <div>{payment.rewardShipment.name}</div>
                  <div>{payment.rewardShipment.zip}</div>
                  <div>
                    {getOptionName({
                      options: prefectureOptions,
                      id: payment.rewardShipment.prefecture,
                    })}
                    {payment.rewardShipment.city}
                    {payment.rewardShipment.address1}
                  </div>
                </dd>
              </>
            ) : null}
          </dl>
        </div>

        {payment.rewardUsage?.used && payment.rewardUsage.usedAt ? (
          <>
            <div className="w-full px-4">
              <div className="h-[1px] bg-border" />
            </div>

            <div className="flex flex-col gap-4 p-4">
              <h3 className="font-semibold">ご利用内容</h3>

              <dl className="grid grid-cols-[auto,auto] justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
                <dt>利用日時</dt>
                <dd className="text-right">
                  {dateFormat(
                    payment.rewardUsage?.usedAt,
                    "yyyy年M月d日 HH時mm分",
                  )}
                </dd>

                {payment.rewardUsage?.merchantStoreName ? (
                  <>
                    <dt>利用店舗</dt>
                    <dd className="text-right">
                      {payment.rewardUsage.merchantStoreName}
                    </dd>
                  </>
                ) : null}
              </dl>
            </div>
          </>
        ) : null}

        <div className="flex flex-col gap-6 p-3">
          {/** 商品履歴種別が「クーポン」か「サービス体験」、かつクーポン獲得済みかつ未利用、かつ利用期限切れでない場合のみ、クーポン適用ボタンを表示 */}
          {(payment.reward.category === "COUPON" ||
            payment.reward.category === "EXPERIENCE") &&
          payment.rewardUsage && // クーポン獲得済みかどうかのチェック
          !payment.rewardUsage.used && // 利用済みかどうかのチェック
          !isExpiredRewardAt(payment.reward.validUntil) ? ( // 利用期限切れかどうかのチェック
            <PointRewardCouponApplyButton
              paymentOrderId={paymentOrderId}
              store={
                payment.reward.merchantStoreId && payment.store
                  ? {
                      id: payment.reward.merchantStoreId,
                      name: payment.store.name,
                    }
                  : null
              }
            />
          ) : null}

          <Link
            href="/payment/point/rewards/history"
            className={buttonVariants({ variant: "secondary" })}
            prefetch={false}
          >
            一覧へ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { isExpiredRewardAt } from "@/app/_utils/point/reward/is-expired-reward-at";
import { db, merchants, providerDivisions } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { payments } from "@/db/schema/payment";
import { pointRewardUsage, pointRewards } from "@/db/schema/point";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { and, eq, isNotNull, or } from "drizzle-orm";

type Props = {
  paymentOrderId: string; // ポイント交換商品交換時のpaymentOrderId
  storeId: string;
};

/**
 * paymentOrderIdを元にpaymentとpointRewardとpointRewardUsageを取得する
 *
 * @param props - 支払い注文IDとストアID
 * @returns paymentとpointRewardとpointRewardUsageの情報
 */
export async function getPointRewardByPaymentOrderId(props: Props) {
  // ユーザーが店舗ユーザーかどうかチェックする
  const user = await checkStoreUserAccess(props.storeId, {
    checkPublished: true,
  });

  // paymentOrderIdに紐づくpaymentを取得
  const payment = await db
    .select({
      id: payments.id,
      userAccountId: payments.userAccountId,
      pointReward: {
        name: pointRewards.name,
        providerDivisionId: pointRewards.providerDivisionId,
        validUntil: pointRewards.validUntil,
        description: pointRewards.description,
        notice: pointRewards.notice,
        createdByMerchantId: pointRewards.createdByMerchantId,
        merchantId: pointRewards.merchantId,
        merchantStoreId: pointRewards.merchantStoreId,
      },
      usage: {
        used: pointRewardUsage.used,
      },
      providerDivision: {
        name: providerDivisions.name,
      },
      merchant: {
        name: merchants.name,
      },
    })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .leftJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .where(
      and(
        // 決済情報の注文IDが一致する決済情報を取得
        eq(payments.paymentOrderId, props.paymentOrderId),

        // 決済情報のステータスが成功している決済情報を取得
        eq(payments.status, PaymentStatusEnum.SUCCESS),

        // ポイント交換の決済情報を取得
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),

        // ポイント商品の種別がクーポンかサービス体験の場合のみ取得
        or(
          eq(pointRewards.category, PointRewardCategoryEnum.COUPON),
          eq(pointRewards.category, PointRewardCategoryEnum.EXPERIENCE),
        ),

        // 対象加盟店が存在していること
        isNotNull(pointRewards.merchantId),
      ),
    )
    .limit(1)
    .get();

  if (!payment || !payment.userAccountId) {
    return {
      ok: false,
      error: "無効なQRコードです。クーポンとしてご利用いただけません。",
    };
  }

  // 利用期限のチェック;
  if (isExpiredRewardAt(payment.pointReward.validUntil)) {
    return {
      ok: false,
      error: "クーポンの利用期限が切れているため、ご利用いただけません。",
    };
  }

  // 利用状況のチェック
  if (payment.usage?.used) {
    return {
      ok: false,
      error: "利用済みのクーポンのため、ご利用いただけません。",
    };
  }

  // 利用可能店舗のチェック
  // - 対象店舗が指定されている場合：現在の店舗と一致している必要がある
  // - 対象店舗が指定されていない場合：対象加盟店が現在の店舗の所属加盟店と一致している必要がある
  if (
    (payment.pointReward.merchantStoreId &&
      payment.pointReward.merchantStoreId !== props.storeId) ||
    payment.pointReward.merchantId !== user.store.merchantId
  ) {
    return {
      ok: false,
      error: "お客さまがご提示のクーポンは、この店舗ではご利用いただけません。",
    };
  }

  return {
    ok: true,
    data: {
      id: payment.id,
      userAccountId: payment.userAccountId,
      pointReward: {
        name: payment.pointReward.name,
        validUntil: payment.pointReward.validUntil,
        description: payment.pointReward.description,
        notice: payment.pointReward.notice,
        createdByMerchantId: payment.pointReward.createdByMerchantId,
        providerDivision: {
          id: payment.pointReward.providerDivisionId,
          name: payment.providerDivision?.name,
        },
        merchant: {
          name: payment.merchant?.name,
        },
      },
    },
  };
}

type AcquirePointRewardActionReturnDataType = {
  userAccountId: string | null;
  pointReward: {
    name: string;
    productIssuerName: string;
    validUntil: Date | null;
    description: string | null;
    notice: string | null;
  };
};

export type AcquirePointRewardActionReturnType =
  | {
      ok: true;
      data: AcquirePointRewardActionReturnDataType;
      error?: undefined;
    }
  | { ok: false; data?: undefined; error: string };

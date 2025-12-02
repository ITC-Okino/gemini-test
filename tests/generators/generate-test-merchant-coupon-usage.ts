import { db, merchantCouponUsages } from "@/db";
import { MerchantCouponUsageStatusEnum } from "@/db/schema/coupon.enum";

type MerchantCouponUsageInput = typeof merchantCouponUsages.$inferInsert;

/**
 * テスト用のクーポン利用履歴データを生成する関数のパラメーター
 */
export interface GenerateTestMerchantCouponUsageProps {
  merchantCouponId: string;
  userAccountId: string;
  name: string;
  merchantStoreName?: string;
  discountAmount?: MerchantCouponUsageInput["discountAmount"];
  acquiredAt?: MerchantCouponUsageInput["acquiredAt"];
  usedAt?: MerchantCouponUsageInput["usedAt"];
  status?: MerchantCouponUsageInput["status"];
}

/**
 * テスト用のクーポン利用履歴データの型
 */
export type TestMerchantCouponUsage = Awaited<
  ReturnType<typeof generateTestMerchantCouponUsage>
>;

/**
 * テスト用のクーポン利用履歴データを生成する
 */
export async function generateTestMerchantCouponUsage(
  props: GenerateTestMerchantCouponUsageProps,
) {
  const merchantCouponId = props.merchantCouponId;
  const userAccountId = props.userAccountId;
  const name = props.name;
  const merchantStoreName = props.merchantStoreName;
  const discountAmount = props.discountAmount;
  const acquiredAt = props.acquiredAt || new Date();
  const usedAt = props.usedAt;
  const status = props.status || MerchantCouponUsageStatusEnum.UNUSED;

  const [usage] = await db
    .insert(merchantCouponUsages)
    .values({
      merchantCouponId,
      userAccountId,
      name,
      merchantStoreName,
      discountAmount,
      acquiredAt,
      usedAt,
      status,
    })
    .returning();

  return usage;
}

/**
 * テスト用のクーポン利用履歴データを複数生成する
 */
export async function generateTestMerchantCouponUsages(
  length: number,
  props: (index: number) => GenerateTestMerchantCouponUsageProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestMerchantCouponUsage(props(index)),
    ),
  );
}

import { getShortId } from "@/core/lib/utils/id";
import { db, merchantCoupons } from "@/db";
import {
  CouponStatusEnum,
  MerchantCouponTypeEnum,
} from "@/db/schema/coupon.enum";

type MerchantCouponInput = typeof merchantCoupons.$inferInsert;

/**
 * テスト用のクーポンデータを生成する関数のパラメーター
 */
export interface GenerateTestMerchantCouponProps {
  merchantId: string;
  merchantStoreId?: string;
  name?: string;
  type?: MerchantCouponInput["type"];
  discountAmount?: MerchantCouponInput["discountAmount"];
  description?: MerchantCouponInput["description"];
  expiresAt?: MerchantCouponInput["expiresAt"];
  terms?: MerchantCouponInput["terms"];
  notes?: MerchantCouponInput["notes"];
  status?: MerchantCouponInput["status"];
  publishedChangedAt?: MerchantCouponInput["publishedChangedAt"];
}

/**
 * テスト用のクーポンデータの型
 */
export type TestMerchantCoupon = Awaited<
  ReturnType<typeof generateTestMerchantCoupon>
>;

/**
 * テスト用のクーポンデータを生成する
 */
export async function generateTestMerchantCoupon(
  props: GenerateTestMerchantCouponProps,
) {
  const merchantId = props.merchantId;
  const merchantStoreId = props.merchantStoreId;
  const name = props.name || `テストクーポン${getShortId(6)}`;
  const type = props.type || MerchantCouponTypeEnum.DISPLAY;
  const discountAmount = props.discountAmount || 1000;
  const description = props.description || "テストクーポンです。";
  const expiresAt =
    props.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30日後
  const terms = props.terms || "利用条件テスト";
  const notes = props.notes || "注意事項テスト";
  const status = props.status || CouponStatusEnum.ACTIVE;
  const publishedChangedAt = props.publishedChangedAt || new Date();

  const [coupon] = await db
    .insert(merchantCoupons)
    .values({
      merchantId,
      merchantStoreId,
      name,
      type,
      discountAmount,
      description,
      expiresAt,
      terms,
      notes,
      status,
      publishedChangedAt,
    })
    .returning();

  return coupon;
}

/**
 * テスト用のクーポンデータを複数生成する
 */
export async function generateTestMerchantCoupons(
  length: number,
  props: (index: number) => GenerateTestMerchantCouponProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestMerchantCoupon(props(index)),
    ),
  );
}

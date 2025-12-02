import { DateTime } from "@/core/lib/date";
import { PaymentTypeEnum, ProcessStatusEnum } from "../enum";
import { db, paymentOrders, paymentTransactions, payments } from "../index";
import { merchantCouponUsages, merchantCoupons } from "../schema/coupon";
import {
  CouponStatusEnum,
  MerchantCouponTypeEnum,
  MerchantCouponUsageStatusEnum,
} from "../schema/coupon.enum";
import { merchantStores, merchants } from "../schema/merchant";
import { userAccounts } from "../schema/user";

/**
 * 加盟店クーポン関連のseedデータを生成する
 */
export async function seedMerchantCouponRelatedData() {
  // 現在日時を取得
  const now = DateTime.now();

  // 1. 既存の加盟店データを取得
  const existingMerchants = await db.select().from(merchants);
  if (existingMerchants.length === 0) {
    throw new Error(
      "加盟店データが存在しません。先に加盟店のseedを実行してください。",
    );
  }

  // 2. 既存の加盟店店舗データを取得
  const existingStores = await db.select().from(merchantStores);
  if (existingStores.length === 0) {
    throw new Error(
      "加盟店店舗データが存在しません。先に加盟店店舗のseedを実行してください。",
    );
  }

  // 3. クーポンの作成
  const couponList = await db
    .insert(merchantCoupons)
    .values(
      Array.from({ length: 20 }, (_, i) => {
        const store = existingStores[i % existingStores.length];
        const merchant = existingMerchants.find(
          (m) => m.id === store.merchantId,
        );
        if (!merchant) {
          throw new Error(
            "加盟店データが存在しません。先に加盟店のseedを実行してください。",
          );
        }

        // 有効期限の設定を変更
        // インデックスに基づいて、期限切れ、間もなく期限切れ、通常の期限のパターンを作成
        let expiresAt: DateTime;
        if (i < 3) {
          // 期限切れ（5-10日前に期限切れ）
          expiresAt = now
            .minus({ days: 5 + Math.floor(Math.random() * 5) })
            .endOf("day");
        } else if (i < 6) {
          // 間もなく期限切れ（1-3日後）
          expiresAt = now
            .plus({ days: 1 + Math.floor(Math.random() * 3) })
            .endOf("day");
        } else {
          // 通常の期限（25-35日後）
          expiresAt = now
            .plus({ days: 25 + Math.floor(Math.random() * 10) })
            .endOf("day");
        }

        return {
          name: `${store.name}のお得なクーポン${i + 1}`,
          type:
            i % 2 === 0
              ? MerchantCouponTypeEnum.PAYMENT_LINKED
              : MerchantCouponTypeEnum.DISPLAY,
          discountAmount: (i + 1) * 100,
          description: `${store.name}で使える${(i + 1) * 100}円引きクーポンです。`,
          expiresAt: expiresAt.toJSDate(),
          terms: "・他のクーポンとの併用不可\n・1回限り使用可能",
          notes: "・予告なく終了する場合があります。",
          status:
            i % 3 === 0 ? CouponStatusEnum.INACTIVE : CouponStatusEnum.ACTIVE,
          merchantId: merchant.id,
          merchantStoreId: store.id,
        };
      }),
    )
    .returning();

  // 4. 既存のユーザーアカウントデータを取得
  const existingUsers = await db.select().from(userAccounts);
  if (existingUsers.length === 0) {
    throw new Error(
      "ユーザーアカウントデータが存在しません。先にユーザーアカウントのseedを実行してください。",
    );
  }

  // couponListのうち、利用履歴を作成したいクーポン（couponListからランダムで5件抜く）
  const createCouponUsages = couponList
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);

  await Promise.all(
    Array.from({ length: createCouponUsages.length * 2 }, async (_, i) => {
      const coupon = createCouponUsages[i % createCouponUsages.length];
      const user = existingUsers[i % existingUsers.length];
      const store = existingStores[i % existingStores.length];
      const isUsed = i % 2 === 0;

      // PaymentOrder の作成（ユニークなIDを生成するため、iを追加）
      const [paymentOrder] = await db
        .insert(paymentOrders)
        .values({
          userAccountId: user.id,
        })
        .returning();

      // クーポン利用履歴（交換）の決済データを作成
      const [payment] = await db
        .insert(payments)
        .values({
          type: PaymentTypeEnum.MERCHANT_COUPON_ISSUE,
          merchantStoreId: store.id,
          status: ProcessStatusEnum.SUCCESS,
          price: 0,
          userAccountId: user.id,
          paymentOrderId: paymentOrder.id,
        })
        .returning({ id: payments.id });

      await db.insert(paymentTransactions).values({
        paymentId: payment.id,
        type: "INTERNAL",
        status: "SUCCESS",
        orderNo: `ORDER-${payment.id}`,
        reqNo: `REQ-${payment.id}`,
        userAccountId: user.id,
        merchantId: coupon.merchantId,
        merchantStoreId: store.id,
        providerTerminalId: "1234567890",
      });

      // クーポン利用履歴を作成
      const [merchantCouponUsage] = await db
        .insert(merchantCouponUsages)
        .values({
          merchantCouponId: coupon.id,
          userAccountId: user.id,
          name: user.name,
          merchantStoreName: store.name,
          discountAmount: coupon.discountAmount,
          status: isUsed
            ? MerchantCouponUsageStatusEnum.USED
            : MerchantCouponUsageStatusEnum.UNUSED,
        })
        .returning({ id: merchantCouponUsages.id });

      // クーポン利用履歴（利用）の決済データを作成
      if (isUsed) {
        // PaymentOrder の作成（ユニークなIDを生成するため、iを追加）
        const [isUsedPaymentOrder] = await db
          .insert(paymentOrders)
          .values({
            userAccountId: user.id,
          })
          .returning();

        const [isUsedPayment] = await db
          .insert(payments)
          .values({
            type: PaymentTypeEnum.MERCHANT_COUPON_USE,
            merchantId: coupon.merchantId,
            merchantStoreId: store.id,
            status: ProcessStatusEnum.SUCCESS,
            price: 0,
            userAccountId: user.id,
            paymentOrderId: isUsedPaymentOrder.id,
          })
          .returning({ id: payments.id });

        await db.insert(paymentTransactions).values({
          paymentId: isUsedPayment.id,
          type: "INTERNAL",
          status: "SUCCESS",
          orderNo: `ORDER-${isUsedPayment.id}`,
          reqNo: `REQ-${isUsedPayment.id}`,
          userAccountId: user.id,
          merchantId: coupon.merchantId,
          merchantStoreId: store.id,
          providerTerminalId: "1234567890",
          merchantCouponUsageId: merchantCouponUsage.id,
        });
      }
    }),
  );
}

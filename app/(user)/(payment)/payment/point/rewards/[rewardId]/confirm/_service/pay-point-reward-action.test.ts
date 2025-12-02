import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { opGiftConfig } from "@/app/_config/op-gift/config";
import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
import { chargeCard } from "@/core/lib/coupon-system/services/card/charge";
import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import {
  db,
  payments,
  pointRewardDonation,
  pointRewardOPGift,
  pointRewardOPGiftCardStocks,
  pointRewardShipments,
  pointRewardUsage,
} from "@/db";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestOPGiftCardStock } from "@/tests/generators/generate-test-op-gift-card-stock";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { PayPointRewardModelType } from "./model";
import { payPointRewardAction } from "./pay-point-reward-action";

// テストの前にafterをモック
vi.mock("next/server", () => ({
  after: vi.fn().mockImplementation(async (callback) => {
    // 非同期関数を確実に実行して完了を待つ
    return await callback();
  }),
}));

// isOdakyuOneConnectedのモック
vi.mock("@/app/_service/oidc/odakyu-one/is-odakyu-one-connected", () => ({
  isOdakyuOneConnected: vi.fn().mockResolvedValue(true),
}));

describe("payPointRewardAction", async () => {
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  const testCard = await generateTestCard();

  const [
    pointCouponReward,
    pointProductReward,
    pointDonationReward,
    pointExperienceReward,
    pointOPGiftReward,
  ] = await Promise.all([
    generateTestPointReward({
      category: "COUPON",
      requiredPoint: 1000,
      merchantId: testMerchant.id,
    }),
    generateTestPointReward({ category: "PRODUCT", requiredPoint: 1000 }),
    generateTestPointReward({ category: "DONATION", requiredPoint: 1000 }),
    generateTestPointReward({
      category: "EXPERIENCE",
      requiredPoint: 1000,
      merchantId: testMerchant.id,
    }),
    generateTestPointReward({
      category: "OP_GIFT",
      requiredPoint: 1000,
    }),
  ]);

  // OPギフトコード在庫を作成（ユニークなgiftCodeを生成）
  const testGiftCode = `TEST${getId().substring(0, 8).toUpperCase()}`;
  await generateTestOPGiftCardStock({
    pointRewardId: pointOPGiftReward.id,
    giftCode: testGiftCode,
    point: 1000,
  });

  const pointExpiredCouponReward = await generateTestPointReward({
    category: "COUPON",
    requiredPoint: 1000,
    rewardEndAt: DateTime.now().minus({ days: 1 }).toJSDate(),
    merchantId: testMerchant.id,
  });

  beforeAll(async () => {
    // カードを有効化
    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: testCard.cardNo,
      pinCode: testCard.pinCode,
      userAccountId: testUserWithAccount.userAccount.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
    });

    // ポイントを付与（OPギフトのテスト分も含めて十分な量を付与）
    await chargeCard({
      type: "valuecard",
      methodType: null,
      cardNo: testCard.cardNo,
      pinCode: testCard.pinCode,
      point: 20000,
      userAccountId: testUserWithAccount.userAccount.id,
      merchantStoreTerminalId: testMerchantStore.terminalId,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("商品の種別が 'COUPON' の場合、正常に処理が完了すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "COUPON",
      rewardId: pointCouponReward.id,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) throw result.cause;

    // 利用記録が作成されていることを確認
    const usage = await db
      .select()
      .from(pointRewardUsage)
      .leftJoin(payments, eq(pointRewardUsage.id, payments.pointRewardUsageId))
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!usage) throw new Error("usage が取得できませんでした。");
    type PointRewardUsage = typeof usage.PointRewardUsage;
    expect(usage.PointRewardUsage).toEqual<PointRewardUsage>({
      id: expect.any(String),
      pointRewardId: pointCouponReward.id,
      name: testUserWithAccount.userAccount.name,
      used: false,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      usedAt: null,
      merchantStoreName: null,
    });

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.pointRewardId, pointCouponReward.id))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_REWARD",
      methodType: null,
      status: "SUCCESS",
      price: 1000,
      paymentOrderId: result.data.paymentOrderId,
      pointRewardId: pointCouponReward.id,
      pointRewardUsageId: usage.PointRewardUsage.id,
      merchantId: pointExperienceReward.merchantId,
    });
  });

  it("商品の種別が 'PRODUCT' の場合、正常に処理が完了すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "PRODUCT",
      rewardId: pointProductReward.id,
      count: 2,
      shipment: {
        name: "テスト太郎",
        address: {
          zip: "1000001",
          prefecture: "13",
          city: "千代田区",
          address1: "千代田1-1-1",
        },
      },
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 配送情報が作成されていることを確認
    const shipment = await db
      .select()
      .from(pointRewardShipments)
      .leftJoin(
        payments,
        eq(pointRewardShipments.id, payments.pointRewardShipmentId),
      )
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!shipment) throw new Error("shipment が取得できませんでした。");
    type PointRewardShipment = typeof shipment.PointRewardShipment;
    expect(shipment.PointRewardShipment).toEqual<PointRewardShipment>({
      id: expect.any(String),
      pointRewardId: pointProductReward.id,
      count: data.count,
      name: data.shipment.name,
      zip: data.shipment.address.zip,
      prefecture: data.shipment.address.prefecture,
      city: data.shipment.address.city,
      address1: data.shipment.address.address1,
      shipped: false,
      shippedAt: null,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.pointRewardId, pointProductReward.id))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_REWARD",
      methodType: null,
      status: "SUCCESS",
      price: 2000,
      paymentOrderId: result.data.paymentOrderId,
      pointRewardId: pointProductReward.id,
      pointRewardShipmentId: shipment.PointRewardShipment.id,
      merchantId: null,
    });
  });

  it("商品の種別が 'DONATION' の場合、正常に処理が完了すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "DONATION",
      rewardId: pointDonationReward.id,
      count: 3,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 寄付記録が作成されていることを確認
    const donation = await db
      .select()
      .from(pointRewardDonation)
      .leftJoin(
        payments,
        eq(pointRewardDonation.id, payments.pointRewardDonationId),
      )
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!donation) throw new Error("donation が取得できませんでした。");
    type PointRewardDonation = typeof donation.PointRewardDonation;
    expect(donation.PointRewardDonation).toEqual<PointRewardDonation>({
      id: expect.any(String),
      pointRewardId: pointDonationReward.id,
      name: testUserWithAccount.userAccount.name,
      count: data.count,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.pointRewardId, pointDonationReward.id))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_REWARD",
      methodType: null,
      status: "SUCCESS",
      price: 3000,
      paymentOrderId: result.data.paymentOrderId,
      pointRewardId: pointDonationReward.id,
      pointRewardDonationId: donation.PointRewardDonation.id,
      merchantId: null,
    });
  });

  it("商品の種別が 'EXPERIENCE' の場合、正常に処理が完了すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "EXPERIENCE",
      rewardId: pointExperienceReward.id,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 利用記録が作成されていることを確認
    const usage = await db
      .select()
      .from(pointRewardUsage)
      .leftJoin(payments, eq(pointRewardUsage.id, payments.pointRewardUsageId))
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!usage) throw new Error("usage が取得できませんでした。");
    type PointRewardUsage = typeof usage.PointRewardUsage;
    expect(usage.PointRewardUsage).toEqual<PointRewardUsage>({
      id: expect.any(String),
      pointRewardId: pointExperienceReward.id,
      name: testUserWithAccount.userAccount.name,
      used: false,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      usedAt: null,
      merchantStoreName: null,
    });

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.pointRewardId, pointExperienceReward.id))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_REWARD",
      methodType: null,
      status: "SUCCESS",
      price: 1000,
      paymentOrderId: result.data.paymentOrderId,
      pointRewardId: pointExperienceReward.id,
      pointRewardUsageId: usage.PointRewardUsage.id,
      merchantId: pointExperienceReward.merchantId,
    });
  });

  it("商品の終了日が過ぎている場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "COUPON",
      rewardId: pointExpiredCouponReward.id,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.title).toBe("ポイント交換商品が存在しません。");
  });

  it("交換数が上限数を超えている場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const pointProductRewardWithLimitCount = await generateTestPointReward({
      category: "PRODUCT",
      requiredPoint: 1000,
      limitCount: 1,
    });

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "PRODUCT",
      rewardId: pointProductRewardWithLimitCount.id,
      count: 1,
      shipment: {
        name: "テスト太郎",
        address: {
          zip: "1000001",
          prefecture: "13",
          city: "千代田区",
          address1: "千代田1-1-1",
        },
      },
    };

    // ポイント交換
    await payPointRewardAction({ data });
    const result = await payPointRewardAction({ data });

    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.title).toBe("交換数が上限数を超えています。");
  });

  it("ポイントが不足している場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報（十分に大きな数量でポイント不足をテスト）
    const data: PayPointRewardModelType = {
      rewardCategory: "DONATION",
      rewardId: pointDonationReward.id,
      count: 100,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.title).toBe("ポイント残高が不足しています。");
  });

  it("商品の種別が 'OP_GIFT' の場合、正常に処理が完了すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "OP_GIFT",
      rewardId: pointOPGiftReward.id,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) throw result.cause;

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_REWARD",
      methodType: null,
      status: "SUCCESS",
      price: 1000,
      paymentOrderId: result.data.paymentOrderId,
      pointRewardId: pointOPGiftReward.id,
      pointRewardOPGiftId: expect.any(String),
      merchantId: null,
    });

    // OPギフト記録が作成されていることを確認
    const opGift = await db
      .select()
      .from(pointRewardOPGift)
      .where(eq(pointRewardOPGift.id, payment.pointRewardOPGiftId!))
      .get();
    if (!opGift) throw new Error("opGift が取得できませんでした。");
    expect(opGift).toMatchObject<Partial<typeof opGift>>({
      id: expect.any(String),
      pointRewardId: pointOPGiftReward.id,
      giftCode: testGiftCode,
      expiresAt: expect.any(Date),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    // 有効期限がopGiftConfig.expirationDaysで計算されていることを確認
    // expiresAtは決済日時からexpirationDays日後であるべき
    const expectedExpiresAt = new Date(payment.tranAt!);
    expectedExpiresAt.setDate(
      expectedExpiresAt.getDate() + opGiftConfig.expirationDays,
    );
    // 数秒の誤差を許容
    expect(
      Math.abs(opGift.expiresAt.getTime() - expectedExpiresAt.getTime()),
    ).toBeLessThan(5000);
  });

  it("商品の種別が 'OP_GIFT' でodakyu one連携がない場合、エラーが返ること", async () => {
    const { isOdakyuOneConnected } = await import(
      "@/app/_service/oidc/odakyu-one/is-odakyu-one-connected"
    );
    vi.mocked(isOdakyuOneConnected).mockResolvedValueOnce(false);

    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: PayPointRewardModelType = {
      rewardCategory: "OP_GIFT",
      rewardId: pointOPGiftReward.id,
    };

    // ポイント交換
    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.title).toBe(
      "OPギフトの交換には小田急ONE IDとの連携が必要です。",
    );
  });

  it("OPギフトコードの競合状態を防ぐ（既にアクティベートされたコードは更新されない）", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 新しいギフトコード在庫を作成
    const conflictTestGiftCode = `CONFLICT${getId().substring(0, 8).toUpperCase()}`;
    const conflictStock = await generateTestOPGiftCardStock({
      pointRewardId: pointOPGiftReward.id,
      giftCode: conflictTestGiftCode,
      point: 1000,
    });

    // 手動で先にアクティベート（競合状態のシミュレーション：他のトランザクションが先にアクティベート）
    await db
      .update(pointRewardOPGiftCardStocks)
      .set({
        activated: true,
        activatedAt: DateTime.now().toJSDate(),
      })
      .where(eq(pointRewardOPGiftCardStocks.id, conflictStock.id));

    // 新しい在庫を追加（payPointRewardActionが選択できるように）
    const newStock = await generateTestOPGiftCardStock({
      pointRewardId: pointOPGiftReward.id,
      giftCode: `NEW${getId().substring(0, 8).toUpperCase()}`,
      point: 1000,
    });

    // payPointRewardActionを実行（新しい在庫が選択されるはず）
    const data: PayPointRewardModelType = {
      rewardCategory: "OP_GIFT",
      rewardId: pointOPGiftReward.id,
    };

    const result = await payPointRewardAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) throw result.cause;

    // 新しい在庫がアクティベートされたことを確認
    const newActivatedStock = await db
      .select()
      .from(pointRewardOPGiftCardStocks)
      .where(eq(pointRewardOPGiftCardStocks.id, newStock.id))
      .get();
    expect(newActivatedStock?.activated).toBe(true);

    // 最初のコードは既にアクティベートされたままであることを確認
    const stillActivatedStock = await db
      .select()
      .from(pointRewardOPGiftCardStocks)
      .where(eq(pointRewardOPGiftCardStocks.id, conflictStock.id))
      .get();
    expect(stillActivatedStock?.activated).toBe(true);
  });
});

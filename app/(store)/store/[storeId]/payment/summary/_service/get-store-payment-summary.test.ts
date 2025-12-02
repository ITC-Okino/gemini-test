import { siteConfig } from "@/app/_config/site-config";
import { db, payments } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { describe, expect, it, vi } from "vitest";
import { getStorePaymentSummary } from "./get-store-payment-summary";

vi.mock("@/app/_config/site-config", () => ({
  siteConfig: {
    operationMode: undefined,
  },
}));

describe("getStorePaymentSummary", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗
  const stores = await generateTestMerchantStores(1, () => ({
    merchantId: testMerchant.id,
    name: "テスト店舗",
    status: "ACTIVE",
  }));
  const store = stores[0];

  // テストデータの準備
  await db.insert(payments).values([
    {
      merchantId: testMerchant.id,
      merchantStoreId: store.id,
      type: PaymentTypeEnum.USE,
      status: PaymentStatusEnum.SUCCESS,
      price: 2200,
      tranAt: new Date("2024-01-01T10:00:00.000Z"),
      createdAt: new Date("2024-01-01T10:00:00.000Z"),
    },
    {
      merchantId: testMerchant.id,
      merchantStoreId: store.id,
      type: PaymentTypeEnum.RETURN,
      status: PaymentStatusEnum.SUCCESS,
      price: 550,
      tranAt: new Date("2024-01-01T11:00:00.000Z"),
      createdAt: new Date("2024-01-01T11:00:00.000Z"),
    },
    {
      merchantId: testMerchant.id,
      merchantStoreId: store.id,
      type: PaymentTypeEnum.CHARGE,
      status: PaymentStatusEnum.SUCCESS,
      price: 2200,
      tranAt: new Date("2024-01-01T12:00:00.000Z"),
      createdAt: new Date("2024-01-01T12:00:00.000Z"),
    },
    {
      merchantId: testMerchant.id,
      merchantStoreId: store.id,
      type: PaymentTypeEnum.CHARGE_CANCEL,
      status: PaymentStatusEnum.SUCCESS,
      price: 1100,
      tranAt: new Date("2024-01-01T13:00:00.000Z"),
      createdAt: new Date("2024-01-01T13:00:00.000Z"),
    },
    {
      merchantId: testMerchant.id,
      merchantStoreId: store.id,
      type: PaymentTypeEnum.USE,
      status: PaymentStatusEnum.SUCCESS,
      price: 1650,
      tranAt: new Date("2024-01-02T10:00:00.000Z"),
      createdAt: new Date("2024-01-02T10:00:00.000Z"),
    },
  ]);

  it("バリューモード: 店舗の取引集計を正常に取得できること", async () => {
    vi.mocked(siteConfig).operationMode = undefined;
    const result = await getStorePaymentSummary({
      storeId: store.id,
      from: new Date("2024-01-01T00:00:00.000Z"),
      to: new Date("2024-01-01T23:59:59.999Z"),
    });

    expect(result).toEqual({
      result: [
        {
          title: "売上",
          type: PaymentTypeEnum.USE,
          amount: 2200,
          count: 1,
        },
        {
          title: "返金",
          type: PaymentTypeEnum.RETURN,
          amount: 550,
          count: 1,
        },
        {
          title: "チャージ受付",
          type: PaymentTypeEnum.CHARGE,
          amount: 2200,
          count: 1,
        },
        {
          title: "チャージ取消",
          type: PaymentTypeEnum.CHARGE_CANCEL,
          amount: 1100,
          count: 1,
        },
        {
          title: "クーポン割引",
          type: PaymentTypeEnum.MERCHANT_COUPON_USE,
          amount: 0,
          count: 0,
        },
      ],
      totalAmount: 550, // (2200 - 550) - (2200 - 1100)
      totalCount: 4,
    });
  });

  it("ポイントモード: 店舗の取引集計を正常に取得できること", async () => {
    vi.mocked(siteConfig).operationMode = "point";
    const result = await getStorePaymentSummary({
      storeId: store.id,
      from: new Date("2024-01-01T00:00:00.000Z"),
      to: new Date("2024-01-01T23:59:59.999Z"),
    });

    expect(result).toEqual({
      result: [
        {
          title: "売上",
          type: PaymentTypeEnum.USE,
          amount: 2200,
          count: 1,
        },
        {
          title: "返金",
          type: PaymentTypeEnum.RETURN,
          amount: 550,
          count: 1,
        },
        {
          title: "クーポン割引",
          type: PaymentTypeEnum.MERCHANT_COUPON_USE,
          amount: 0,
          count: 0,
        },
      ],
      totalAmount: 1650, // 2200 - 550
      totalCount: 2,
    });
  });

  it("期間外のデータは含まれないこと", async () => {
    vi.mocked(siteConfig).operationMode = undefined;
    const result = await getStorePaymentSummary({
      storeId: store.id,
      from: new Date("2024-01-02T00:00:00.000Z"),
      to: new Date("2024-01-02T23:59:59.999Z"),
    });

    expect(result).toEqual({
      result: [
        {
          title: "売上",
          type: PaymentTypeEnum.USE,
          amount: 1650,
          count: 1,
        },
        {
          title: "返金",
          type: PaymentTypeEnum.RETURN,
          amount: 0,
          count: 0,
        },
        {
          title: "チャージ受付",
          type: PaymentTypeEnum.CHARGE,
          amount: 0,
          count: 0,
        },
        {
          title: "チャージ取消",
          type: PaymentTypeEnum.CHARGE_CANCEL,
          amount: 0,
          count: 0,
        },
        {
          title: "クーポン割引",
          type: PaymentTypeEnum.MERCHANT_COUPON_USE,
          amount: 0,
          count: 0,
        },
      ],
      totalAmount: 1650,
      totalCount: 1,
    });
  });
});

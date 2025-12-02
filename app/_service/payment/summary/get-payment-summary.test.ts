import { getId } from "@/core/lib/utils/id";
import { db, payments } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPaymentSummary } from "./get-payment-summary";

describe("getPaymentSummary", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  const testMerchantStoreCount = 2;
  const stores = await generateTestMerchantStores(
    testMerchantStoreCount,
    (index) => ({
      merchantId: testMerchant.id,
      name: `テスト店舗${index + 1}`,
      status: "ACTIVE",
    }),
  );

  // テストデータの準備
  await db.insert(payments).values([
    {
      id: getId(),
      merchantId: testMerchant.id,
      merchantStoreId: stores[0].id,
      type: PaymentTypeEnum.USE,
      status: PaymentStatusEnum.SUCCESS,
      price: 1100,
      tranAt: new Date("2024-01-01T10:00:00.000Z"),
    },
    {
      id: getId(),
      merchantId: testMerchant.id,
      merchantStoreId: stores[0].id,
      type: PaymentTypeEnum.USE_CANCEL,
      status: PaymentStatusEnum.SUCCESS,
      price: 550,
      tranAt: new Date("2024-01-01T11:00:00.000Z"),
    },
    {
      id: getId(),
      merchantId: testMerchant.id,
      merchantStoreId: stores[0].id,
      type: PaymentTypeEnum.CHARGE,
      status: PaymentStatusEnum.SUCCESS,
      price: 2200,
      tranAt: new Date("2024-01-01T12:00:00.000Z"),
    },
    {
      id: getId(),
      merchantId: testMerchant.id,
      merchantStoreId: stores[1].id,
      type: PaymentTypeEnum.USE,
      status: PaymentStatusEnum.SUCCESS,
      price: 3300,
      tranAt: new Date("2024-01-01T13:00:00.000Z"),
    },
    {
      id: getId(),
      merchantId: testMerchant.id,
      merchantStoreId: stores[0].id,
      type: PaymentTypeEnum.USE,
      status: PaymentStatusEnum.SUCCESS,
      price: 1650,
      tranAt: new Date("2024-01-02T10:00:00.000Z"),
    },
  ]);

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("決済サマリーを正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getPaymentSummary({
      merchantId: testMerchant.id,
      filter: {
        from: new Date("2024-01-01T00:00:00.000Z"),
        to: new Date("2024-01-01T23:59:59.999Z"),
      },
    });

    expect(result).toEqual({
      summary: {
        sales: 1650, // 1100 - 550
        transactionCount: 4,
      },
      data: expect.arrayContaining([
        {
          paymentType: "USE",
          value: 4400, // 1000 + 100 + 3000 + 300
          count: 2,
        },
        {
          paymentType: "RETURN",
          value: 550,
          count: 1,
        },
        {
          paymentType: "CHARGE",
          value: 2200,
          count: 1,
        },
        {
          paymentType: "CHARGE_CANCEL",
          value: 0,
          count: 0,
        },
      ]),
    });
  });

  it("店舗IDを指定して決済サマリーを取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getPaymentSummary({
      merchantId: testMerchant.id,
      filter: {
        from: new Date("2024-01-01T00:00:00.000Z"),
        to: new Date("2024-01-02T23:59:59.999Z"),
        store: stores[0].id,
      },
    });

    expect(result.summary.transactionCount).toBe(4);
    expect(result.data.find((d) => d.paymentType === "USE")?.count).toBe(2);
  });

  it("期間外のデータは含まれないこと", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getPaymentSummary({
      merchantId: testMerchant.id,
      filter: {
        from: new Date("2024-01-02T00:00:00.000Z"),
        to: new Date("2024-01-02T23:59:59.999Z"),
      },
    });

    expect(result.summary.transactionCount).toBe(1);
    expect(result.data.find((d) => d.paymentType === "USE")?.value).toBe(
      1650, // 1500 + 150
    );
  });

  // 下位権限チェック用のテスト店舗・店舗管理者
  const testLowerMerchantStore = (
    await generateTestMerchantStores(1, () => ({
      merchantId: testMerchant.id,
      name: "テスト店舗",
      status: "ACTIVE",
    }))
  )[0];
  const testLowerUserWithMerchantStore =
    await generateTestUserWithMerchantStore({
      merchantStoreId: testLowerMerchantStore.id,
    });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchantStore);
    await expect(
      getPaymentSummary({
        merchantId: testMerchant.id,
        filter: {
          from: new Date("2024-01-01T00:00:00.000Z"),
          to: new Date("2024-01-01T23:59:59.999Z"),
        },
      }),
    ).rejects.toThrow();
  });
});

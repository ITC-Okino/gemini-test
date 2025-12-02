import { DateTime } from "@/core/lib/date";
import { PaymentTypeEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPaymentHistories } from "./list-payment-histories";

describe("listPaymentHistories", async () => {
  // テスト用のデータを作成
  const testMerchant = await generateTestMerchant();
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗ユーザーを作成
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用の決済データを作成
  const testUsePayment = await generateTestPayment({
    type: PaymentTypeEnum.USE,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
  });
  await generateTestPayment({
    type: PaymentTypeEnum.RETURN,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
  });

  const todayFilter = {
    from: DateTime.now().startOf("day").toJSDate(),
    to: DateTime.now().endOf("day").toJSDate(),
  };

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗担当者が自店舗の決済履歴一覧を正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    // フィルターは期間が今日、種別は未指定（すべて）
    const result = await listPaymentHistories({
      storeId: testMerchantStore.id,
      filter: { ...todayFilter, types: ["USE"] },
    });

    expect(result.payments.length).toBeGreaterThanOrEqual(1);
    expect(result.payments[0]).toMatchObject({
      id: testUsePayment.id,
      type: testUsePayment.type,
      tranAt: testUsePayment.tranAt,
    });
  });

  it("決済期間を指定して決済履歴一覧を取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await listPaymentHistories({
      storeId: testMerchantStore.id,
      filter: {
        types: ["USE"],
        from: DateTime.now().minus({ days: 1 }).toJSDate(), // 1日前
        to: DateTime.now().plus({ days: 1 }).toJSDate(), // 1日後
      },
    });

    expect(result.payments).toHaveLength(1);
  });

  it("決済種別でフィルタリングして取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await listPaymentHistories({
      storeId: testMerchantStore.id,
      filter: {
        types: ["USE", "RETURN"],
        ...todayFilter,
      },
    });

    expect(result.payments).toHaveLength(2);
    // 決済履歴は新しい順に並んでいること
    expect(result.payments[0].type).toBe("RETURN");
    expect(result.payments[1].type).toBe("USE");
  });

  it("店舗と関連のある加盟店メンバーであれば、決済履歴一覧を取得できること", async () => {
    const testUser2 = await generateTestUser();
    const testMerchantMember = await generateTestMerchantMember({
      userId: testUser2.id,
      merchantId: testMerchant.id,
    });

    mockGetCurrentUser({
      ...testUser2,
      merchantMember: {
        id: testMerchantMember.id,
        name: testMerchantMember.name,
        status: testMerchantMember.status,
        merchant: testMerchant,
      },
    });

    const result = await listPaymentHistories({
      storeId: testMerchantStore.id,
      filter: {
        types: ["USE"],
        ...todayFilter,
      },
    });

    expect(result.payments).toHaveLength(1);
  });

  it("店舗担当者が他店舗の決済履歴一覧を取得しようとした場合、エラーがスローされること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const anotherMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    await expect(
      listPaymentHistories({
        storeId: anotherMerchantStore.id,
        filter: {
          ...todayFilter,
        },
      }),
    ).rejects.toThrow();
  });
});

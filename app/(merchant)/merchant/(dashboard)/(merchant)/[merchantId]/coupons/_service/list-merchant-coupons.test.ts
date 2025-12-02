import type { PageSizeEnum } from "@/core/types/data-table";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMerchantCoupons } from "./list-merchant-coupons";

describe("listMerchantCoupons", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店が紐づいたユーザーを作成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("クーポン一覧を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await listMerchantCoupons({
      merchantId: testMerchant.id,
    });

    expect(result.coupons).toBeDefined();
    expect(Array.isArray(result.coupons)).toBe(true);
    expect(result.count).toBeDefined();
    expect(typeof result.count).toBe("number");

    for (const coupon of result.coupons) {
      expect(coupon).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        type: expect.any(String),
        discountAmount: expect.any(Number),
        status: expect.any(String),
      });
    }
  });

  it("検索フィルターが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const searchName = "テストクーポン";

    const result = await listMerchantCoupons({
      merchantId: testMerchant.id,
      filter: { search: searchName },
    });

    expect(
      result.coupons.every((coupon) => coupon.name.includes(searchName)),
    ).toBe(true);
  });

  it("ページネーションが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const pageSize = 10 as PageSizeEnum;

    const result = await listMerchantCoupons({
      merchantId: testMerchant.id,
      pageSize,
    });

    expect(result.coupons.length).toBeLessThanOrEqual(pageSize);
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      listMerchantCoupons({
        merchantId: testAnotherMerchant.id,
      }),
    ).rejects.toThrow();
  });

  // 下位権限チェック用のテスト店舗・店舗管理者
  const testLowerMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  const testLowerUserWithMerchantStore =
    await generateTestUserWithMerchantStore({
      merchantStoreId: testLowerMerchantStore.id,
    });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    await expect(
      listMerchantCoupons({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});

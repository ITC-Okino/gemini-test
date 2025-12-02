import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchantByStoreId } from "./get-merchant-by-store-id";

describe("getMerchantByStoreId", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗担当者を作成
  const testMerchantStoreMember = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("店舗担当者が自店舗の加盟店情報を正常に取得できること", async () => {
    mockGetCurrentUser(testMerchantStoreMember);

    const result = await getMerchantByStoreId(testMerchantStore.id);

    expect(result).toMatchObject({
      id: testMerchant.id,
      name: testMerchant.name,
    });
  });

  it("店舗担当者が他店舗の加盟店情報を取得しようとした場合、エラーがスローされること", async () => {
    mockGetCurrentUser(testMerchantStoreMember);

    const anotherMerchant = await generateTestMerchant();

    const anotherMerchantStore = await generateTestMerchantStore({
      merchantId: anotherMerchant.id,
    });

    await expect(
      getMerchantByStoreId(anotherMerchantStore.id),
    ).rejects.toThrow();
  });
});

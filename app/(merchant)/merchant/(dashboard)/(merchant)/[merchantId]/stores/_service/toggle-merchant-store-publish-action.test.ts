import { db, merchantStores } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import toggleMerchantStorePublishAction from "./toggle-merchant-store-publish-action";

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
}));

describe("toggleMerchantStorePublishAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者ユーザー
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    published: false,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に店舗の公開状態を切り替えられること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await toggleMerchantStorePublishAction({
      merchantId: testMerchant.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.published).toBe(true);
    }
  });

  it("権限のないユーザーが店舗の公開状態を切り替えようとするとエラーになること", async () => {
    const unauthorizedUser = await generateTestUser({});
    mockCheckCurrentUser(unauthorizedUser);

    const result = await toggleMerchantStorePublishAction({
      merchantId: testMerchant.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("存在しない店舗の公開状態を切り替えようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await toggleMerchantStorePublishAction({
      merchantId: testMerchant.id,
      storeId: "non-existent-id",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効な店舗の公開状態を切り替えようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    // ステータスをINACTIVEに変更
    await db
      .update(merchantStores)
      .set({ status: "INACTIVE" })
      .where(eq(merchantStores.id, testMerchantStore.id));

    const result = await toggleMerchantStorePublishAction({
      merchantId: testMerchant.id,
      storeId: testMerchantStore.id,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});

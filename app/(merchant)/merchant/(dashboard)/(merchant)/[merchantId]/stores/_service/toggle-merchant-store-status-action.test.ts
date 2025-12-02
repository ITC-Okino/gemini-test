import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { ToggleMerchantStoreStatusModelType } from "./models";
import { toggleMerchantStoreStatusAction } from "./toggle-merchant-store-status-action";

describe("toggleMerchantStoreStatusAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者ユーザー
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に店舗のステータスを変更できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await toggleMerchantStoreStatusAction({
      data: {
        id: testMerchantStore.id,
        merchantId: testMerchant.id,
        status: "INACTIVE",
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toMatchObject({
        status: "INACTIVE",
      });
    }
  });

  it("権限のないユーザーが店舗のステータスを変更しようとするとエラーになること", async () => {
    const unauthorizedUser = await generateTestUser({});
    mockCheckCurrentUser(unauthorizedUser);

    const result = await toggleMerchantStoreStatusAction({
      data: {
        id: testMerchantStore.id,
        merchantId: testMerchant.id,
        status: "INACTIVE",
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効なデータで店舗のステータスを変更しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidData = {
      id: testMerchantStore.id,
      merchantId: testMerchant.id,
      status: "INVALID_STATUS",
    };

    const result = await toggleMerchantStoreStatusAction({
      data: invalidData as ToggleMerchantStoreStatusModelType,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("存在しない店舗のステータスを変更しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const nonExistentData = {
      id: "non-existent-id",
      status: "INACTIVE",
      merchantId: testMerchant.id,
    };

    const result = await toggleMerchantStoreStatusAction({
      data: nonExistentData as ToggleMerchantStoreStatusModelType,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});

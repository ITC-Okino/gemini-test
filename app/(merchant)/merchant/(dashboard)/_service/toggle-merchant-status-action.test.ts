import { errorMessages } from "@/core/lib/exceptions/error-message";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { ToggleMerchantStatusModelType } from "./models";
import { toggleMerchantStatusAction } from "./toggle-merchant-status-action";

describe("toggleMerchantStatusAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に加盟店のステータスを変更できること", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await toggleMerchantStatusAction({
      data: {
        id: testMerchant.id,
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

    const result = await toggleMerchantStatusAction({
      data: {
        id: testMerchant.id,
        status: "INACTIVE",
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効なデータで加盟店のステータスを変更しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const invalidData = {
      id: testMerchant.id,
      status: "INVALID_STATUS",
    };

    const result = await toggleMerchantStatusAction({
      data: invalidData as ToggleMerchantStatusModelType,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe(errorMessages.UnexpectedError);
    }
  });

  it("存在しない加盟店のステータスを変更しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const nonExistentData = {
      id: "non-existent-id",
      status: "INACTIVE",
    };

    const result = await toggleMerchantStatusAction({
      data: nonExistentData as ToggleMerchantStatusModelType,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe(errorMessages.UnexpectedError);
    }
  });
});

import { getProviderAlert } from "@/core/lib/alert/get-provider-alert";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { SetProviderCardStockAlertModelType } from "./models";
import { setProviderCardStockAlertAction } from "./set-card-stock-alert-action";

describe("setProviderCardStockAlertAction", async () => {
  const testUserWithProvider = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testProviderCardStockAlertInput = {
    cardStock: 100,
  } satisfies SetProviderCardStockAlertModelType;

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("カード在庫アラート設定を正常に更新できること", async () => {
    await mockCheckCurrentUser(testUserWithProvider);

    const result = await setProviderCardStockAlertAction({
      data: testProviderCardStockAlertInput,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }

    expect(result.data).toEqual({
      name: "残りカード枚数のアラート設定",
    });

    const savedAlert = await getProviderAlert();
    expect(savedAlert).toMatchObject({
      cardStock: testProviderCardStockAlertInput.cardStock,
    });
  });

  it("無効なデータでアラート設定更新に失敗すること", async () => {
    await mockCheckCurrentUser(testUserWithProvider);

    const invalidAlertData = {
      cardStock: -1, // 負の値は無効
    };

    const result = await setProviderCardStockAlertAction({
      data: invalidAlertData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("アクセス権のないユーザーからのリクエストでアラート設定更新に失敗すること", async () => {
    const unauthorizedUser = await generateTestUser({});
    await mockCheckCurrentUser(unauthorizedUser);

    const result = await setProviderCardStockAlertAction({
      data: testProviderCardStockAlertInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});

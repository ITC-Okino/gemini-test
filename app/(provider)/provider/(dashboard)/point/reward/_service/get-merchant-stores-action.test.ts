import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getId } from "@/core/lib/utils/id";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchantStoresAction } from "./get-merchant-stores-action";

describe("getMerchantStoresAction", async () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  // テスト用のユーザーを作成
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // テスト用のデータを作成
  const testMerchant = await generateTestMerchant();
  const testMerchantStores = await generateTestMerchantStores(2, (index) => ({
    merchantId: testMerchant.id,
    name: `テスト店舗${index + 1}-${getId()}`,
  }));

  it("正常に加盟店に紐づく店舗一覧が取得できる", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    // 実行
    const result = await getMerchantStoresAction({
      merchantId: testMerchant.id,
    });

    // 検証
    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data?.length).toBeGreaterThanOrEqual(2);

    // 挿入したテストデータが含まれているか確認
    const storeNames = result.data?.map((store) => store.name);
    expect(storeNames).toContain(testMerchantStores[0].name);
    expect(storeNames).toContain(testMerchantStores[1].name);
  });

  it("存在しない加盟店IDの場合は空の配列が返される", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await getMerchantStoresAction({
      merchantId: `${getId()}`,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data?.length).toBe(0);
  });

  it("権限のないユーザーの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "MEMBER", // ADMINより低い権限
    });
    mockCheckCurrentUser(testUser);

    const result = await getMerchantStoresAction({
      merchantId: getId(),
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause).toBeDefined();
  });
});

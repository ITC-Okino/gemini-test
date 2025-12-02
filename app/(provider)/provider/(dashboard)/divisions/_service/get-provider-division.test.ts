import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getProviderDivision } from "./get-provider-division";

describe("getProviderDivision", async () => {
  const testUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の部門情報を作成
  const testDivision = await generateTestProviderDivision();

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に部門情報が取得できる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await getProviderDivision({
      providerDivisionId: testDivision.id,
    });

    expect(result).toEqual({
      id: testDivision.id,
      customId: testDivision.customId,
      name: testDivision.name,
      signature: {
        content: testDivision.signature,
      },
    });
  });

  it("存在しないIDの場合は404エラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    await expect(
      getProviderDivision({
        providerDivisionId: "non-existent-id",
      }),
    ).rejects.toThrow();
  });

  it("自治体管理者より下位権限のユーザーが部門情報を取得しようとした場合はエラーが発生する", async () => {
    const testMerchant = await generateTestMerchant();
    const testUserWithMerchantMember = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantMember);

    await expect(
      getProviderDivision({
        providerDivisionId: testDivision.id,
      }),
    ).rejects.toThrow();
  });
});

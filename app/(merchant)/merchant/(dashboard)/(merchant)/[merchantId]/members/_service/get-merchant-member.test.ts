import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchantMember } from "./get-merchant-member";

describe("getMerchantMember", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店が紐づいたユーザーを作成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の加盟店メンバー
  const testMerchantMember = await generateTestMerchantMember({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("指定されたIDの加盟店メンバーを正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getMerchantMember({
      merchantId: testMerchant.id,
      merchantMemberId: testMerchantMember.id,
    });

    expect(result).toMatchObject({
      id: testMerchantMember.id,
      merchantId: testMerchant.id,
      name: testMerchantMember.name,
      nameKana: testMerchantMember.nameKana,
      status: testMerchantMember.status,
      user: {
        id: testMerchantMember.userId,
        email: expect.any(String),
      },
    });
  });

  it("存在しない加盟店メンバーIDの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchantMember({
        merchantId: testMerchant.id,
        merchantMemberId: "non-existent",
      }),
    ).rejects.toThrow();
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchantMember({
        merchantId: testAnotherMerchant.id,
        merchantMemberId: "non-existent",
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
      getMerchantMember({
        merchantId: testMerchant.id,
        merchantMemberId: testMerchantMember.id,
      }),
    ).rejects.toThrow();
  });
});

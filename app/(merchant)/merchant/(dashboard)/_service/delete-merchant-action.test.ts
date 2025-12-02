import { db, merchantMembers, merchants } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { deleteMerchantAction } from "./delete-merchant-action";

describe("deleteMerchantAction", async () => {
  // テスト用の自治体担当者
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に加盟店を削除できること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    const testMerchant = await generateTestMerchant({
      status: "INACTIVE", // 無効化状態の加盟店を作成
    });

    const result = await deleteMerchantAction({
      data: {
        id: testMerchant.id,
      },
    });

    expect(result.ok).toBe(true);

    // 加盟店が削除されたことを確認
    const deletedMerchant = await db
      .select()
      .from(merchants)
      .where(eq(merchants.id, testMerchant.id))
      .get();
    expect(deletedMerchant).toBeUndefined();
  });

  it("関連データが存在する場合、加盟店を削除できないこと", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    const testMerchant = await generateTestMerchant({
      status: "INACTIVE",
    });

    // 加盟店メンバーを作成
    await db.insert(merchantMembers).values({
      merchantId: testMerchant.id,
      userId: testUserWithProviderMember.id,
      name: "test-member",
      nameKana: "てすとめんばー",
      status: "ACTIVE",
    });

    const result = await deleteMerchantAction({
      data: {
        id: testMerchant.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("加盟店の削除に失敗しました");
    }

    // 加盟店が削除されていないことを確認
    const merchant = await db
      .select()
      .from(merchants)
      .where(eq(merchants.id, testMerchant.id))
      .get();
    expect(merchant).not.toBeUndefined();
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    // 下位権限チェック用のテスト加盟店管理者
    const testLowerMerchant = await generateTestMerchant();
    const testLowerUserWithMerchant = await generateTestUserWithMerchant({
      merchantId: testLowerMerchant.id,
    });

    mockCheckCurrentUser(testLowerUserWithMerchant);

    const result = await deleteMerchantAction({
      data: {
        id: testLowerMerchant.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("加盟店の削除に失敗しました");
    }

    // 加盟店が削除されていないことを確認
    const merchant = await db
      .select()
      .from(merchants)
      .where(eq(merchants.id, testLowerMerchant.id))
      .get();
    expect(merchant).not.toBeUndefined();
  });
});

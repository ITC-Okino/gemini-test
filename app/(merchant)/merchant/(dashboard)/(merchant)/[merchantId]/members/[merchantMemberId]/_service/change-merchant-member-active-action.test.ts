import { db, merchantMembers } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import {
  generateTestUserWithMerchant,
  getTestMerchantMemberFromUser,
} from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { changeMerchantMemberActiveAction } from "./change-merchant-member-active-action";

describe("changeMerchantMemberActiveAction", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店権限が紐づいたユーザーを生成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の加盟店ユーザーを取得
  const testMerchantMember = await getTestMerchantMemberFromUser(
    testUserWithMerchantAdmin,
  );

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店メンバーのアクティブ状態を正常に変更できること - アクティブ", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updateData = {
      id: testMerchantMember!.id,
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeMerchantMemberActiveAction({ data: updateData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok がfalseです");
    }

    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data.status).toBe(ActiveStatusEnum.INACTIVE);

      // データベースが正しく更新されているか確認
      const updatedMember = await db
        .select()
        .from(merchantMembers)
        .where(eq(merchantMembers.id, testMerchantMember!.id))
        .then((res) => res[0]);

      expect(updatedMember?.status).toBe(ActiveStatusEnum.INACTIVE);
    }
  });

  it("加盟店メンバーのアクティブ状態を正常に変更できること - 非アクティブ", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用のユーザーを作成
    const testUser = await generateTestUser();

    const inactiveMerchantMember = await db
      .insert(merchantMembers)
      .values({
        merchantId: testMerchant.id,
        status: ActiveStatusEnum.INACTIVE,
        name: "Test User",
        userId: testUser.id,
        nameKana: "テストユーザー",
      })
      .returning()
      .then((res) => res[0]);

    const updateData = {
      id: inactiveMerchantMember.id,
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    };

    const result = await changeMerchantMemberActiveAction({ data: updateData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok がfalseです");
    }

    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data.status).toBe(ActiveStatusEnum.ACTIVE);

      // データベースが正しく更新されているか確認
      const updatedMember = await db
        .select()
        .from(merchantMembers)
        .where(eq(merchantMembers.id, inactiveMerchantMember.id))
        .then((res) => res[0]);

      expect(updatedMember?.status).toBe(ActiveStatusEnum.ACTIVE);
    }
  });

  it("更新対象の加盟店メンバーが存在しない場合、エラーが返されること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updateData = {
      id: "invalid-merchant-member-id",
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeMerchantMemberActiveAction({ data: updateData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効な加盟店メンバーがアクセスした場合、エラーがスローされること", async () => {
    const invalidMerhant = await generateTestMerchant({
      status: "INACTIVE",
    });

    const invalidUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: invalidMerhant.id,
    });

    mockCheckCurrentUser(invalidUserWithMerchantAdmin);

    const updateData = {
      id: testMerchantMember!.id,
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeMerchantMemberActiveAction({ data: updateData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    // エラーがスローされること
    expect(result.cause).toBeDefined();
    if (!result.cause) {
      throw new Error("result.cause is undefined");
    }

    // エラーのメッセージが正しいこと
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店とユーザー
  const testAnotherMerchant = await generateTestMerchant();
  const testAnotherMerchantMember = await generateTestUserWithMerchant({
    merchantId: testAnotherMerchant.id,
  });
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testAnotherMerchantMember);

    const updateData = {
      id: testMerchantMember!.id,
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeMerchantMemberActiveAction({ data: updateData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    // エラーがスローされること
    expect(result.cause).toBeDefined();
    if (!result.cause) {
      throw new Error("result.cause is undefined");
    }

    // エラーのメッセージが正しいこと
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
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

    const updateData = {
      id: testMerchantMember!.id,
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeMerchantMemberActiveAction({ data: updateData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    // エラーがスローされること
    expect(result.cause).toBeDefined();
    if (!result.cause) {
      throw new Error("result.cause is undefined");
    }

    // エラーのメッセージが正しいこと
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

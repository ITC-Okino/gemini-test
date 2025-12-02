import { db, merchantMembers, users } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { randEmail } from "@ngneat/falso";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateMerchantMemberModelType } from "./models";
import { updateMerchantMemberAction } from "./update-merchant-member-action";

describe("updateMerchantMemberAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の加盟店ユーザー（変更対象）
  const testMerchantMember = await generateTestMerchantMember({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店メンバー情報を正常に更新できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updatedMemberData: UpdateMerchantMemberModelType = {
      id: testMerchantMember.id,
      merchantId: testMerchant.id,
      name: "更新された加盟店メンバー名",
      nameKana: "こうしんされたかめいてんめんばしめい",
      user: {
        email: randEmail(),
      },
    };

    const result = await updateMerchantMemberAction({
      data: updatedMemberData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data).toEqual({
        id: testMerchantMember.id,
      });
    }

    // データベースが正しく更新されているか確認
    const updatedMember = await db
      .select({
        id: merchantMembers.id,
        name: merchantMembers.name,
        nameKana: merchantMembers.nameKana,
        user: {
          email: users.email,
        },
      })
      .from(merchantMembers)
      .innerJoin(users, eq(users.id, merchantMembers.userId))
      .where(eq(merchantMembers.id, testMerchantMember.id))
      .get();

    expect(updatedMember).toMatchObject({
      name: updatedMemberData.name,
      nameKana: updatedMemberData.nameKana,
      user: {
        email: updatedMemberData.user?.email,
      },
    });
  });

  it("予期せぬフォーマットが含まれる値での加盟店メンバー更新に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidMemberData = {
      id: testMerchantMember.id,
      name: "", // 空の名前は無効
      nameKana: "", // 空の名前は無効
      User: {
        email: "invalid-email",
      },
    };

    const result = await updateMerchantMemberAction({
      data: {
        ...invalidMemberData,
        merchantId: testMerchant.id,
      },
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

  it("更新対象の加盟店メンバーが存在しない場合、エラーが返されること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updatedMemberData: UpdateMerchantMemberModelType = {
      id: "invalid-merchant-member-id",
      name: "更新された加盟店メンバー名",
      merchantId: testMerchant.id,
    };

    const result = await updateMerchantMemberAction({
      data: updatedMemberData,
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

  // 別の加盟店を作成
  const testAnotherMerchant = await generateTestMerchant();
  const testAnotherUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testAnotherMerchant.id,
  });
  it("変更対象の加盟店メンバーの変更を対象の加盟店と関連のない加盟店メンバーが実行している場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testAnotherUserWithMerchantAdmin);

    const updatedMemberData: UpdateMerchantMemberModelType = {
      id: testMerchantMember.id,
      name: "更新された加盟店メンバー名",
      merchantId: testMerchant.id,
    };

    const result = await updateMerchantMemberAction({
      data: updatedMemberData,
    });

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

  it("無効な加盟店メンバーがアクセスした場合、エラーがスローされること", async () => {
    const invalidMerhant = await generateTestMerchant({
      status: "INACTIVE",
    });

    const invalidUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: invalidMerhant.id,
    });

    mockCheckCurrentUser(invalidUserWithMerchantAdmin);

    const result = await updateMerchantMemberAction({
      data: {
        id: testMerchantMember.id,
        merchantId: testMerchant.id,
      },
    });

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

    const updatedMemberData: UpdateMerchantMemberModelType = {
      id: testMerchantMember.id,
      name: "更新された加盟店メンバー名",
      merchantId: testMerchant.id,
    };

    const result = await updateMerchantMemberAction({
      data: updatedMemberData,
    });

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

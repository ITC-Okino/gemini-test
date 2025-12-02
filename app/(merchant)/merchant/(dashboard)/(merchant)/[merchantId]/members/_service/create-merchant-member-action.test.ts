import { db, merchantMembers, users } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { randEmail } from "@ngneat/falso";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createMerchantMemberAction } from "./create-merchant-member-action";
import type { CreateMerchantMemberModelType } from "./models";

// signInActionのモックを追加
vi.mock("@/core/lib/auth/sign-in-action", () => ({
  signInAction: vi.fn().mockResolvedValue({
    ok: true,
    authUrl: "http://example.com/auth",
  }),
}));

// sendMailのモックを追加
vi.mock("@/core/lib/mail/send-mail", () => ({
  sendMail: vi.fn().mockResolvedValue(true),
}));

describe("createMerchantMemberAction", async () => {
  const testMerchant = await generateTestMerchant();

  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  const testMerchantMemberCreateInput: CreateMerchantMemberModelType = {
    merchantId: testMerchant.id,
    name: "テスト加盟店メンバー氏名",
    nameKana: "てすとかめいてんめんばしめい",
    user: {
      email: randEmail(),
    },
    status: ActiveStatusEnum.ACTIVE,
  };

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("新しい加盟店メンバーを正常に作成できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await createMerchantMemberAction({
      data: testMerchantMemberCreateInput,
    });
    // 正常終了したかどうか
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error();

    // 戻り値のチェック
    expect(result.data).toBeDefined();
    expect(result.data).toEqual({
      id: expect.any(String),
      email: testMerchantMemberCreateInput.user.email,
    });

    // データベースに正しく保存されているか確認
    if (!result.data) throw new Error();
    const savedMerchant = await db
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
      .where(eq(merchantMembers.id, result.data!.id))
      .get();

    expect(savedMerchant).toMatchObject({
      id: expect.any(String),
      name: testMerchantMemberCreateInput.name,
      nameKana: testMerchantMemberCreateInput.nameKana,
      user: {
        email: testMerchantMemberCreateInput.user.email,
      },
    });
  });

  it("予期せぬフォーマットが含まれる値でリクエストした場合、エラーが返されること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidData: CreateMerchantMemberModelType = {
      ...testMerchantMemberCreateInput,
      name: "", // 空文字は無効
      merchantId: "invalid-merchant-id", // 存在しない加盟店ID
      user: {
        email: "invalid-email", // 不正なメールアドレス
      },
    };

    const result = await createMerchantMemberAction({ data: invalidData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    const anotherMerchantMemberCreateInput = {
      ...testMerchantMemberCreateInput,
      merchantId: testAnotherMerchant.id,
    };

    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await createMerchantMemberAction({
      data: anotherMerchantMemberCreateInput,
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
      status: ActiveStatusEnum.INACTIVE,
    });

    const invalidUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: invalidMerhant.id,
    });

    mockCheckCurrentUser(invalidUserWithMerchantAdmin);

    const result = await createMerchantMemberAction({
      data: testMerchantMemberCreateInput,
    });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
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

    const result = await createMerchantMemberAction({
      data: testMerchantMemberCreateInput,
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

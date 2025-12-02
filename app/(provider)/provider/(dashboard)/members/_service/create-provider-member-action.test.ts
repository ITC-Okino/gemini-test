import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getId } from "@/core/lib/utils/id";
import { db, providerMembers, users } from "@/db";
import { ProviderMemberRoleEnum } from "@/db/enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq, getTableColumns } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createProviderMemberAction } from "./create-provider-member-action";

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

describe("createProviderMemberAction", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーを正常に作成できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);
    const email = `${getId().toLowerCase()}@example.com`;

    const memberData = {
      name: "太郎テスト",
      nameKana: "たろうてすと",
      role: ProviderMemberRoleEnum.MEMBER,
      user: { email },
    };

    const result = await createProviderMemberAction({ data: memberData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data).toEqual({
        id: expect.any(String),
        email: memberData.user.email,
      });

      // データベースに正しく保存されているか確認
      const savedMember = await db
        .select({
          ...getTableColumns(providerMembers),
          user: users,
        })
        .from(providerMembers)
        .innerJoin(users, eq(providerMembers.userId, users.id))
        .where(eq(providerMembers.id, result.data.id))
        .get();
      expect(savedMember).toMatchObject({
        name: memberData.name,
        nameKana: memberData.nameKana,
        role: memberData.role,
        status: "ACTIVE",
        user: {
          email: memberData.user.email,
        },
      });
    }
  });

  it("自治体ユーザーじゃないユーザーでメンバー作成しようとしたらエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const memberData = {
      name: "太郎テスト",
      nameKana: "たろうてすと",
      role: ProviderMemberRoleEnum.MEMBER,
      user: {
        email: "newtest@example.com",
      },
    };

    const result = await createProviderMemberAction({ data: memberData });
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe(errorMessages.UnexpectedError);
    }
  });

  it("無効なデータで自治体メンバー作成に失敗すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const invalidMemberData = {
      name: "", // 空の名前は無効
      nameKana: "てすと",
      role: ProviderMemberRoleEnum.MEMBER,
      user: {
        email: "invalid-email", // 無効なメールアドレス
      },
    };

    const result = await createProviderMemberAction({
      data: invalidMemberData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe(errorMessages.UnexpectedError);
    }
  });
});

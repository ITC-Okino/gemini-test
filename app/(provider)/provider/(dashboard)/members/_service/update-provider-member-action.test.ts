import { errorMessages } from "@/core/lib/exceptions/error-message";
import { db, providerMembers, users } from "@/db";
import { ProviderMemberRoleEnum } from "@/db/enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { generateTestUserWithSuper } from "@/tests/generators/generate-test-user-with-super";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { randEmail } from "@ngneat/falso";
import { eq, getTableColumns } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updateProviderMemberAction } from "./update-provider-member-action";

describe("updateProviderMemberAction", async () => {
  const testUserWithSuper = await generateTestUserWithSuper();

  const [testProviderMember] = await db
    .insert(providerMembers)
    .values({ userId: testUserWithSuper.id })
    .onConflictDoNothing({ target: providerMembers.userId })
    .returning();

  if (testProviderMember) {
    testUserWithSuper.providerMember = testProviderMember;
  }

  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithProviderMember2 = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーを正常に更新できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const updatedMemberData = {
      id: testUserWithProviderMember.providerMember.id,
      name: "更新された太郎テスト",
      nameKana: "こうしんされたたろうてすと",
      role: ProviderMemberRoleEnum.ADMIN,
      user: {
        email: randEmail(),
      },
    };

    const result = await updateProviderMemberAction({
      data: updatedMemberData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data).toEqual({
        id: testUserWithProviderMember.providerMember.id,
      });

      // データベースが正しく更新されているか確認
      const updatedMember = await db
        .select({
          ...getTableColumns(providerMembers),
          user: getTableColumns(users),
        })
        .from(providerMembers)
        .innerJoin(users, eq(providerMembers.userId, users.id))
        .where(
          eq(providerMembers.id, testUserWithProviderMember.providerMember.id),
        )
        .get();
      expect(updatedMember).toMatchObject({
        name: updatedMemberData.name,
        nameKana: updatedMemberData.nameKana,
        role: updatedMemberData.role,
        user: {
          email: updatedMemberData.user.email,
        },
      });
    }
  });

  it("自治体担当者以下の権限を持つユーザーは更新できないこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const updatedMemberData = {
      id: testUserWithProviderMember2.providerMember.id,
      name: "更新された太郎テスト",
      nameKana: "こうしんされたたろうてすと",
      role: ProviderMemberRoleEnum.ADMIN,
      User: {
        email: randEmail(),
      },
    };

    const result = await updateProviderMemberAction({
      data: updatedMemberData,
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

  it("自治体担当者も、自分自身であれば更新できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const updatedMemberData = {
      // checkCurrentUser と同じ ProviderMember を使用
      id: testUserWithProviderMember.providerMember.id,
      name: "更新された太郎テスト",
      nameKana: "こうしんされたたろうてすと",
      user: {
        email: randEmail(),
      },
    };

    const result = await updateProviderMemberAction({
      data: updatedMemberData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }

    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data.id).toBe(updatedMemberData.id);
    }

    // データベースが正しく更新されているか確認
    const updatedMember = await db
      .select({
        ...getTableColumns(providerMembers),
        user: getTableColumns(users),
      })
      .from(providerMembers)
      .innerJoin(users, eq(providerMembers.userId, users.id))
      .where(
        eq(providerMembers.id, testUserWithProviderMember.providerMember.id),
      )
      .get();
    expect(updatedMember).toMatchObject({
      name: updatedMemberData.name,
      nameKana: updatedMemberData.nameKana,
      user: {
        email: updatedMemberData.user.email,
      },
    });
  });

  it("更新権限が十分であり、自分自身でも権限は更新できないこと", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const updatedMemberData = {
      // checkCurrentUser と同じ ProviderMember を使用
      id: testUserWithProviderMember.providerMember.id,
      role: ProviderMemberRoleEnum.ADMIN,
    };

    const result = await updateProviderMemberAction({
      data: updatedMemberData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("自身の権限を変更することはできません。");
    }
  });

  it("スーパーユーザーは、自分自身の権限を変更できること", async () => {
    await mockCheckCurrentUser(testUserWithSuper);

    const updatedMemberData = {
      // checkCurrentUser と同じ ProviderMember を使用
      id: testUserWithSuper.providerMember!.id,
      role: ProviderMemberRoleEnum.ADMIN,
    };

    const result = await updateProviderMemberAction({
      data: updatedMemberData,
    });

    expect(result.ok).toBe(true);

    // データベースが正しく更新されているか確認
    const updatedMember = await db
      .select({
        role: providerMembers.role,
      })
      .from(providerMembers)
      .where(eq(providerMembers.id, testUserWithSuper.providerMember!.id))
      .get();

    expect(updatedMember?.role).toBe(ProviderMemberRoleEnum.ADMIN);
  });

  it("無効なデータで自治体メンバー更新に失敗すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const invalidMemberData = {
      id: testUserWithProviderMember.providerMember.id,
      name: "", // 空の名前は無効
      nameKana: "てすと",
      role: ProviderMemberRoleEnum.ADMIN,
      user: {
        email: "invalid-email", // 無効なメールアドレス
      },
    };

    const result = await updateProviderMemberAction({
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

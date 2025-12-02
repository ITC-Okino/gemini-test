import { errorMessages } from "@/core/lib/exceptions/error-message";
import { ActiveStatusEnum, db, providerMembers } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { changeProviderMemberActiveAction } from "./change-provider-member-active-action";

describe("changeProviderMemberActiveAction", async () => {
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

  it("自治体メンバーのアクティブ状態を正常に変更できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    // 変更対象のメンバーを取得
    const providerMember = testUserWithProviderMember.providerMember;

    const updateData = {
      id: providerMember.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeProviderMemberActiveAction({ data: updateData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data.status).toBe(ActiveStatusEnum.INACTIVE);

      // データベースが正しく更新されているか確認
      const updatedMember = await db
        .select()
        .from(providerMembers)
        .where(eq(providerMembers.id, providerMember.id))
        .get();
      expect(updatedMember?.status).toBe(ActiveStatusEnum.INACTIVE);
    }
  });

  it("自分自身のアクティブ状態を変更しようとするとエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    // checkCurrentUser と同じユーザーの Provider User を使用
    const providerMember = testUserWithProviderAdmin.providerMember;

    const updateData = {
      id: providerMember.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeProviderMemberActiveAction({ data: updateData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe(errorMessages.UnexpectedError);
    }
  });

  it("自身が管理者でない自治体のメンバーを更新しようとするとエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // 別ユーザーの Provider User を使用
    const providerMember = testUserWithProviderMember2.providerMember;

    const updateData = {
      id: providerMember.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeProviderMemberActiveAction({ data: updateData });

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

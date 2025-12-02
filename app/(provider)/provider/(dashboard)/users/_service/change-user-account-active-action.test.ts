import { db } from "@/db";
import { ActiveStatusEnum, userAccounts } from "@/db/schema";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { changeUserAccountActiveAction } from "./change-user-account-active-action";

describe("changeUserAccountActiveAction", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  const testUserAccount = testUserWithAccount.userAccount;

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユーザーアカウントのアクティブ状態を正常に変更できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const updateData = {
      id: testUserAccount.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeUserAccountActiveAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }

    // データベースが正しく更新されているか確認
    const [updatedUserAccount] = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.id, testUserAccount.id));

    expect(updatedUserAccount?.status).toBe(ActiveStatusEnum.INACTIVE);
  });

  it("権限のないユーザーでアクティブ状態を変更しようとするとエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const updateData = {
      id: testUserAccount.id,
      status: ActiveStatusEnum.INACTIVE,
    };

    const result = await changeUserAccountActiveAction({
      data: updateData,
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
});

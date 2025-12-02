import { afterAll, describe, expect, it, vi } from "vitest";

import type { PageSizeEnum } from "@/core/types/data-table";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import {
  generateTestUserWithProvider,
  generateTestUsersWithProvider,
} from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { listProviderMembers } from "./list-provider-members";

describe("listProviderMembers", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testProviderMemberCount = 2;
  await generateTestUsersWithProvider(testProviderMemberCount, () => ({
    role: "MEMBER",
  }));

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("自治体メンバーを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    // NOTE: このテストでは最低３つのユーザーを作成している
    const pageSize = (testProviderMemberCount + 1) as PageSizeEnum;

    const result = await listProviderMembers({
      pageSize,
    });

    expect(result.providerMembers).toHaveLength(pageSize);
    expect(result.count).toBeGreaterThanOrEqual(pageSize);
    for (const user of result.providerMembers) {
      expect(user).toMatchObject({
        id: expect.any(String),
        role: expect.any(String),
        status: expect.any(String),
        createdAt: expect.any(Date),
        user: {
          email: expect.anything(),
        },
      });
    }
  });

  it("検索文字列が正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listProviderMembers({
      filter: { search: testUserWithProviderMember.email || "" },
    });

    expect(
      result.providerMembers.every(
        ({ user }) => user.email === testUserWithProviderMember.email,
      ),
    ).toBe(true);
  });

  it("フィルターが正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listProviderMembers({
      filter: { status: "ACTIVE" },
    });

    expect(
      result.providerMembers.every((user) => user.status === "ACTIVE"),
    ).toBe(true);
  });

  it("ユーザーが自治体に所属していない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listProviderMembers()).rejects.toThrow();
  });
});

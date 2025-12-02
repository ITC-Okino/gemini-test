import type { PageSizeEnum } from "@/core/types/data-table";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listUserAccounts } from "./list-user-accounts";

describe("listUserAccounts", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("利用者アカウントを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listUserAccounts({
      page: 0,
      pageSize: 10 as PageSizeEnum,
    });

    expect(result.userAccounts.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.userAccounts[0]).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      user: {
        email: expect.any(String),
      },
      status: expect.any(String),
    });
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listUserAccounts()).rejects.toThrow();
  });

  it("フィルターが正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listUserAccounts({
      filter: { status: "ACTIVE" },
    });

    expect(result.userAccounts.every((user) => user.status === "ACTIVE")).toBe(
      true,
    );
  });

  it("検索フィルターが正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const searchTerm = testUserWithAccount.name!.substring(0, 3);
    const result = await listUserAccounts({
      filter: { search: searchTerm },
    });

    expect(
      result.userAccounts.some((user) => user.name.includes(searchTerm)),
    ).toBe(true);
  });

  it("取得結果のcountはlimit, offsetにかかわらず条件に合った全ての件数を取得できているかテスト", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const pageSize = 1 as PageSizeEnum;
    const resultWithLimit = await listUserAccounts({
      page: 0,
      pageSize,
    });

    const resultWithoutLimit = await listUserAccounts({
      page: 0,
      pageSize: 100 as PageSizeEnum, // assuming 100 is greater than the total number of user accounts
    });

    expect(resultWithLimit.count).toBe(resultWithoutLimit.count);
  });
});

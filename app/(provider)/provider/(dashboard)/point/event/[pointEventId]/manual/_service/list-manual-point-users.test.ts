import { db, userAccounts } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { listManualPointUsers } from "./list-manual-point-users";

describe("listManualPointUsers", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  const getUserAccount = await db
    .select({
      name: userAccounts.name,
      kana: userAccounts.kana,
      tel: userAccounts.tel,
      status: userAccounts.status,
      zip: userAccounts.zip,
      prefecture: userAccounts.prefecture,
      city: userAccounts.city,
    })
    .from(userAccounts)
    .where(eq(userAccounts.userId, testUserWithAccount.id))
    .limit(1)
    .get();

  if (!getUserAccount) {
    throw new Error("ユーザーが見つかりません");
  }

  it("検索条件に一致するユーザーを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const searchTerm = testUserWithAccount.name!.substring(0, 3);
    const result = await listManualPointUsers({
      filter: { search: searchTerm },
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: testUserWithAccount.userAccount?.id,
          name: getUserAccount.name,
          kana: getUserAccount.kana,
          tel: getUserAccount.tel,
          status: getUserAccount.status,
          zip: getUserAccount.zip,
          prefecture: getUserAccount.prefecture,
          city: getUserAccount.city,
          user: {
            email: testUserWithAccount.email,
          },
        }),
      ]),
    );
  });

  it("ユーザーが自治体の管理者でない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listManualPointUsers()).rejects.toThrow();
  });

  it("検索条件がない場合、空の配列が返されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listManualPointUsers();

    expect(result).toEqual([]);
  });
});

import { errorMessages } from "@/core/lib/exceptions/error-message";
import { db, users } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestMerchantStoreMember } from "@/tests/generators/generate-test-merchant-store-member";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkUniqueEmailAction } from "./check-unique-email-action";

describe("checkUniqueEmailAction", () => {
  let testProviderMember: Awaited<
    ReturnType<typeof generateTestUserWithProvider>
  >;
  let testMerchantMember: Awaited<
    ReturnType<typeof generateTestMerchantMember>
  >;
  let testMerchantStoreMember: Awaited<
    ReturnType<typeof generateTestMerchantStoreMember>
  >;
  let testMerchantStore: Awaited<ReturnType<typeof generateTestMerchantStore>>;
  let merchantMemberEmail: string;
  let merchantStoreMemberEmail: string;

  beforeAll(async () => {
    // ProviderMemberのテストデータを作成
    testProviderMember = await generateTestUserWithProvider({
      role: "MEMBER",
    });

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    testMerchantMember = await generateTestMerchantMember({
      merchantId: testMerchant.id,
    });
    merchantMemberEmail =
      (
        await db.query.users.findFirst({
          where: eq(users.id, testMerchantMember.userId),
        })
      )?.email ?? "";

    testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });
    const testUser = await generateTestUser({});
    testMerchantStoreMember = await generateTestMerchantStoreMember({
      merchantStoreId: testMerchantStore.id,
      userId: testUser.id,
    });

    merchantStoreMemberEmail =
      (
        await db.query.users.findFirst({
          where: eq(users.id, testMerchantStoreMember.userId),
        })
      )?.email ?? "";
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユニークなメールアドレスの場合、trueを返すこと", async () => {
    const result = await checkUniqueEmailAction("unique-email@example.com");
    expect(result).toBe(true);
  });

  it("ProviderMemberとして登録済みのメールアドレスの場合、falseを返すこと", async () => {
    const result = await checkUniqueEmailAction(testProviderMember.email!);
    expect(result).toBe(false);
  });

  it("MerchantMemberとして登録済みのメールアドレスの場合、falseを返すこと", async () => {
    const result = await checkUniqueEmailAction(merchantMemberEmail);
    expect(result).toBe(false);
  });

  it("MerchantStoreMemberとして登録済みのメールアドレスの場合、falseを返すこと", async () => {
    const result = await checkUniqueEmailAction(merchantStoreMemberEmail);
    expect(result).toBe(false);
  });

  it("エラーが発生した場合、エラーをスローすること", async () => {
    // モックを使用してエラーを発生させる
    vi.spyOn(db.query.users, "findFirst").mockRejectedValueOnce(
      new Error("Database error"),
    );

    await expect(
      checkUniqueEmailAction("error-email@example.com"),
    ).rejects.toThrow(errorMessages.UnexpectedError);
  });
});

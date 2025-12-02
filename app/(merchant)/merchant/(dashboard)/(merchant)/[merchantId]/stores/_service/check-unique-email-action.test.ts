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
  let testMerchant: Awaited<ReturnType<typeof generateTestMerchant>>;
  let testMerchant2: Awaited<ReturnType<typeof generateTestMerchant>>;
  let testMerchantStore: Awaited<ReturnType<typeof generateTestMerchantStore>>;
  let merchantMemberEmail: string;
  let merchantStoreMemberEmail: string;

  beforeAll(async () => {
    // ProviderMemberのテストデータを作成
    testProviderMember = await generateTestUserWithProvider({
      role: "MEMBER",
    });

    // テスト用の加盟店を作成
    testMerchant = await generateTestMerchant();
    testMerchant2 = await generateTestMerchant();
    testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    const testUser = await generateTestUser({});

    testMerchantMember = await generateTestMerchantMember({
      merchantId: testMerchant.id,
      userId: testUser.id,
    });

    const testUser2 = await generateTestUser({});

    testMerchantStoreMember = await generateTestMerchantStoreMember({
      merchantStoreId: testMerchantStore.id,
      userId: testUser2.id,
    });

    const user = await db.query.users.findFirst({
      where: eq(users.id, testMerchantMember.userId),
    });
    merchantMemberEmail = user?.email ?? "";

    const user2 = await db.query.users.findFirst({
      where: eq(users.id, testMerchantStoreMember.userId),
    });
    merchantStoreMemberEmail = user2?.email ?? "";
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユニークなメールアドレスの場合、trueを返すこと", async () => {
    const result = await checkUniqueEmailAction(
      testMerchant.id,
      "unique-email@example.com",
    );
    expect(result).toBe(true);
  });

  it("ProviderMemberとして登録済みのメールアドレスの場合、falseを返すこと", async () => {
    const result = await checkUniqueEmailAction(
      testMerchant.id,
      testProviderMember.email!,
    );
    expect(result).toBe(false);
  });

  it("同一MerchantのMerchantMemberとして登録済みのメールアドレスの場合、trueを返すこと", async () => {
    const result = await checkUniqueEmailAction(
      testMerchant.id,
      merchantMemberEmail!,
    );
    expect(result).toBe(true);
  });

  it("他MerchantのMerchantMemberとして登録済みのメールアドレスの場合、falseを返すこと", async () => {
    const result = await checkUniqueEmailAction(
      testMerchant2.id,
      merchantMemberEmail!,
    );
    expect(result).toBe(false);
  });

  it("同一MerchantのMerchantStoreMemberとして登録済みのメールアドレスの場合、trueを返すこと", async () => {
    const result = await checkUniqueEmailAction(
      testMerchant.id,
      merchantStoreMemberEmail!,
    );
    expect(result).toBe(true);
  });

  it("他MerchantのMerchantStoreMemberとして登録済みのメールアドレスの場合、falseを返すこと", async () => {
    const result = await checkUniqueEmailAction(
      testMerchant2.id,
      merchantStoreMemberEmail!,
    );
    expect(result).toBe(false);
  });

  it("エラーが発生した場合、エラーをスローすること", async () => {
    // モックを使用してエラーを発生させる
    vi.spyOn(db.query.users, "findFirst").mockRejectedValueOnce(
      new Error("Database error"),
    );

    await expect(
      checkUniqueEmailAction(testMerchant.id, "error-email@example.com"),
    ).rejects.toThrow("想定外のエラーが発生しました。");
  });

  it("存在しない加盟店IDの場合、エラーをスローすること", async () => {
    await expect(
      checkUniqueEmailAction("non-existent-id", "test@example.com"),
    ).rejects.toThrow("指定された加盟店が存在しません。");
  });
});

import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { bankAccounts, merchants } from "@/db/schema";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant"; // odo
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq, getTableColumns } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createMerchantAction } from "./create-merchant-action";
import type { CreateMerchantModelType } from "./models";

describe("createMerchantAction", async () => {
  // テスト用の自治体担当者
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });
  const customId = getId();

  // テストで使用する加盟店作成用の入力データ
  const testMerchantCreateInput: CreateMerchantModelType = {
    customId,
    name: "テスト加盟店",
    representative: "山田 太郎",
    representativeKana: "やまだ たろう",
    tel: "09012345678",
    address: {
      zip: "1500041",
      prefecture: "13",
      city: "渋谷区",
      address1: "渋谷1-1-1",
    },
    bankAccount: {
      bankCode: "0001",
      branchCode: "001",
      accountType: "CURRENT",
      accountNumber: "1234567",
      accountName: "TARO YAMADA",
    },
    terminalIds: "9999123456789, 8888123456789, 7777123456789",
  };

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店を正常に作成できること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    const result = await createMerchantAction({
      data: testMerchantCreateInput,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error();

    expect(result.data).toBeDefined();
    expect(result.data).toEqual({ id: expect.any(String) });

    // データベースに正しく保存されているか確認
    const savedMerchant = await db
      .select({
        ...getTableColumns(merchants),
        bankAccount: getTableColumns(bankAccounts),
      })
      .from(merchants)
      .where(eq(merchants.id, result.data.id))
      .leftJoin(bankAccounts, eq(merchants.bankAccountId, bankAccounts.id))
      .get();

    const input = testMerchantCreateInput;
    const inputAddress = testMerchantCreateInput.address;
    const inputBank = testMerchantCreateInput.bankAccount;
    expect(savedMerchant).toMatchObject({
      customId: input.customId,
      name: input.name,
      representative: input.representative,
      representativeKana: input.representativeKana,
      tel: input.tel,
      zip: inputAddress.zip,
      prefecture: inputAddress.prefecture,
      city: inputAddress.city,
      address1: inputAddress.address1,
      bankAccount: {
        bankCode: inputBank.bankCode,
        branchCode: inputBank.branchCode,
        accountType: inputBank.accountType,
        accountNumber: inputBank.accountNumber,
        accountName: inputBank.accountName,
      },
      terminalIds: input.terminalIds,
    });
  });

  it("予期せぬフォーマットが含まれる値で、加盟店の作成に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    const invalidMerchantCreateInput: CreateMerchantModelType = {
      ...testMerchantCreateInput,
      tel: "123456789012", // 11桁の数字文字列でない場合は無効
    };

    const result = await createMerchantAction({
      data: invalidMerchantCreateInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error();

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店の作成に失敗しました");
  });

  // 下位権限チェック用のテスト加盟店管理者
  const testLowerUserWithMerchant = await generateTestUserWithMerchant({
    merchantId: (await generateTestMerchant()).id,
  });
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchant);

    const result = await createMerchantAction({
      data: testMerchantCreateInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error();

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店の作成に失敗しました");
  });
});

import { getId } from "@/core/lib/utils/id";
import { bankAccounts, db, merchants } from "@/db";
import { randCompanyName, seed } from "@ngneat/falso";

/**
 * テスト用の加盟店データを生成する関数のパラメーター
 */
export interface GenerateTestMerchantProps {
  seed?: string;
  name?: string;
  status?: (typeof merchants.$inferInsert)["status"];
}

/**
 * テスト用の加盟店データの型
 */
export type TestMerchant = Awaited<ReturnType<typeof generateTestMerchant>>;

/**
 * テスト用の加盟店データを生成する
 */
export async function generateTestMerchant(
  props: GenerateTestMerchantProps = {},
) {
  // Seed が指定されている場合、乱数を生成する
  if (props.seed) {
    seed(props.seed);
  }

  const name = props.name || randCompanyName(); // 会社名で代用
  const status = props.status || "ACTIVE";

  // トランザクションを開始
  // 銀行口座情報を作成
  const [bankAccount] = await db
    .insert(bankAccounts)
    .values({
      bankCode: "123",
      branchCode: "456",
      accountType: "ORDINARY",
      accountNumber: "7890123",
      accountName: "John Doe",
    })
    .returning();

  // テスト用の加盟店を作成
  const [merchant] = await db
    .insert(merchants)
    .values({
      customId: getId(),
      name,
      status,
      representative: "テスト太郎",
      representativeKana: "テストタロウ",
      tel: "090123456",
      zip: "1500041",
      prefecture: "13",
      city: "渋谷区",
      address1: "渋谷1-1-1",
      bankAccountId: bankAccount.id,
    })
    .returning();

  return {
    ...merchant,
    bankAccount,
  };
}

/**
 * テスト用の加盟店データを複数生成する関数のパラメーター
 */
export interface GenerateTestMerchantsProps
  extends Omit<GenerateTestMerchantProps, "name" | "status"> {
  count: number;
  name?: (index: number) => string;
  status?: (index: number) => (typeof merchants.$inferInsert)["status"];
}

/**
 * テスト用の加盟店データを複数生成する
 */
export async function generateTestMerchants(props: GenerateTestMerchantsProps) {
  return Promise.all(
    Array.from({ length: props.count }).map((_, index) =>
      generateTestMerchant({
        ...props,
        name: props.name?.(index),
        status: props.status?.(index),
      }),
    ),
  );
}

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { bankAccounts, merchants } from "@/db";
import { eq } from "drizzle-orm";

/**
 * 指定されたIDの加盟店を取得する
 */
export async function getMerchant({
  merchantId,
}: {
  merchantId: string;
}) {
  const user = await checkCurrentUser();

  // ユーザーの権限をチェック（自治体担当者、もしくは、その上位権限）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  const result = await db
    .select({
      id: merchants.id,
      customId: merchants.customId,
      name: merchants.name,
      representative: merchants.representative,
      representativeKana: merchants.representativeKana,
      tel: merchants.tel,
      zip: merchants.zip,
      prefecture: merchants.prefecture,
      city: merchants.city,
      address1: merchants.address1,
      createdAt: merchants.createdAt,
      updatedAt: merchants.updatedAt,
      bankAccount: {
        id: bankAccounts.id,
        bankCode: bankAccounts.bankCode,
        branchCode: bankAccounts.branchCode,
        accountType: bankAccounts.accountType,
        accountNumber: bankAccounts.accountNumber,
        accountName: bankAccounts.accountName,
      },
      status: merchants.status,
      terminalIds: merchants.terminalIds,
    })
    .from(merchants)
    .leftJoin(bankAccounts, eq(merchants.bankAccountId, bankAccounts.id))
    .where(eq(merchants.id, merchantId))
    .limit(1)
    .get();

  if (!result) {
    throw new Error("Merchant not found");
  }

  // 自治体管理者チェック
  const hasProviderMember = checkUserAccess("provider", {
    role: "MEMBER",
    user,
    returnType: "boolean",
  });

  return {
    id: result.id,
    customId: result.customId,
    name: result.name,
    representative: result.representative,
    representativeKana: result.representativeKana,
    tel: result.tel,
    address: {
      zip: result.zip,
      prefecture: result.prefecture,
      city: result.city,
      address1: result.address1,
    },
    bankAccount: result.bankAccount,
    // 自治体メンバー以上がステータスを取得できる
    status: hasProviderMember ? result.status : null,
    terminalIds: result.terminalIds,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
  };
}

// 戻り値の型
export type GetMerchantType = Awaited<ReturnType<typeof getMerchant>>;

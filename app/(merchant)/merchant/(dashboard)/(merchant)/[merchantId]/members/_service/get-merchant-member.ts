import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { merchantMembers, users } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * 指定されたIDの加盟店メンバーを取得する
 */
export async function getMerchantMember({
  merchantId,
  merchantMemberId,
}: {
  merchantId: string;
  merchantMemberId: string;
}) {
  const user = await checkCurrentUser();

  // アクセス権のチェック
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // １件取得して返す
  const result = await db
    .select({
      id: merchantMembers.id,
      merchantId: merchantMembers.merchantId,
      name: merchantMembers.name,
      nameKana: merchantMembers.nameKana,
      status: merchantMembers.status,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(merchantMembers)
    .innerJoin(users, eq(merchantMembers.userId, users.id))
    .where(
      and(
        eq(merchantMembers.id, merchantMemberId),
        eq(merchantMembers.merchantId, merchantId),
      ),
    )
    .get();

  if (!result) {
    throw new Error("MerchantMember not found");
  }

  return result;
}

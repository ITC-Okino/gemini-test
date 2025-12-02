import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerMembers, users } from "@/db";
import { eq } from "drizzle-orm";

/**
 * 指定されたIDの自治体メンバーを取得する
 */
export async function getProviderMember(props: {
  providerMemberId: string;
}) {
  const { providerMemberId } = props;
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者・担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const result = await db
    .select({
      id: providerMembers.id,
      name: providerMembers.name,
      nameKana: providerMembers.nameKana,
      role: providerMembers.role,
      status: providerMembers.status,
      createdAt: providerMembers.createdAt,
      updatedAt: providerMembers.updatedAt,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(providerMembers)
    .innerJoin(users, eq(providerMembers.userId, users.id))
    .where(eq(providerMembers.id, providerMemberId))
    .get();

  if (!result) {
    throw new Error("Provider user not found");
  }

  return result;
}

// 戻り値の型
export type GetProviderMemberReturnType = Awaited<
  ReturnType<typeof getProviderMember>
>;

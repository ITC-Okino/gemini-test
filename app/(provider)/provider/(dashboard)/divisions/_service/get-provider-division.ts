import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerDivisions } from "@/db";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

/**
 * 指定されたIDの自治体部門を取得する
 */
export async function getProviderDivision(props: {
  providerDivisionId: string;
}) {
  const { providerDivisionId } = props;

  const user = await checkCurrentUser();

  // ユーザーの権限チェック（スーパーユーザー or 自治体の管理者・担当者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const result = await db
    .select({
      id: providerDivisions.id,
      customId: providerDivisions.customId,
      name: providerDivisions.name,
      signature: {
        content: providerDivisions.signature,
      },
    })
    .from(providerDivisions)
    .where(eq(providerDivisions.id, providerDivisionId))
    .limit(1)
    .get();

  if (!result) {
    notFound();
  }

  return result;
}

// 戻り値の型
export type GetProviderDivisionReturnType = Awaited<
  ReturnType<typeof getProviderDivision>
>;

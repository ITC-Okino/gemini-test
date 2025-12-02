"use server";

import { ActiveStatusEnum, db, userAccounts, users } from "@/db";
import { eq } from "drizzle-orm";

/**
 * ユーザーが非アクティブな場合は true を返す。
 */
export async function isInactiveUserStatusAction(email: string) {
  const userStatus = await db
    .select({ status: userAccounts.status })
    .from(userAccounts)
    .innerJoin(users, eq(users.id, userAccounts.userId))
    .where(eq(users.email, email))
    .get();

  return !!userStatus && userStatus.status !== ActiveStatusEnum.ACTIVE;
}

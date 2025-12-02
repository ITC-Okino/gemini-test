"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import {
  logServerAction,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { merchants } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";

const actionName = "listMerchantsCsvDownloadAction";

/**
 * 加盟店一覧をCSVダウンロード用に返す（一覧表示項目のみ）
 */
export async function listMerchantsCsvDownloadAction() {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  logServerAction({
    actionName,
    params: {},
    user,
  });

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const result = await db
    .select({
      customId: merchants.customId,
      name: merchants.name,
      address: {
        zip: merchants.zip,
        prefecture: merchants.prefecture,
        city: merchants.city,
        address1: merchants.address1,
      },
      tel: merchants.tel,
      status: merchants.status,
    })
    .from(merchants)
    .where(and(eq(merchants.status, "ACTIVE")))
    .orderBy(desc(merchants.createdAt));

  logServerActionSuccess({
    actionName,
    user,
  });

  return {
    ok: true,
    data: result,
  };
}

"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logServerActionError } from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchantStores } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { GetMerchantStoresModel } from "./models";

const actionName = "getMerchantStoresAction";

/**
 * 加盟店IDを元に所属する店舗を一覧で取得する
 * @param merchantId 加盟店ID
 * @returns 店舗一覧（id, nameの配列）
 */
export async function getMerchantStoresAction(props: {
  merchantId: string;
}): Promise<
  | { ok: true; data?: { id: string; name: string }[] }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    const parsed = parse(GetMerchantStoresModel, props);

    // 加盟店IDに紐づく店舗を取得
    const result = await db
      .select({
        id: merchantStores.id,
        name: merchantStores.name,
      })
      .from(merchantStores)
      .where(eq(merchantStores.merchantId, parsed.merchantId));

    return { ok: true, data: result };
  } catch (error) {
    if (error instanceof Error) {
      logServerActionError({
        actionName,
        error,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw error;
  }
}

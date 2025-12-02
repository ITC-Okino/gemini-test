"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { upsertUser } from "@/core/lib/auth/user/upsert";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { db, merchantStoreMembers, merchantStores } from "@/db";
import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import {
  UpdateMerchantStoreModel,
  type UpdateMerchantStoreModelType,
} from "./models";

const actionName = "updateMerchantStoreAction";

// 戻り値の型
type UpdateMerchantStoreReturnDataType = {
  id: string;
  merchantId: string;
  name: string;
  status: string;
  genre: string;
  description: string;
  zip: string;
  prefecture: string;
  city: string;
  address1: string;
  googleMapUrl: string;
  tel: string;
  email: string;
  terminalId: string;
  url: string | null;
  closedDay: string | null;
  businessHours: string | null;
  accountEmail: string;
};

/**
 * [概要]
 * 既存の加盟店店舗を更新する
 */
export async function updateMerchantStoreAction(props: {
  data: UpdateMerchantStoreModelType;
}): Promise<
  | { ok: true; data: UpdateMerchantStoreReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const merchantId = props.data.merchantId;

    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック
    checkMerchantMutationAccess({
      merchantId,
      user,
      type: "edit",
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = await parseAsync(UpdateMerchantStoreModel, props.data);

    const {
      id,
      merchantId: _,
      accountEmail,
      email,
      address: merchantStoreAddress,
      mapPosition: merchantStoreMapPosition,
      ...updateMerchantStoreData
    } = parsed;

    // 既存の加盟店店舗を更新
    const result = await db.transaction(async (tx) => {
      // 店舗情報の更新
      const [updatedStore] = await tx
        .update(merchantStores)
        .set({
          id,
          email: email ? email : "",
          ...updateMerchantStoreData,
          ...(merchantStoreAddress && {
            zip: merchantStoreAddress.zip,
            prefecture: merchantStoreAddress.prefecture,
            city: merchantStoreAddress.city,
            address1: merchantStoreAddress.address1,
          }),
          ...(merchantStoreMapPosition && {
            latitude: merchantStoreMapPosition.latitude,
            longitude: merchantStoreMapPosition.longitude,
          }),
        })
        .where(
          and(
            eq(merchantStores.id, id),
            eq(merchantStores.merchantId, merchantId),
          ),
        )
        .returning({
          id: merchantStores.id,
          merchantId: merchantStores.merchantId,
          name: merchantStores.name,
          status: merchantStores.status,
          genre: merchantStores.genre,
          description: merchantStores.description,
          zip: merchantStores.zip,
          prefecture: merchantStores.prefecture,
          city: merchantStores.city,
          address1: merchantStores.address1,
          googleMapUrl: merchantStores.googleMapUrl,
          latitude: merchantStores.latitude,
          longitude: merchantStores.longitude,
          access: merchantStores.access,
          tel: merchantStores.tel,
          email: merchantStores.email,
          terminalId: merchantStores.terminalId,
          url: merchantStores.url,
          closedDay: merchantStores.closedDay,
          businessHours: merchantStores.businessHours,
        });

      if (accountEmail) {
        // 新規ユーザーを作成または既存ユーザーを取得
        const user = await upsertUser({ email: accountEmail, tx });

        // 既存のMerchantStoreMemberレコードをupsert
        await tx
          .insert(merchantStoreMembers)
          .values({
            merchantStoreId: updatedStore.id,
            userId: user.id,
            name: user.name ?? updatedStore.name,
            nameKana: "",
            status: "ACTIVE",
          })
          .onConflictDoUpdate({
            target: [
              merchantStoreMembers.merchantStoreId,
              merchantStoreMembers.userId,
            ],
            set: {
              name: user.name ?? updatedStore.name,
              status: "ACTIVE",
            },
          });
      }

      return {
        ...updatedStore,
        accountEmail: accountEmail ?? "",
      };
    });

    // 店舗名またはジャンルが変更されている場合は店舗一覧キャッシュ削除
    if (
      updateMerchantStoreData.name !== undefined ||
      updateMerchantStoreData.genre !== undefined ||
      merchantStoreMapPosition?.latitude !== undefined ||
      merchantStoreMapPosition?.longitude !== undefined
    ) {
      revalidateTag("all-merchant-stores-list");
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    // その他のエラー
    throw e;
  }
}

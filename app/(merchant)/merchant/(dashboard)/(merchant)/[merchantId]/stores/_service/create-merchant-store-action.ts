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
import { db } from "@/db";
import { merchantStoreMembers, merchantStores } from "@/db";
import { revalidateTag } from "next/cache";
import { parseAsync } from "valibot";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import {
  CreateMerchantStoreModel,
  type CreateMerchantStoreModelType,
} from "./models";

const actionName = "createMerchantStoreAction";

// 戻り値の型
type CreateMerchantStoreReturnDataType = {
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
 * 新しい加盟店店舗を作成する
 */
export async function createMerchantStoreAction(props: {
  data: CreateMerchantStoreModelType;
}): Promise<
  | { ok: true; data: CreateMerchantStoreReturnDataType }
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
      type: "create",
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = await parseAsync(CreateMerchantStoreModel, props.data);
    const {
      accountEmail,
      email,
      address: merchantStoreAddress,
      mapPosition: merchantStoreMapPosition,
      ...createMerchantStoreData
    } = parsed;

    // 新規加盟店店舗作成
    const result = await db.transaction(async (tx) => {
      // 店舗の作成
      const [createdStore] = await tx
        .insert(merchantStores)
        .values({
          ...createMerchantStoreData,
          email: email ? email : "",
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
          status: "ACTIVE",
        })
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

      // 新規ユーザーを作成または既存ユーザーを取得
      const user = await upsertUser({
        email: accountEmail,
        emailVerified: true,
        tx,
      });

      // ユーザーと店舗の関連付け
      await tx.insert(merchantStoreMembers).values({
        merchantStoreId: createdStore.id,
        userId: user.id,
        name: createdStore.name,
        nameKana: "",
        status: "ACTIVE",
      });

      return { ...createdStore, accountEmail };
    });

    // 店舗一覧キャッシュ削除
    revalidateTag("all-merchant-stores-list");

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return {
      ok: true,
      data: result,
    };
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

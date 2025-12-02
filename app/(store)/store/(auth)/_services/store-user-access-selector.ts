import { merchantStores } from "@/db";

/** 店舗情報を取得するためのセレクタ */
export const storeUserAccessSelector = {
  id: merchantStores.id,
  name: merchantStores.name,
  status: merchantStores.status,
  published: merchantStores.published,
  merchantId: merchantStores.merchantId,
  terminalId: merchantStores.terminalId,
};

/** 店舗情報を取得するための結果型 */
export type StoreUserAccessResult = Pick<
  (typeof merchantStores)["$inferSelect"],
  keyof typeof storeUserAccessSelector
>;

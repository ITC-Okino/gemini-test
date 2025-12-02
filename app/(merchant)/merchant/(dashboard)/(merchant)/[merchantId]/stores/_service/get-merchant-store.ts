import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { merchantStoreMembers, merchantStores, users } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * 指定されたIDの加盟店店舗を取得する
 */
export async function getMerchantStore({
  merchantId,
  storeId,
}: {
  merchantId: string;
  storeId: string;
}) {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（店舗担当者とその上位権限のみ）
  checkUserAccess("merchant-store", {
    role: "MEMBER",
    user,
    merchantId,
    merchantStoreId: storeId,
  });

  const merchantStore = await db
    .select({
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
      mapPosition: {
        latitude: merchantStores.latitude,
        longitude: merchantStores.longitude,
      },
      access: merchantStores.access,
      tel: merchantStores.tel,
      email: merchantStores.email,
      terminalId: merchantStores.terminalId,
      url: merchantStores.url,
      closedDay: merchantStores.closedDay,
      businessHours: merchantStores.businessHours,
      published: merchantStores.published,
      createdAt: merchantStores.createdAt,
      updatedAt: merchantStores.updatedAt,
      accountEmail: users.email,
    })
    .from(merchantStores)
    .leftJoin(
      merchantStoreMembers,
      eq(merchantStores.id, merchantStoreMembers.merchantStoreId),
    )
    .leftJoin(users, eq(merchantStoreMembers.userId, users.id))
    .where(
      and(
        eq(merchantStores.id, storeId),
        eq(merchantStores.merchantId, merchantId),
      ),
    )
    .limit(1)
    .get();

  if (!merchantStore) {
    throw new Error("Merchant store not found");
  }

  const {
    zip,
    prefecture,
    city,
    address1,
    accountEmail,
    ...restMerchantStore
  } = merchantStore;

  return {
    ...restMerchantStore,
    accountEmail,
    address: {
      zip,
      prefecture,
      city,
      address1,
    },
  };
}

// 戻り値の型
export type GetMerchantStoreType = Awaited<ReturnType<typeof getMerchantStore>>;

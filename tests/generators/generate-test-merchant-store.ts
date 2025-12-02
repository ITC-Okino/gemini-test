import { getShortId } from "@/core/lib/utils/id";
import { db, merchantStores } from "@/db";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";
import { generateTerminalId } from "./generate-terminal-id";

type MerchantStoreInput = typeof merchantStores.$inferInsert;

/**
 * テスト用の加盟店店舗データを生成する関数のパラメーター
 */
export interface GenerateTestMerchantStoreProps {
  merchantId: string;
  name?: string;
  status?: MerchantStoreInput["status"];
  genre?: MerchantStoreInput["genre"];
  description?: MerchantStoreInput["description"];
  zip?: MerchantStoreInput["zip"];
  prefecture?: MerchantStoreInput["prefecture"];
  city?: MerchantStoreInput["city"];
  address1?: MerchantStoreInput["address1"];
  access?: MerchantStoreInput["access"];
  tel?: MerchantStoreInput["tel"];
  googleMapUrl?: MerchantStoreInput["googleMapUrl"];
  latitude?: MerchantStoreInput["latitude"];
  longitude?: MerchantStoreInput["longitude"];
  email?: MerchantStoreInput["email"];
  terminalId?: MerchantStoreInput["terminalId"];
  url?: MerchantStoreInput["url"];
  closedDay?: MerchantStoreInput["closedDay"];
  businessHours?: MerchantStoreInput["businessHours"];
  published?: MerchantStoreInput["published"];
}

/**
 * テスト用の加盟店店舗データの型
 */
export type TestMerchantStore = Awaited<
  ReturnType<typeof generateTestMerchantStore>
>;

/**
 * テスト用の加盟店店舗データを生成する
 */
export async function generateTestMerchantStore(
  props: GenerateTestMerchantStoreProps,
) {
  const merchantId = props.merchantId;
  const name = props.name || `テスト店舗${getShortId(6)}`;
  const status = props.status || "ACTIVE";
  const genre = props.genre || MerchantStoreGenreEnum.RESTAURANT;
  const description = props.description || "テスト店舗です。";
  const zip = props.zip || "123-4567";
  const prefecture = props.prefecture || "01";
  const city = props.city || "東京都千代田区";
  const address1 = props.address1 || "テスト町1-2-3";
  const access = props.access || "徒歩10分";
  const tel = props.tel || "03-1234-5678";
  const googleMapUrl = props.googleMapUrl || "https://www.google.com/maps";
  const latitude = props.latitude || 35.681236;
  const longitude = props.longitude || 139.767125;
  const email = props.email || "test@example.com";
  const terminalId = props.terminalId || generateTerminalId();
  const url = props.url || "https://www.example.com";
  const closedDay = props.closedDay || "1";
  const businessHours = props.businessHours || "1";
  const published = props.published ?? true;

  const [store] = await db
    .insert(merchantStores)
    .values({
      name,
      status,
      genre,
      description,
      zip,
      prefecture,
      city,
      address1,
      access,
      tel,
      googleMapUrl,
      latitude,
      longitude,
      email,
      terminalId,
      url,
      closedDay,
      businessHours,
      merchantId,
      published,
    })
    .returning();

  return store;
}

/**
 * テスト用の加盟店店舗データを複数生成する
 */
export async function generateTestMerchantStores(
  length: number,
  props: (index: number) => GenerateTestMerchantStoreProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestMerchantStore(props(index)),
    ),
  );
}

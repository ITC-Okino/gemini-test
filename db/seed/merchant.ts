/**
 * 加盟店関連データの生成
 *
 * ・加盟店
 * ・加盟店の銀行口座
 * ・加盟店メンバー
 * ・加盟店店舗
 * ・加盟店店舗メンバー
 */

import { siteConfig } from "@/app/_config/site-config";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import {
  bankAccounts,
  db,
  merchantMembers,
  merchantStoreMembers,
  merchantStores,
  merchants,
  users,
} from "..";
import { MerchantStoreGenreOptions } from "../schema/merchant.enum";
import { generateNumber } from "../seed";

/**
 * 加盟店の銀行口座を生成する
 *
 * @param length 生成する銀行口座の数
 * @returns 生成した銀行口座の配列
 */
async function seedBankAccount({ length }: { length: number }) {
  const bank = await db
    .insert(bankAccounts)
    .values(
      Array.from(
        { length },
        (_, index) =>
          ({
            accountName: "ﾃｽﾄｱｶｳﾝﾄ",
            accountNumber: `123456${index}`,
            bankCode: "0001",
            branchCode: "001",
            accountType: "ORDINARY" as const,
          }) satisfies typeof bankAccounts.$inferInsert,
      ),
    )
    .returning({
      id: bankAccounts.id,
    });

  return bank;
}

/**
 * 加盟店を生成する
 *
 * @returns 生成した加盟店の配列
 */
async function seedMerchant() {
  // 加盟店を追加
  const merchantCount = 2;
  const bank = await seedBankAccount({ length: merchantCount });
  const merchantList = await db
    .insert(merchants)
    .values(
      Array.from(
        { length: merchantCount },
        (_, index) =>
          ({
            name: `テスト加盟店${index + 1}`,
            tel: "09012345678",
            zip: "1234567",
            prefecture: "13",
            city: "千代田区",
            address1: "1-1-1",
            customId: `${123456 + index}`,
            representative: `テスト代表者${index + 1}`,
            representativeKana: `てすとだいひょうしゃ${index + 1}`,
            bankAccountId: bank[index].id,
            status: index + 1 === merchantCount ? "INACTIVE" : "ACTIVE", // indexが最後の加盟店は無効
          }) satisfies typeof merchants.$inferInsert,
      ),
    )
    .returning({
      id: merchants.id,
    });

  return merchantList;
}

/**
 * 加盟店メンバーを生成する
 *
 * @param merchantList 生成する加盟店の配列
 */
export async function seedMerchantMember(merchantList: { id: string }[]) {
  // 各加盟店に対して加盟店メンバーを追加する人数
  const merchantMemberCount = 3;

  const merchantUserList = await db
    .insert(users)
    .values(
      merchantList.flatMap((_, merchantIndex) =>
        // 各加盟店に対してメンバーを生成
        Array.from({ length: merchantMemberCount }, (_, memberIndex) => {
          // メンバー番号を計算 (加盟店ごとに1から始まる連番)
          const number = merchantIndex * merchantMemberCount + memberIndex + 1;

          // 各加盟店の最後のメンバーは無効状態とする
          const isInactive = memberIndex + 1 === merchantMemberCount;

          return {
            // メンバー名を生成
            // 無効メンバーの場合は "inactive" を先頭に付与
            name: `${isInactive ? "inactive " : ""}merchant member ${number}`,

            // メールアドレスを生成
            // 無効メンバーの場合は "-inactive" を付与
            email: `merchant-member${number}${isInactive ? "-inactive" : ""}@example.com`,
          } satisfies typeof users.$inferInsert;
        }),
      ),
    )
    .returning();

  // 加盟店メンバーをDBに登録
  await db.insert(merchantMembers).values(
    merchantUserList.map((user, index) => {
      // メンバーが所属する加盟店のインデックスを計算
      const merchantIndex = Math.floor(index / merchantMemberCount);

      // メールアドレスに "inactive" が含まれているかどうかで有効/無効を判定
      const isInactive = user.email?.includes("inactive");

      return {
        // メンバー名を生成 (無効の場合は先頭に "無効" を付与)
        name: `${isInactive ? "無効" : ""}加盟店メンバー${index + 1}`,
        // メンバー名(カナ)を生成 (無効の場合は先頭に "むこう" を付与)
        nameKana: `${isInactive ? "むこう" : ""}かめいてんめんばー`,
        // 所属する加盟店のIDを設定
        merchantId: merchantList[merchantIndex].id,
        // ステータスを設定 (無効メンバーの場合は INACTIVE)
        status: isInactive ? "INACTIVE" : "ACTIVE",
        userId: user.id,
      };
    }) satisfies (typeof merchantMembers.$inferInsert)[],
  );
}

/**
 * 加盟店店舗を生成する
 *
 * @param merchantList 生成する店舗の所属する加盟店の配列
 */
async function seedMerchantStore(merchantList: { id: string }[]) {
  // 店舗数（ジャンル数 + 非公開店舗用 + 無効店舗用 + 追加店舗数）
  const merchantStoreCount = merchantStoreGenreOptions.length + 1 + 1 + 4;

  // 店舗データを生成してDBに登録
  const merchantStoreList = await db
    .insert(merchantStores)
    .values(
      merchantList.flatMap((merchant, merchantIndex) =>
        Array.from({ length: merchantStoreCount }, (_, storeIndex) => {
          // 店舗番号を計算 (加盟店ごとにユニークな番号を振る)
          const number = merchantIndex * merchantStoreCount + storeIndex + 1;

          // 各加盟店の最後の店舗は無効状態とする
          const isInactive = storeIndex === merchantStoreCount - 1;
          // 各加盟店の最後から2番目の店舗は非公開状態とする
          const isUnpublished = storeIndex === merchantStoreCount - 2;

          return {
            merchantId: merchant.id,
            // 店舗名 (加盟店番号-店舗番号の形式)
            name: `テスト加盟店${merchantIndex + 1}-店舗${number}`,
            description: `テスト店舗 ${number}`,
            zip: "1234567",
            prefecture: "13",
            city: "千代田区",
            address1: "1-1-1",
            // 位置情報 (自治体の中心位置から±0.01度の範囲でランダムに設定)
            latitude:
              siteConfig.provider.settings.center.latitude +
              (Math.random() * 0.01 - 0.001),
            longitude:
              siteConfig.provider.settings.center.longitude +
              (Math.random() * 0.01 - 0.001),
            access: "JR新宿駅西口から徒歩約10分",
            tel: "09012345678",
            // メールアドレス (無効店舗の場合は "-inactive" を付与)
            email: `message-merchant-store${number - 1 ? `${number}` : ""}${isInactive ? "-inactive" : ""}@example.com`,
            // 店舗ジャンル (ランダムに選択)
            genre:
              MerchantStoreGenreOptions[
                Math.floor(Math.random() * MerchantStoreGenreOptions.length)
              ],
            // Google Maps URL
            googleMapUrl: "https://www.google.com",
            // 端末ID (13桁のランダムな数字)
            terminalId: generateNumber(13),
            // ステータス (無効店舗の場合は INACTIVE)
            status: isInactive ? "INACTIVE" : "ACTIVE",
            // 公開状態 (非公開店舗の場合は false)
            published: isUnpublished ? (false as boolean) : true,
          } satisfies typeof merchantStores.$inferInsert;
        }),
      ),
    )
    .returning({
      id: merchantStores.id,
      terminalId: merchantStores.terminalId,
    });

  return merchantStoreList;
}

/**
 * 店舗メンバーのシードデータを生成する
 *
 * [NOTE]
 * 店舗メンバーが無効になるケースは存在しないため、有効なユーザーのみを作成する
 *
 * @param merchantStoreList 店舗の配列
 * @returns 生成した店舗メンバーの配列
 */
async function seedMerchantStoreMember(merchantStoreList: { id: string }[]) {
  // 店舗メンバー用のユーザーを作成(重複メンバー用に1つ少なく作成)
  const merchantStoreMemberList = await db
    .insert(users)
    .values(
      Array.from({ length: merchantStoreList.length - 1 }, (_, index) => {
        const number = index + 1;
        return {
          name: `merchant store member ${number}`,
          email: `merchant-store-member${number}@example.com`,
        } satisfies typeof users.$inferInsert;
      }),
    )
    .returning({
      id: users.id,
    });

  await db.insert(merchantStoreMembers).values(
    Array.from({ length: merchantStoreList.length }, (_, index) => {
      return {
        name: `店舗${index + 1}メンバー${index + 1}`,
        nameKana: "てんぽめんばー",
        merchantStoreId: merchantStoreList[index].id,
        userId:
          index === merchantStoreList.length - 1
            ? merchantStoreMemberList[0].id
            : merchantStoreMemberList[index].id, // 最後の店舗メンバーは1件目の店舗メンバーと重複しているuser
        status: "ACTIVE",
      } satisfies typeof merchantStoreMembers.$inferInsert;
    }),
  );
}

export async function seedMerchantRelatedData() {
  const merchantList = await seedMerchant();
  await seedMerchantMember(merchantList);
  const merchantStoreList = await seedMerchantStore(merchantList);
  await seedMerchantStoreMember(merchantStoreList);

  return {
    merchantList,
    merchantStoreList,
  };
}

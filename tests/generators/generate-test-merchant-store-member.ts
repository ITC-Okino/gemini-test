import { db } from "@/db";
import { merchantStoreMembers } from "@/db/schema";

/**
 * テスト用の加盟店店舗担当者データを生成する関数のパラメーター
 */
export interface GenerateTestMerchantStoreMemberProps {
  merchantStoreId: string;
  userId: string;
  name?: string;
  nameKana?: string;
  status?: (typeof merchantStoreMembers.$inferInsert)["status"];
}

/**
 * テスト用の加盟店店舗担当者データを生成する。
 */
export async function generateTestMerchantStoreMember(
  props: GenerateTestMerchantStoreMemberProps,
) {
  const userId = props.userId;
  const merchantStoreId = props.merchantStoreId;

  const name = props.name || "テスト担当者";
  const nameKana = props.nameKana || "てすとたんとうしゃ";
  const status = props.status || "ACTIVE";

  const [user] = await db
    .insert(merchantStoreMembers)
    .values({
      name,
      nameKana,
      status,
      userId,
      merchantStoreId,
    })
    .returning();

  return user;
}

/**
 * テスト用の加盟店店舗担当者データの型
 */
export type TestMerchantStoreMember = Awaited<
  ReturnType<typeof generateTestMerchantStoreMember>
>;

/**
 * テスト用の加盟店店舗担当者データを複数生成する。
 */
export async function generateTestMerchantStoreMembers(
  length: number,
  props: (index: number) => GenerateTestMerchantStoreMemberProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestMerchantStoreMember(props(index)),
    ),
  );
}

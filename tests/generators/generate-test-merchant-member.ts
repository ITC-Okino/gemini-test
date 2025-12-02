import { db, merchantMembers } from "@/db";
import { randUserName, seed } from "@ngneat/falso";
import { generateTestUser } from "./generate-test-user";

/**
 * テスト用の加盟店メンバーデータを生成する関数のパラメーター
 */
export interface GenerateTestMerchantMemberProps {
  seed?: string;
  merchantId: string;
  userId?: string;
  name?: string;
  nameKana?: string;
  status?: (typeof merchantMembers.$inferInsert)["status"];
}

/**
 * テスト用の加盟店メンバーデータを生成する
 */
export async function generateTestMerchantMember(
  props: GenerateTestMerchantMemberProps,
) {
  // Seed が指定されている場合、乱数を生成する
  if (props.seed) {
    seed(props.seed);
  }

  let userId = props.userId;
  if (!userId) {
    const user = await generateTestUser({});
    userId = user.id;
  }

  const merchantId = props.merchantId;
  const name = props.name || randUserName();
  const nameKana = props.nameKana || name;
  const status = props.status || "ACTIVE";

  const [user] = await db
    .insert(merchantMembers)
    .values({
      name,
      nameKana,
      status,
      userId,
      merchantId,
    })
    .returning();

  return user;
}

/**
 * テスト用の加盟店メンバーデータの型
 */
export type TestMerchantMember = Awaited<
  ReturnType<typeof generateTestMerchantMember>
>;

/**
 * テスト用の加盟店メンバーデータを複数生成する関数のパラメーター
 */
export interface GenerateTestMerchantMembersProps
  extends Omit<
    GenerateTestMerchantMemberProps,
    "name" | "nameKana" | "role" | "status"
  > {
  count: number;
  name?: (index: number) => string;
  nameKana?: (index: number) => string;
  status?: (index: number) => (typeof merchantMembers.$inferInsert)["status"];
}

/**
 * テスト用の加盟店メンバーデータを生成する
 */
export async function generateTestMerchantMembers(
  props: GenerateTestMerchantMembersProps,
) {
  return Promise.all(
    Array.from({ length: props.count }).map((_, index) =>
      generateTestMerchantMember({
        ...props,
        name: props.name?.(index),
        nameKana: props.nameKana?.(index),
        status: props.status?.(index),
      }),
    ),
  );
}

import {
  type SessionUser,
  fetchSessionUser,
} from "@/core/lib/auth/user/session";
import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import {
  type ActiveStatus,
  GenderOptions,
  userAccounts,
  users,
} from "@/db/schema";
import {
  rand,
  randBetweenDate,
  randNumber,
  randUser,
  seed,
} from "@ngneat/falso";
import { eq } from "drizzle-orm";

/**
 * テスト用の利用者ユーザーの型
 */
export type TestUserWithAccount = Omit<SessionUser, "userAccount"> & {
  userAccount: NonNullable<SessionUser["userAccount"]>;
};

/**
 * テスト用の利用者ユーザーを作成して返却する型
 */
export type TestUserWithAccountProps = {
  seed?: string;
  userAccount?: {
    dateOfBirth?: string;
    status?: ActiveStatus;
    cancelScheduledDate?: string;
  };
};

/**
 * テスト用の利用者ユーザーを生成して返却する
 */
export async function generateTestUserWithAccount(
  props: TestUserWithAccountProps = {},
) {
  // seedが指定されていたら、それを使って乱数を生成する。
  if (props.seed) {
    seed(props.seed);
  }

  // ランダムなユーザー情報を生成
  const user = randUser();

  // メールアドレスが重複するので、getIdを使ってメールアドレスを生成
  const email = `${getId().toLowerCase()}@example.com`;

  // 都道府県コードをランダムに生成
  const randPref = randNumber({ min: 1, max: 47 });

  // 誕生日をランダムに生成
  const birthday = randBetweenDate({
    from: new Date("01/01/1980"),
    to: new Date("01/01/2005"),
  });

  // 性別をランダムに生成
  const gender = rand(GenderOptions);

  const [createdUser] = await db
    .insert(users)
    .values({
      email,
      emailVerified: true,
      name: user.username,
    })
    .onConflictDoNothing({
      target: users.email,
    })
    .returning();

  await db.insert(userAccounts).values({
    userId: createdUser.id,
    name: user.username,
    kana: user.username,
    zip: user.address.zipCode,
    prefecture: randPref.toString(),
    city: user.address.city,
    address1: user.address.street,
    tel: user.phone,
    status: props.userAccount?.status || "ACTIVE",
    dateOfBirth:
      props.userAccount?.dateOfBirth ||
      DateTime.fromJSDate(birthday).toFormat("yyyyMMdd"),
    cancelScheduledDate: props.userAccount?.cancelScheduledDate,
    gender,
  });

  const created = await fetchSessionUser({ email });
  if (!created) {
    throw new Error("User not created");
  }

  return created as TestUserWithAccount;
}

// generateTestUserWithAccountの返り値の型
export type TestUserWithAccountReturnType = Awaited<
  ReturnType<typeof generateTestUserWithAccount>
>;

/**
 * テスト用の加盟店メンバーを取得する。
 */
export async function getTestAccountFromUser(user: TestUserWithAccount) {
  const [account] = await db
    .select()
    .from(userAccounts)
    .where(eq(userAccounts.userId, user.id));

  if (!account) {
    throw new Error("Account not found");
  }

  return account;
}

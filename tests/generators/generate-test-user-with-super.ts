import { fetchSessionUser } from "@/core/lib/auth/user/session";
import type { SessionUser } from "@/core/lib/auth/user/session";
import { db } from "@/db";
import { users } from "@/db/schema";
import { randUser, seed } from "@ngneat/falso";

/**
 * テスト用のスーパーユーザーの型
 */
export type TestUserWithSuper = SessionUser;

/**
 * テスト用のユーザーを生成する関数のパラメーター
 */
export interface GenerateTestUserWithSuper {
  seed?: string;
}

/**
 * テスト用のスーパーユーザーを生成して返却する
 */
export async function generateTestUserWithSuper(
  props: GenerateTestUserWithSuper = {},
) {
  // seedが指定されていたら、それを使って乱数を生成する。
  if (props.seed) {
    seed(props.seed);
  }

  const user = randUser();

  // スーパーユーザーのメールアドレスを取得
  const emails = process.env.ADMIN_ROLE_EMAILS?.split(",") ?? [];
  const email = emails[0];
  if (!email) {
    throw new Error("スーパーユーザーが未設定です");
  }

  await db
    .insert(users)
    .values({
      email,
      emailVerified: true,
      name: user.username,
    })
    .onConflictDoNothing({
      target: users.email,
    });

  const userWithSuper = await fetchSessionUser({ email });
  if (!userWithSuper) {
    throw new Error("スーパーユーザーの作成に失敗しました");
  }

  return userWithSuper;
}

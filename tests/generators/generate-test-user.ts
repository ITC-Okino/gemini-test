import { fetchSessionUser } from "@/core/lib/auth/user/session";
import type { SessionUser } from "@/core/lib/auth/user/session";
import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { users } from "@/db/schema";
import { randUser, seed } from "@ngneat/falso";

/**
 * テスト用のユーザーを生成する関数のパラメーター
 */
export interface GenerateTestUser {
  seed?: string;
  email?: string;
}

/**
 * テスト用のユーザーの型
 */
export type TestUser = SessionUser;

/**
 * テスト用のユーザーを生成して返却する
 */
export async function generateTestUser(props: GenerateTestUser = {}) {
  // seedが指定されていたら、それを使って乱数を生成する。
  if (props.seed) {
    seed(props.seed);
  }

  const user = randUser();

  // メールアドレスが重複するので、getIdを使ってメールアドレスを生成
  const email = props.email || `${getId().toLowerCase()}@example.com`;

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

  const created = await fetchSessionUser({ email });
  if (!created) throw new Error("ユーザーの作成に失敗しました");

  return created as TestUser;
}

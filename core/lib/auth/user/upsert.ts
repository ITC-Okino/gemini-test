import { type TransactionType, db, users } from "@/db";
import { eq } from "drizzle-orm";

/**
 * ユーザーを作成した結果の型。
 */
export type UpsertUserReturnType = {
  id: string;
  name: string | null;
  email: string;
};

/**
 * メールアドレスでユーザーを検索し、存在しない場合は新規作成する。
 */
export async function upsertUser(props: {
  email: string;
  emailVerified?: boolean;
  tx?: TransactionType;
}): Promise<UpsertUserReturnType> {
  const email = props.email;
  const emailVerified = props.emailVerified;
  const tx = props.tx || (db as unknown as TransactionType);

  // 既存ユーザーの検索
  const existingUser = await tx
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .where(eq(users.email, email))
    .get();

  // 既存ユーザーが存在する場合はそのユーザーを返す
  if (existingUser?.email) {
    return {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
    };
  }

  // 新規ユーザーの作成
  const [newUser] = await tx
    .insert(users)
    .values({
      email,
      emailVerified,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      emailVerified: users.emailVerified,
    });

  // ユーザーの作成に失敗した場合はエラーを投げる
  if (!newUser.email) {
    throw new Error("ユーザーの作成に失敗しました。");
  }

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
  };
}

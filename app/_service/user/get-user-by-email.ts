import { db } from "@/db";

/**
 * メールアドレスからユーザーを取得する。\
 * ユーザーが存在しない場合は null を返す。
 */
export function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email),
    columns: {
      id: true,
      email: true,
    },
    with: {
      providerMember: {
        columns: {
          id: true,
        },
      },
      merchantMember: {
        columns: {
          id: true,
          merchantId: true,
          status: true,
        },
      },
      merchantStoreMembers: {
        columns: {
          id: true,
        },
        with: {
          merchantStore: {
            columns: {
              id: true,
              merchantId: true,
            },
          },
        },
      },
    },
  });
}

/**
 * メールアドレスからユーザーを取得する。
 */
export type GetUserByEmailReturnType = Awaited<
  ReturnType<typeof getUserByEmail>
>;

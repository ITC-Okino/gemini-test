import "@/core/lib/server-only";

import { db } from "@/db";
import { ActiveStatusEnum } from "@/db";

/**
 * メールアドレスをもとに認証で主に利用されるユーザーを取得する関数のオプション。
 */
export type FetchSessionUserOptions = {
  email: string;
};

/**
 * 認証で主に利用されるユーザー情報をメールアドレスをもとに取得する。
 */
export async function fetchUnsafeSessionUser({
  email,
}: FetchSessionUserOptions) {
  const user = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email),
    columns: {
      id: true,
      name: true,
      image: true,
      email: true,
      emailVerified: true,
    },
    with: {
      userAccount: {
        columns: {
          id: true,
          name: true,
          kana: true,
          zip: true,
          prefecture: true,
          city: true,
          address1: true,
          tel: true,
          gender: true,
          dateOfBirth: true,
          status: true,
          cancelScheduledDate: true,
          pointUsagePreference: true,
        },
        with: {
          userPersonalization: {
            columns: {
              id: true,
            },
          },
        },
      },
      providerMember: {
        columns: {
          id: true,
          name: true,
          nameKana: true,
          role: true,
          status: true,
        },
      },
      merchantMember: {
        columns: {
          id: true,
          name: true,
          status: true,
        },
        with: {
          merchant: {
            columns: {
              id: true,
              name: true,
              status: true,
            },
          },
        },
      },
      merchantStoreMembers: {
        columns: {
          id: true,
          name: true,
          status: true,
        },
        with: {
          merchantStore: {
            columns: {
              id: true,
              name: true,
              status: true,
              merchantId: true,
            },
          },
        },
        where: (merchantStoreMembers, { eq }) =>
          eq(merchantStoreMembers.status, ActiveStatusEnum.ACTIVE),
      },
    },
  });

  // ユーザーが存在しない場合は null を返す
  if (!user) {
    return null;
  }

  // ユーザーを返す
  return {
    // Base
    id: user.id,
    email: email,

    // Properties
    name: user.name,
    image: user.image,
    emailVerified: user.emailVerified,

    // Relations
    userAccount:
      user.userAccount && // 一般利用者アカウントの存在チェック
      user.userAccount.status === ActiveStatusEnum.ACTIVE
        ? user.userAccount
        : null,

    providerMember:
      user.providerMember && // 自治体ユーザー情報の存在チェック
      user.providerMember.status === ActiveStatusEnum.ACTIVE
        ? user.providerMember
        : null,

    merchantMember:
      user.merchantMember && // 加盟店ユーザー情報の存在チェック
      user.merchantMember.status === ActiveStatusEnum.ACTIVE &&
      user.merchantMember.merchant.status === ActiveStatusEnum.ACTIVE
        ? user.merchantMember
        : null,

    merchantStoreMembers: user.merchantStoreMembers.filter(
      (merchantStoreMember) =>
        merchantStoreMember.status === ActiveStatusEnum.ACTIVE &&
        merchantStoreMember.merchantStore.status === ActiveStatusEnum.ACTIVE,
    ),
  };
}

/**
 * 認証で主に利用されるユーザーの型。
 */
export type UnsafeSessionUser = NonNullable<
  Awaited<ReturnType<typeof fetchUnsafeSessionUser>>
>;

/**
 * 認証済みのユーザーを取得する。
 */
export async function fetchSessionUser({ email }: FetchSessionUserOptions) {
  const user = await fetchUnsafeSessionUser({ email });

  // ユーザーが存在しない場合は null を返す
  if (!user) {
    return null;
  }

  // メールアドレスがない場合は null を返す
  if (!user.email) {
    return null;
  }

  // メールアドレスが確認取れてない場合は null を返す
  if (!user.emailVerified) {
    return null;
  }

  // ユーザーを返す
  return user as typeof user &
    Omit<typeof user, "email" | "emailVerified"> & {
      email: string;
      emailVerified: true;
    };
}

/**
 * 認証済みのユーザーを取得する。
 */
export type SessionUser = NonNullable<
  Awaited<ReturnType<typeof fetchSessionUser>>
>;

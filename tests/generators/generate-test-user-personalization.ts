import { DateTime } from "@/core/lib/date";
import { db, userChildren, userPersonalizations } from "@/db";
import { seed } from "@ngneat/falso";
import { eq } from "drizzle-orm";

/**
 * テスト用のパーソナライズ情報を生成する関数のパラメーター
 */
export interface GenerateTestUserPersonalizationProps {
  seed?: string;
  userAccountId: string;
  providerArea?: string;
  married?: boolean;
  hasChildren?: boolean;
  interestedGenres?: string;
  createdAt?: Date;
  userChildren?: Array<{
    dateOfBirth: string;
    gender: "MAN" | "WOMAN" | null;
  }>;
}

/**
 * テスト用のパーソナライズ情報を生成する。
 */
export async function generateTestUserPersonalization(
  props: GenerateTestUserPersonalizationProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  // パーソナライズ情報を作成
  const [personalization] = await db
    .insert(userPersonalizations)
    .values({
      userAccountId: props.userAccountId,
      providerArea: props.providerArea,
      married: props.married ?? false,
      hasChildren: props.hasChildren ?? false,
      interestedGenres: props.interestedGenres,
      createdAt: props.createdAt,
    })
    .returning();

  // 子供情報を作成
  await db.insert(userChildren).values(
    (
      props.userChildren || [
        {
          dateOfBirth: DateTime.fromJSDate(new Date("2015-05-20")).toFormat(
            "yyyyMMdd",
          ),
          gender: "MAN",
        },
        {
          dateOfBirth: DateTime.fromJSDate(new Date("2018-08-15")).toFormat(
            "yyyyMMdd",
          ),
          gender: "WOMAN",
        },
      ]
    ).map((child) => ({
      userPersonalizationId: personalization.id,
      dateOfBirth: child.dateOfBirth,
      gender: child.gender,
    })),
  );

  const result = await db.query.userPersonalizations.findFirst({
    where: eq(userPersonalizations.id, personalization.id),
    with: {
      userChildren: true,
    },
  });

  if (!result) {
    throw new Error("パーソナライズ情報の作成に失敗しました。");
  }

  return result;
}

/**
 * テスト用のパーソナライズ情報を複数作成する。
 */
export async function generateTestUserPersonalizations(
  length: number,
  props: (index: number) => GenerateTestUserPersonalizationProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestUserPersonalization(props(index)),
    ),
  );
}

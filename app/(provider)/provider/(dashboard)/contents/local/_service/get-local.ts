"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { UnexpectedError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { convertBooleanToYesNoUnset } from "@/core/lib/utils/boolean";
import {
  contentsLocal,
  contentsLocalBody,
  contentsLocalCategories,
  db,
} from "@/db";
import { eq } from "drizzle-orm";
import { convertChildGenderToEnum } from "../../_service/utils/convert-gender";

/**
 * 地域情報を取得する
 */
export async function getLocal(id: string) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const local = await db
    .select({
      id: contentsLocal.id,
      title: contentsLocal.title,
      description: contentsLocal.description,
      slug: contentsLocal.slug,
      image: contentsLocal.imageUrl,
      linkUrl: contentsLocal.linkUrl,
      status: contentsLocal.status,
      categoryId: contentsLocal.categoryId,
      categoryName: contentsLocalCategories.name,
      body: {
        content: contentsLocalBody.content,
      },
      displayTarget: {
        displayTarget: contentsLocal.displayTarget,
        memberAgeMin: contentsLocal.memberAgeMin,
        memberAgeMax: contentsLocal.memberAgeMax,
        married: contentsLocal.married,
        hasChildren: contentsLocal.hasChildren,
        childGender: contentsLocal.childGender,
        childAgeMin: contentsLocal.childAgeMin,
        childAgeMax: contentsLocal.childAgeMax,
        residenceArea: contentsLocal.residenceArea,
        interestedGenres: contentsLocal.interestedGenres,
      },
    })
    .from(contentsLocal)
    .where(eq(contentsLocal.id, id))
    .leftJoin(
      contentsLocalCategories,
      eq(contentsLocal.categoryId, contentsLocalCategories.id),
    )
    .leftJoin(
      contentsLocalBody,
      eq(contentsLocal.id, contentsLocalBody.localId),
    )
    .get();

  if (!local) {
    throw new UnexpectedError("地域情報が見つかりません", {
      cause: {
        title: "地域情報が見つかりません",
        additionalData: { id },
      },
    });
  }

  return {
    ...local,
    displayTarget: {
      displayTarget: local.displayTarget.displayTarget,
      // ラジオの表示用に変換
      married: convertBooleanToYesNoUnset(local.displayTarget.married),
      // ラジオの表示用に変換
      hasChildren: convertBooleanToYesNoUnset(local.displayTarget.hasChildren),
      interestedGenres: local.displayTarget.interestedGenres,
      residenceArea: local.displayTarget.residenceArea,
      // 会員本人の年齢をグループに変換
      memberAge: {
        memberAgeMin: local.displayTarget.memberAgeMin,
        memberAgeMax: local.displayTarget.memberAgeMax,
      },
      // 子供の年齢をグループに変換
      childAge: {
        childAgeMin: local.displayTarget.childAgeMin,
        childAgeMax: local.displayTarget.childAgeMax,
      },
      // 子供の性別をグループに変換
      childGender: convertChildGenderToEnum(local.displayTarget.childGender),
    },
    publicUrl: `${process.env.NEXT_PUBLIC_APP_URL}/contents/local/${local.slug}`,
  };
}

export type GetLocalType = Awaited<ReturnType<typeof getLocal>>;

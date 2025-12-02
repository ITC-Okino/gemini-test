import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { NotFoundError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { convertBooleanToYesNoUnset } from "@/core/lib/utils/boolean";
import { db } from "@/db";
import { contentsProcessCategories } from "@/db/schema/contents";
import { eq } from "drizzle-orm";
import { convertChildGenderToEnum } from "../../../_service/utils/convert-gender";

type Props = {
  id: string;
};

/**
 * [概要]
 * 手続きカテゴリを取得する
 */
export async function getContentsProcessCategory({ id }: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const category = await db
    .select({
      id: contentsProcessCategories.id,
      name: contentsProcessCategories.name,
      displayOrder: contentsProcessCategories.displayOrder,
      displayTarget: {
        displayTarget: contentsProcessCategories.displayTarget,
        memberAgeMin: contentsProcessCategories.memberAgeMin,
        memberAgeMax: contentsProcessCategories.memberAgeMax,
        residenceArea: contentsProcessCategories.residenceArea,
        interestedGenres: contentsProcessCategories.interestedGenres,
        married: contentsProcessCategories.married,
        hasChildren: contentsProcessCategories.hasChildren,
        childGender: contentsProcessCategories.childGender,
        childAgeMin: contentsProcessCategories.childAgeMin,
        childAgeMax: contentsProcessCategories.childAgeMax,
      },
    })
    .from(contentsProcessCategories)
    .where(eq(contentsProcessCategories.id, id))
    .get();

  if (!category) {
    throw new NotFoundError("手続きカテゴリが見つかりません");
  }

  return {
    ...category,
    displayTarget: {
      ...category.displayTarget,
      // ラジオの表示用に変換
      married: convertBooleanToYesNoUnset(category.displayTarget.married),
      // ラジオの表示用に変換
      hasChildren: convertBooleanToYesNoUnset(
        category.displayTarget.hasChildren,
      ),
      interestedGenres: category.displayTarget.interestedGenres,
      residenceArea: category.displayTarget.residenceArea,
      // 会員本人の年齢をグループに変換
      memberAge: {
        memberAgeMin: category.displayTarget.memberAgeMin,
        memberAgeMax: category.displayTarget.memberAgeMax,
      },
      // 子供の年齢をグループに変換
      childAge: {
        childAgeMin: category.displayTarget.childAgeMin,
        childAgeMax: category.displayTarget.childAgeMax,
      },
      // 子供の性別をグループに変換
      childGender: convertChildGenderToEnum(category.displayTarget.childGender),
    },
  };
}

// 戻り値の型
export type GetContentsProcessCategoryType = Awaited<
  ReturnType<typeof getContentsProcessCategory>
>;

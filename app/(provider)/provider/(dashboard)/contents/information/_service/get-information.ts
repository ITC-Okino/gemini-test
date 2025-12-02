import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { NotFoundError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { convertBooleanToYesNoUnset } from "@/core/lib/utils/boolean";
import { contentsInformation, contentsInformationBody, db } from "@/db";
import { eq } from "drizzle-orm";
import { convertChildGenderToEnum } from "../../_service/utils/convert-gender";

/**
 * お知らせを取得する
 */
export async function getInformation(id: string) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者とその上位権限のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // お知らせの取得
  const [information] = await db
    .select({
      id: contentsInformation.id,
      title: contentsInformation.title,
      slug: contentsInformation.slug,
      status: contentsInformation.status,
      linkUrl: contentsInformation.linkUrl,
      searchCondition: contentsInformation.searchCondition,
      body: {
        content: contentsInformationBody.content,
      },
      displayTarget: {
        displayTarget: contentsInformation.displayTarget,
        searchCondition: contentsInformation.searchCondition,
        memberAgeMin: contentsInformation.memberAgeMin,
        memberAgeMax: contentsInformation.memberAgeMax,
        married: contentsInformation.married,
        hasChildren: contentsInformation.hasChildren,
        childGender: contentsInformation.childGender,
        childAgeMin: contentsInformation.childAgeMin,
        childAgeMax: contentsInformation.childAgeMax,
        residenceArea: contentsInformation.residenceArea,
        interestedGenres: contentsInformation.interestedGenres,
        priorityPeriod: contentsInformation.priorityPeriod,
      },
    })
    .from(contentsInformation)
    .leftJoin(
      contentsInformationBody,
      eq(contentsInformation.id, contentsInformationBody.informationId),
    )
    .where(eq(contentsInformation.id, id));

  if (!information) {
    throw new NotFoundError("お知らせが見つかりません");
  }

  return {
    ...information,
    displayTarget: {
      displayTarget: information.displayTarget.displayTarget,
      priorityPeriod: information.displayTarget.priorityPeriod,
      searchCondition: information.displayTarget.searchCondition,
      // ラジオの表示用に変換
      married: convertBooleanToYesNoUnset(information.displayTarget.married),
      // ラジオの表示用に変換
      hasChildren: convertBooleanToYesNoUnset(
        information.displayTarget.hasChildren,
      ),
      interestedGenres: information.displayTarget.interestedGenres,
      residenceArea: information.displayTarget.residenceArea,
      // 会員本人の年齢をグループに変換
      memberAge: {
        memberAgeMin: information.displayTarget.memberAgeMin,
        memberAgeMax: information.displayTarget.memberAgeMax,
      },
      // 子供の年齢をグループに変換
      childAge: {
        childAgeMin: information.displayTarget.childAgeMin,
        childAgeMax: information.displayTarget.childAgeMax,
      },
      // 子供の性別をグループに変換
      childGender: convertChildGenderToEnum(
        information.displayTarget.childGender,
      ),
    },
    publicUrl: `${process.env.NEXT_PUBLIC_APP_URL}/contents/info/${information.slug}`,
  };
}

// 戻り値の型
export type GetInformationType = Awaited<ReturnType<typeof getInformation>>;

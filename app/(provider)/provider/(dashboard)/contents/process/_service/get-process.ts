import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { UnexpectedError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { convertBooleanToYesNoUnset } from "@/core/lib/utils/boolean";
import { contentsProcess, contentsProcessCategories, db } from "@/db";
import { eq } from "drizzle-orm";
import { convertChildGenderToEnum } from "../../_service/utils/convert-gender";

/**
 * 手続き情報を取得する
 */
export async function getProcess(id: string) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const processContents = await db
    .select({
      id: contentsProcess.id,
      title: contentsProcess.title,
      iconUrl: contentsProcess.iconUrl,
      linkUrl: contentsProcess.linkUrl,
      status: contentsProcess.status,
      categoryId: contentsProcess.categoryId,
      categoryName: contentsProcessCategories.name,
      frequentlyUsed: contentsProcess.frequentlyUsed,
      displayOrder: contentsProcess.displayOrder,
      displayTarget: {
        displayTarget: contentsProcess.displayTarget,
        memberAgeMin: contentsProcess.memberAgeMin,
        memberAgeMax: contentsProcess.memberAgeMax,
        married: contentsProcess.married,
        hasChildren: contentsProcess.hasChildren,
        childGender: contentsProcess.childGender,
        childAgeMin: contentsProcess.childAgeMin,
        childAgeMax: contentsProcess.childAgeMax,
        residenceArea: contentsProcess.residenceArea,
        interestedGenres: contentsProcess.interestedGenres,
      },
    })
    .from(contentsProcess)
    .where(eq(contentsProcess.id, id))
    .leftJoin(
      contentsProcessCategories,
      eq(contentsProcess.categoryId, contentsProcessCategories.id),
    )
    .get();

  if (!processContents) {
    throw new UnexpectedError("手続き情報が見つかりません", {
      cause: {
        title: "手続き情報が見つかりません",
        additionalData: { id },
      },
    });
  }

  return {
    ...processContents,
    displayTarget: {
      displayTarget: processContents.displayTarget.displayTarget,
      // ラジオの表示用に変換
      married: convertBooleanToYesNoUnset(
        processContents.displayTarget.married,
      ),
      // ラジオの表示用に変換
      hasChildren: convertBooleanToYesNoUnset(
        processContents.displayTarget.hasChildren,
      ),
      interestedGenres: processContents.displayTarget.interestedGenres,
      residenceArea: processContents.displayTarget.residenceArea,
      // 会員本人の年齢をグループに変換
      memberAge: {
        memberAgeMin: processContents.displayTarget.memberAgeMin,
        memberAgeMax: processContents.displayTarget.memberAgeMax,
      },
      // 子供の年齢をグループに変換
      childAge: {
        childAgeMin: processContents.displayTarget.childAgeMin,
        childAgeMax: processContents.displayTarget.childAgeMax,
      },
      // 子供の性別をグループに変換
      childGender: convertChildGenderToEnum(
        processContents.displayTarget.childGender,
      ),
    },
    publicUrl: `${process.env.NEXT_PUBLIC_APP_URL}/process`,
  };
}

export type GetProcessType = Awaited<ReturnType<typeof getProcess>>;

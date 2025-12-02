import { type ChildGender, ChildGenderEnum } from "@/db/schema/user.enum";

/**
 * 性別指定なしの場合はnullに変換する
 */
export function convertChildGenderToNullable(
  gender: ChildGender | undefined | null,
) {
  return gender === ChildGenderEnum.UNSPECIFIED ? null : gender;
}

/**
 * nullの場合は性別指定なしに変換する
 */
export function convertChildGenderToEnum(
  gender: ChildGender | undefined | null,
) {
  return gender === null ? ChildGenderEnum.UNSPECIFIED : gender;
}

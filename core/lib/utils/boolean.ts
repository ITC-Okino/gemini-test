import { type YesNoUnset, YesNoUnsetEnum } from "@/db/schema/contents.enum";

/**
 * 真偽値をYesNoUnsetEnum型に変換する
 */
export const convertBooleanToYesNoUnset = (
  value: boolean | undefined | null,
): YesNoUnset => {
  if (value === true) return YesNoUnsetEnum.YES;
  if (value === false) return YesNoUnsetEnum.NO;
  return YesNoUnsetEnum.UNSET;
};

/**
 * "YES"/"NO" の文字列を boolean または null に変換する
 */
export function convertYesNoUnsetToBoolean(
  value: YesNoUnset | undefined | null,
): boolean | null {
  if (value === YesNoUnsetEnum.YES) return true;
  if (value === YesNoUnsetEnum.NO) return false;
  return null;
}

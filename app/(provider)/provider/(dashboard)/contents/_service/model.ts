import {
  optionalAgeSchema,
  yesNoUnsetSchema,
} from "@/core/lib/valibot/schemas/basic";
import { booleanSchema } from "@/core/lib/valibot/schemas/primitive";
import { ChildGenderEnum } from "@/db/enum";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import {
  enum_,
  forward,
  object,
  optional,
  partialCheck,
  pipe,
  record,
  string,
} from "valibot";

/**
 * 表示範囲の設定モデル
 */
export const BaseDisplayTargetModel = pipe(
  object({
    /** 表示範囲の設定 */
    displayTarget: enum_(DisplayTargetEnum),
    /** 会員年齢 */
    memberAge: optional(
      object({
        /** 会員年齢の下限 */
        memberAgeMin: optionalAgeSchema,
        /** 会員年齢の上限 */
        memberAgeMax: optionalAgeSchema,
      }),
    ),
    /** 結婚している */
    married: optional(yesNoUnsetSchema),
    /** 子供がいる */
    hasChildren: optional(yesNoUnsetSchema),
    /** 子供の性別指定 */
    childGender: optional(enum_(ChildGenderEnum)),
    /** 子供の年齢 */
    childAge: optional(
      object({
        /** 子供の年齢下限 */
        childAgeMin: optionalAgeSchema,
        /** 子供の年齢上限 */
        childAgeMax: optionalAgeSchema,
      }),
    ),
    /** 居住エリア（複数の場合はカンマ区切り） */
    residenceArea: optional(record(string(), booleanSchema)),
    /** 興味ジャンル（複数の場合はカンマ区切り） */
    interestedGenres: optional(record(string(), booleanSchema)),
  }),
  forward(
    // 会員年齢の下限が上限以下であるかチェックする
    partialCheck(
      [["memberAge"]],
      (input) => {
        if (!input.memberAge?.memberAgeMax || !input.memberAge?.memberAgeMin)
          return true;
        return input.memberAge?.memberAgeMin <= input.memberAge?.memberAgeMax;
      },
      "会員年齢の下限は上限以下である必要があります",
    ),
    ["memberAge", "memberAgeMax"],
  ),
  forward(
    // 子供の年齢の下限が上限以下であるかチェックする
    partialCheck(
      [["childAge"]],
      (input) => {
        if (!input.childAge?.childAgeMax || !input.childAge?.childAgeMin)
          return true;
        return input.childAge?.childAgeMin <= input.childAge?.childAgeMax;
      },
      "子どもの年齢の下限は上限以下である必要があります",
    ),
    ["childAge", "childAgeMax"],
  ),
);

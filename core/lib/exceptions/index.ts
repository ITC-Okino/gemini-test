import {
  type InferOutput,
  object,
  optional,
  picklist,
  record,
  string,
  unknown,
} from "valibot";
import type { ErrorResponseBody } from "./api-error-response";

// 対象データが見つからないエラー
export class NotFoundError extends Error {
  constructor(
    message = "Not found",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "NotFoundError";
  }
}

// 権限がないエラー
export class ForbiddenError extends Error {
  constructor(
    message = "Forbidden",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "ForbiddenError";
  }
}

// 認証されていないエラー
export class UnauthorizedError extends Error {
  constructor(
    message = "Unauthorized",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "UnauthorizedError";
  }
}

// バリデーションエラー
export class ValidationError extends Error {
  constructor(
    message = "Validation error",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "ValidationError";
  }
}

// 型エラー
export class InvalidTypeError extends Error {
  constructor(
    message = "Invalid Type error",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "InvalidTypeError";
  }
}

// 意図しないエラー
export class UnexpectedError extends Error {
  constructor(
    message = "Unexpected error",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "UnexpectedError";
  }
}

export class PaynowSettingNotEnabledError extends Error {
  constructor(
    message = "PaynowSetting not enabled",
    options: { cause?: ErrorResponseBody } = {
      cause: {
        title: "登録に失敗しました",
        description:
          "対象スタッフが有効ではないか、前払いが利用不可になっています。",
      },
    },
  ) {
    super(message, options);
    this.name = "PaynowSettingNotEnabledError";
  }
}

export class InvalidInvitationError extends Error {
  constructor(
    message = "Invalid invitation",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "InvalidInvitationError";
  }
}

/**
 * Admin以外がアクセスした場合のエラー
 */
export class NotAdminForbiddenError extends Error {
  constructor(
    message = "Only admin can access",
    options: { cause?: ErrorResponseBody } = {},
  ) {
    super(message, options);
    this.name = "NotAdminForbiddenError";
  }
}

/**
 * バックグランド処理でエラーが発生した場合の、Errorのcauseに設定する内容
 */
export const backgroundErrorCauseSchema = object({
  title: string(),
  description: optional(string()),
  // warn: ユーザー起因のエラー。ユーザー、管理者へ通知。原則ユーザーによるリカバリを行う。モニタリング担当者へ通知不要。
  // error： システムエラー。モニタリング担当者へ通知して、モニタリング担当者がリカバリする。
  level: picklist(["warn", "error"]),
  additionalData: optional(record(string(), unknown())),
});

export type BackgroundErrorCause = InferOutput<
  typeof backgroundErrorCauseSchema
>;

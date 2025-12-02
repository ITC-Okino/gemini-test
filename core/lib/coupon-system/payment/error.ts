import { convertResponseDate } from "../../date/date";

/**
 * トランザクションのエラー。
 */
export class TransactionError extends Error {
  code: string;
  message: string;
  timeoutAt: Date | null;

  static {
    TransactionError.prototype.name = "TransactionError";
  }

  static fromError(src: unknown) {
    const result = extractTransactionErrorResult(src);
    return new TransactionError({
      code: result.originalErrorCode,
      message: result.originalErrorMessage,
      timeoutAt: result.timeoutAt,
    });
  }

  constructor(props: {
    message: string;
    code: string;
    timeoutAt?: Date | null;
  }) {
    super(props.message);
    this.code = props.code;
    this.message = props.message;
    this.timeoutAt = props.timeoutAt || null;
  }

  toResult() {
    return {
      status: "FAILED" as const,
      timeoutAt: this.timeoutAt,
      originalErrorCode: this.code,
      originalErrorMessage: this.message,
    };
  }
}

/**
 * エラーをもとにトランザクションのエラー結果として必要な情報を抽出する。
 */
export function extractTransactionErrorResult(src: unknown) {
  let timeoutAt: Date | null = null;
  let originalErrorCode = "500";
  let originalErrorMessage = "予期せぬエラーが発生しました。";

  // エラーオブジェクトの場合
  if (src instanceof TransactionError) {
    timeoutAt = src.timeoutAt;
    originalErrorCode = src.code;
    originalErrorMessage = src.message;

    // エラーオブジェクトの場合
  } else if (typeof src === "object" && src !== null) {
    const _src = src as Record<string, unknown>;

    const _code = _src.code;
    if (typeof _code === "string" || typeof _code === "number") {
      originalErrorCode = _code.toString();
    }

    const _originalCode = _src.originalCode;
    if (
      typeof _originalCode === "string" ||
      typeof _originalCode === "number"
    ) {
      originalErrorCode = _originalCode.toString();
    }

    const _message = _src.message;
    if (typeof _message === "string") {
      originalErrorMessage = _message;
    }

    const _originalMessage = _src.originalMessage;
    if (typeof _originalMessage === "string") {
      originalErrorMessage = _originalMessage;
    }

    const _timeoutAt = _src.timeoutAt;
    if (
      typeof _timeoutAt === "string" ||
      typeof _timeoutAt === "number" ||
      _timeoutAt instanceof Date
    ) {
      timeoutAt = convertResponseDate(_timeoutAt).toJSDate();
    }

    // エラー文字列の場合
  } else if (typeof src === "string") {
    originalErrorMessage = src;
  }

  return {
    status: "FAILED" as const,
    timeoutAt,
    originalErrorCode,
    originalErrorMessage,
  };
}

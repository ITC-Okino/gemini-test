import { NextResponse } from "next/server";

export const APIResponseCode = {
  BAD_REQUEST: { code: 400, statusText: "Bad Request." },
  UNAUTHORIZED: { code: 401, statusText: "Unauthorized." },
  FORBIDDEN: { code: 403, statusText: "Forbidden." },
  NOT_FOUND: { code: 404, statusText: "Not Found." },
  INTERNAL_SERVER_ERROR: { code: 500, statusText: "Internal Server Error." },
};
export type ErrorResponseBody = {
  code?: string;
  title: string;
  description?: string;
  index?: number; // 対象の行
  additionalData?: Record<string, unknown>; // 追加のデータ
};

type Props = {
  status: keyof typeof APIResponseCode;
  statusText?: string;
  body?: ErrorResponseBody;
};

export function apiErrorResponse(props: Props) {
  return new NextResponse(JSON.stringify(props.body ?? {}), {
    status: APIResponseCode[props.status].code || 400,
    statusText: APIResponseCode[props.status].statusText || "Unexpected error.",
  });
}

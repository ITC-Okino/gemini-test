import { checkCurrentUser, getCurrentUser } from "@/core/lib/auth/user/current";
import { UnexpectedError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { apiErrorResponse } from "@/core/lib/exceptions/api-error-response";
import {
  logRequest,
  logResponseError,
  logResponseSuccess,
} from "@/core/lib/logger/log-route-handler";
import { getId } from "@/core/lib/utils/id";
import { put } from "@vercel/blob";
import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

/**
 * blobをアップロードする。
 */
export async function POST(request: NextRequest) {
  try {
    const user = await checkCurrentUser();
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get("filename");
    if (!filename) {
      throw new UnexpectedError("filename is required.");
    }
    logRequest({
      request,
      user,
      bodyParams: { filename: filename ?? "" },
    });

    // mimeTypeをチェックして、マルチメディア系のみ受け入れる
    const headerList = await headers();
    const mimeType = headerList.get("Content-Type");
    const acceptedMimeTypes = ["image/", "video/", "audio/"];
    if (!acceptedMimeTypes.find((mime) => mimeType?.startsWith(mime))) {
      throw new UnexpectedError("MimeType is not valid.");
    }

    if (!request.body) {
      throw new UnexpectedError("body is required.");
    }
    // ファイルのサイズが4MBを超えるとエラーとする。
    const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
    const contentLength = Number.parseInt(
      headerList.get("Content-Length") || "0",
      10,
    );
    if (contentLength > MAX_FILE_SIZE) {
      throw new UnexpectedError("ファイルサイズが4MBを超えています。");
    }

    // 開発環境ではblobに保存せずダミー画像を返す。
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({
        url: "https://picsum.photos/seed/a/600/400",
      });
    }
    // ファイル名をidから生成する
    const imageUploadId = getId();
    const blob = await put(`images/${imageUploadId}`, request.body, {
      access: "public",
    });

    logResponseSuccess({
      request,
      user,
      data: {
        filename: filename,
        url: blob.url,
      },
    });

    return NextResponse.json(blob);
  } catch (e) {
    if (e instanceof Error) {
      logResponseError({
        request,
        user: (await getCurrentUser()) ?? undefined,
        error: e,
      });

      return apiErrorResponse({
        status: "BAD_REQUEST",
        body: e.cause as ErrorResponseBody | undefined,
      });
    }
    return apiErrorResponse({
      status: "INTERNAL_SERVER_ERROR",
    });
  }
}

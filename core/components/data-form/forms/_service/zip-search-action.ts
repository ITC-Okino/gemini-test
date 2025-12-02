"use server";

import { UnexpectedError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { zipSchema } from "@/core/lib/valibot/schemas/personal";
import { parse } from "valibot";

const actionName = "zipSearchAction";

/**
 * [概要]
 * 郵便番号検索するサービス
 *
 * [詳細]
 * - https://postcode-jp.com
 *
 * [補足]
 * -
 */
export async function zipSearchAction(props: { zipNumber: string }): Promise<
  | {
      ok: true;
      data: {
        prefCode?: string; // '13'
        cityCode?: string; // '101',
        postcode?: string; // '1000001'
        pref?: string; // '東京都',
        city?: string; // '千代田区',
        town?: string; // '千代田',
        allAddress?: string; // '東京都千代田区千代田'
      };
    }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    logServerAction({
      actionName,
      params: props,
    });
    // ハイフンを消す
    const zipNumber = props.zipNumber.replace(/-/g, "");

    // 郵便番号を検索する処理
    const parsed = parse(zipSchema, zipNumber);

    if (
      !process.env.POSTCODEJP_API_KEY ||
      process.env.POSTCODEJP_API_KEY === ""
    ) {
      return {
        ok: true,
        data: {
          prefCode: "13",
          cityCode: "101",
          postcode: "1000001",
          pref: "東京都",
          city: "千代田区",
          town: "千代田",
          allAddress: "東京都千代田区千代田",
        },
      };
    }

    const response = await fetch(
      `https://apis.postcode-jp.com/api/v6/postcodes/${parsed}`,
      {
        method: "GET",
        headers: {
          apikey: process.env.POSTCODEJP_API_KEY,
        },
      },
    );

    const data = await response.json();
    if (response.ok) {
      // 正常終了
      logServerActionSuccess({
        actionName,
        data,
      });
      if (data.length === 0) {
        // 該当なし
        return {
          ok: false,
          cause: {
            title: "住所が見つかりませんでした。",
            description: "郵便番号が正しいかご確認ください。",
          },
        };
      }
      const first = data[0];
      const result = {
        prefCode: first?.prefCode, // '13'
        cityCode: first?.cityCode, // '101',
        postcode: first?.postcode, // '1000001'
        pref: first?.pref, // '東京都',
        city: first?.city, // '千代田区',
        town: first?.town, // '千代田',
        allAddress: first.allAddress, // '東京都千代田区千代田'
      };

      return { ok: true, data: result };
    }
    throw new UnexpectedError("郵便番号検索に失敗しました", {
      cause: {
        title: "郵便番号検索に失敗しました",
        additionalData: {
          status: response.status,
          statusText: response.statusText,
        },
      },
    });
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

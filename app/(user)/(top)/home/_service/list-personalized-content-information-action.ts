"use server";

import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import {
  type ListPersonalizedContentsOptions,
  listPersonalizedContentInformation,
} from "./list-personalized-content-information";

const actionName = "listPersonalizedContentInformationAction";

/**
 * パーソナライズコンテンツ一覧を取得する。
 */
export async function listPersonalizedContentInformationAction(
  props: ListPersonalizedContentsOptions = {},
) {
  try {
    logServerAction({
      actionName,
    });

    const result = await listPersonalizedContentInformation(props);

    logServerActionSuccess({
      actionName,
      data: {
        result: result.length,
      },
    });

    return {
      ok: true as const,
      data: result,
    };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false as const,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

/**
 * パーソナライズコンテンツ一覧取得の結果。
 */
export type ListPersonalizedContentsActionResult = Awaited<
  ReturnType<typeof listPersonalizedContentInformationAction>
>;

import type { NextRequest } from "next/server";

import { logger } from ".";

/**
 * Route Handlerのリクエストをログ出力する。
 */
export function logRequest(props: {
  request: NextRequest;
  user?: Record<string, unknown>;
  params?: Record<string, unknown>;
  searchParams?: Record<string, string>;
  bodyParams?: Record<string, string>;
}) {
  logger.info("Route handler: REQUEST", {
    url: props.request.url,
    method: props.request.method,
    params: props.params,
    searchParams: props.searchParams,
    bodyParams: props.bodyParams,
    uid: props.user?.id,
  });
}

/**
 * Route HandlerのSUCCESSレスポンスログを出力する。
 */
export function logResponseSuccess(props: {
  request: NextRequest;
  user?: Record<string, unknown>;
  data?: unknown;
}) {
  logger.info("Route handler: SUCCESS", {
    url: props.request.url,
    method: props.request.method,
    uid: props.user?.id,
    data: props.data,
  });
}

/**
 * Route Handlerのエラーレスポンスのログを出力する。
 * @param props
 */
export function logResponseError(props: {
  request: NextRequest;
  user?: Record<string, unknown>;
  error: Error;
}) {
  logger.error(
    "Route handler: ERROR",
    {
      url: props.request.url,
      method: props.request.method,
      uid: props.user?.id,
    },
    props.error,
  );
}

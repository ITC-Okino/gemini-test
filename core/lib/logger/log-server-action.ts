import { logger } from ".";

/**
 * サーバーアクションをログ出力する。
 */
export function logServerAction(props: {
  user?: Record<string, unknown>;
  actionName: string;
  params?: Record<string, unknown>;
}) {
  logger.info("Server Action: REQUEST", {
    actionName: props.actionName,
    params: props.params,
    user: props.user,
  });
}

/**
 * Server ActionのSUCCESSレスポンスログを出力する。
 */
export function logServerActionSuccess(props: {
  user?: Record<string, unknown>;
  actionName: string;
  data?: Record<string, unknown>;
}) {
  logger.info("Server Action: SUCCESS", {
    actionName: props.actionName,
    data: props.data,
    user: props.user,
  });
}

/**
 * Server Actionのエラーレスポンスのログを出力する。
 * @param props
 */
export function logServerActionError(props: {
  actionName: string;
  user?: Record<string, unknown>;
  error: Error;
  params?: Record<string, unknown>;
}) {
  logger.error(
    "Server Action: ERROR",
    {
      user: props.user,
      actionName: props.actionName,
      params: props.params,
    },
    props.error,
  );
}

/**
 * Server Actionの警告ログを出力する。
 * @param props
 */
export function logServerActionWarning(props: {
  actionName: string;
  user?: Record<string, unknown>;
  message: string;
  params?: Record<string, unknown>;
}) {
  logger.warn("Server Action: WARNING", {
    user: props.user,
    actionName: props.actionName,
    message: props.message,
    params: props.params,
  });
}

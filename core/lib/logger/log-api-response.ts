import { logger } from ".";

// APIの呼び出し結果をログ出力する。
export function logAPIResponse(props: {
  user?: Record<string, unknown>;
  request: {
    path: string;
    method: string;
    searchParams?: Record<string, unknown>;
    formData?: Record<string, unknown>;
    body?: Record<string, unknown>;
  };
  response: {
    ok: boolean;
    status?: number;
    statusText?: string;
    data?: Record<string, unknown>;
  };
}) {
  if (props.response.ok) {
    logger.info("API Response : SUCCESS", {
      uid: props.user?.id,
      request: props.request,
      response: props.response,
    });
  } else {
    logger.error("API Response : ERROR", {
      uid: props.user?.id,
      request: props.request,
      response: props.response,
    });
  }
}

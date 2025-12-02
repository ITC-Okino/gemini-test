# ログ収集ツール

- Axiom
  - ホームページ：https://axiom.co/
  - ドキュメント：https://axiom.co/docs/introduction
  - 高速なログの検索
  - 95日間のログ保持

# ロギング方針

- ログ出力は、`@/core/lib/logger` のloggerを利用する。（サーバーサイドのみ。原則クライアントからのログ送信は行わない）
- logger.debug を使うと、開発環境と preview でのみログが出力されるので、デバッグ用に利用する。
- ログ出力時には `maskSensitiveData` 処理で、センシティブな情報はmaskされている。
  - maskすべきフィールドが `core/lib/logger/mask-sensitive-data.ts` に含まれているか確認する。

## Log drains

- vercel に出力されたログを外部サービスに自動で転送する。

## API呼び出し結果のログ出力

- API呼び出し後にそのResponseをログ出力する。
  - リクエストパラメータとレスポンスの内容をログに送信する。

```tsx
import { logAPIResponse } from "@/core/lib/logger/log-api-response";

logAPIResponse({
  request: {
    method: "POST",
    path,
    body: params,
  },
  response: {
    status: response.status,
    ok: response.ok,
    statusText: response.statusText,
    data,
  },
  user: props.user,
});
```

## Route Handlerでのログ出力

- Route Handlerでログを出力する。
- Requestの内容、ResponseのSuccess時、Responseのエラー時の3種類のログを出力する。

```tsx
import {
  logRequest,
  logResponseError,
  logResponseSuccess,
} from "@/core/lib/logger/log-route-handler";

// リクエスト時
// リスエスト内容と、ユーザ情報、パラメータをログに出力する。

logRequest({
  request,
  user,
  bodyParams: { filename: filename ?? "" },
});

// リクエスト成功時
// リクエストの内容と結果をログに出力する。
logResponseSuccess({
  request,
  user,
  data: {
    filename,
    url: blob.url,
  },
});

// リクエストエラー時
// リクエスト内容とエラーをログに出力する。
logResponseError({
  request,
  user: await getCurrentUser(),
  error: e,
});
```

## Inngest step functionでのログ

- ログ出力のサンプル

```tsx
// 呼び出しログ
logger.info(`STARTED: ${event.name}`, {
  event: event.name,
  data: event.data,
});

// 成功ログ
logger.info(`SUCCESS: ${event.name}`, {
  event: event.name,
  data: event.data,
  result,
});

// エラーログ
logger.error(`SYSTEM ERROR: ${event.name}`, {
  event: event.data.event,
  error,
});
```

## サーバーアクション

```tsx
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";

// 呼び出しログ
    logServerAction({
      actionName,
      params: props,
      user,
    });

// 正常終了ログ
    logServerActionSuccess({
      actionName,
      user,
      data: result,

// エラーログ
      logServerActionError({
        actionName,
        error: e,
      });
```

## その他ログの出力

```tsx
import { logger } from "@/core/lib/logger";

logger.info("message", { ... })
logger.debug("message", { ... })
logger.log("message", { ... })
logger.error("message", { ... }, error)

```

# エラー処理に関する方針

- エラーはconsoleに出力することで、Vercelが付随情報を付与してAXIOMに流し込んでくれる。
  - Log drainという仕組み。
- AXIOMではエラーをモニタリングして通知するよう設定する。
- AXIOMでは95日間ログを保持する。

## ログのサンプル

- consoleに設定するmessageと共に、requestの情報（ipアドレスやアクセスのパス、userAgentなど）と、vercelの環境情報が一緒に出力される。

```bash
{
  "message": xxxx",
  "request": {
    "host": "example.com",
    "id": "xxx",
    "ip": "117.102.217.xxx",
    "method": "GET",
    "path": "/xxxx"
    "scheme": "https",
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  },
  "vercel": {
    "deploymentId": "xxx",
    "deploymentURL": "https://xxx.xxx.app"
    "environment": "production",
    "projectId": "prj_xxx",
    "projectName": "mirai-app",
    "region": "hnd1",
    "route": "/middleware",
    "source": "edge-log",
    "teamName": "Mirai"
  }
}
```

# エラーログの出力

- API呼び出し時のエラー、Route HandlerやServer Actionでの例外キャッチ時は必ずエラーログを出力する。

## Server Componentのpage / layoutでのエラー

- 例外が投げられると、500 Internal Server Errorが応答されて、エラーとしてログが出力されるので、問題があれば例外を投げれば良い。
  - コンポーネントの中で例外をキャッチする必要はない。

## API呼び出し結果

- `logAPIResponse` で、外部APIの呼び出し結果をログ出力する。
  - messageのキーワード： `API Response : ERROR`

## Route Handler

- エラー発生時は、`logResponseError` 　を呼び出してログ出力する。
  - messageのキーワード： `Route handler: ERROR`

## Server Action

- エラー発生時は、 `logServerActionError` を呼び出してログ出力する。
  - messageのキーワード： `Server Action: ERROR`
- エラー発生時は、例外を投げるのではなく、エラーオブジェクトを返す。

  - エラーオブジェクトを返すことで、呼び出し側の画面で適切にエラーメッセージを表示する

  ```ts
  export async function createProductAction(props: {
    data: CreateProductModelType;
  }): Promise<
    | { ok: true; data?: CreateProductRetunType }
    | {
        ok: false;
        cause: ErrorResponseBody;
      }
  > {
  ```

## その他エラーログ出力

- 任意の場所で任意のエラーを出力する

```bash
import { logger } from "@/core/lib/logger";

logger.error("エラーログ", { ... }, error)
```

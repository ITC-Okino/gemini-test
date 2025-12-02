# リアルタイム更新

地域Payの利用時にリアルタイムに結果をクライアント側で取得するために、Partykitを利用する。

https://www.partykit.io/


- クライアント側で地域Pay利用時に、Partykitを利用してリアルタイムに結果を取得する。
- サーバー側で処理完了時に、Partykitを利用してクライアント側に結果を送信する。

## 開発用サーバーの起動

```bash
# DBサーバーと一緒に起動
pnpm servers:up

# または、partykitのみ起動
pnpm partykit:dev

# デプロイ。Github actionsでデプロイされる。
pnpm partykit:deploy
```

`http://localhost:1999`に開発サーバーが起動する。


## クライアント側の実装

```tsx
"use client";

// Partykitのリアルタイム更新を利用するためのライブラリ
import usePartySocket from "partysocket/react";
import { useState } from "react";

export default function Tester({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState<string[]>([]);
  // Partykitのリアルタイム更新を利用するためのhooks
  usePartySocket({
    // PartykitのサーバーURL。ローカル開発では、localhost:1999
    host: process.env.NEXT_PUBLIC_PARTYKIT_HOST,
    // roomIdには、PaymentOrderのidを指定する
    room: roomId,

    // 接続完了時のコールバック
    onOpen() {
      console.log("connected");
    },
    // 処理結果受信
    onMessage(e) {
      console.log("message", e.data);
      setMessages((prev) => [...prev, e.data]);
    },
   // エラー時のコールバック
    onError(e) {
      console.log("error", e);
    },
  });

  return <div>{messages.join("\n")}</div>;
}
```


### サーバー側の実装

- 決済処理が完了したら、Partykitを利用してクライアント側に結果を送信する。
- サーバーに対して、POSTリクエストを送信する。

参考: `party/send-test.http`


## セットアップメモ

https://docs.partykit.io/guides/setting-up-ci-cd-with-github-actions/

1. tokenを生成

```
npx partykit@latest token generate
```

生成されたtokenはこちらを参照
https://www.notion.so/Secret-1280a7bae69e80e791fceb1ec79699d9?pvs=4


2. githubの環境変数に設定

https://github.com/parque-inc/mirai-super-app/settings/secrets/actions


3. Github actionsに設定

.github/workflows/push-to-main.yml

```
      # PartyKitのデプロイ
      - name: Deploy PartyKit
        run: pnpm partykit:deploy
        env:
          PARTYKIT_TOKEN: ${{ secrets.PARTYKIT_TOKEN }}
          PARTYKIT_LOGIN: ${{ secrets.PARTYKIT_LOGIN  }}
```

# メール送信のガイドライン

- メール送信には、[Resend](https://resend.com/)を利用する。
- メールのテンプレートは、[React Email](https://react.email/)を利用して生成する

## メール送信処理

- メール送信には、以下のユーティティを利用する。
  - core/lib/mail/send-mail.ts
    - 開発環境ではメール送信せずにconsoleにログだけ出力する。

```ts
// メール送信
// reactに、React Emailで作成したHTMLメール本文を設定する。
await sendMail({
  sendTo: [user.email],
  subject: "【サンプルTODO】退会完了のお知らせ",
  type: "react",
  react: DeleteAccountEmail({
    email: user.email,
  }),
});
```

## メールのテンプレート作成

- React Emailのドキュメントを参照ください。

  - https://react.email/docs/introduction

- `emails`以下にメールのテンプレートを作成する

  - 参考）`emails/user/delete-account.tsx`

- `pnpm dev:email`コマンドで、メールテンプレートの見た目が確認できる。（デフォルトパラメータの設定は必要）

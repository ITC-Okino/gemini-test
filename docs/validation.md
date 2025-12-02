# バリデーションのガイドライン

[valibot](https://valibot.dev/) バリデーションライブラリ

- valibotのスキーマを使って、クライアント、サーバー間で共通のバリデーションを実施する。
- react hook formでもresolverにvalibotのスキーマを設定することで、フォームにバリデーションをかけることができる。
  - 参考）https://react-hook-form.com/docs/useform#resolver

## バリデーションの定義ファイル

- 個別のフィールドの事前定義済みのバリデーション一覧

  - `core/lib/valibot/schemas`

- メッセージの日本語化

  - `core/lib/valibot/i18n.ts`

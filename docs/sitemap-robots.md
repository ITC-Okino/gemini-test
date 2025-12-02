# 概要

- 検索エンジン対応のため、サイトマップとrobots.txtを生成する。

## サイトマップ

- 参考
  - https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap

`app/sitemap.ts`を編集する。

## robots.txt

- 参考
  - https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
- 実装

  - アプリのapp直下に、robots.tsを作成。
    - `apps/(アプリ)/app/robots.ts`
    - 本番環境
      - 公開ページの”xxx”以下のみ許可する。
      - サイトマップのURLを明記する。
    - テスト環境
      - 全て拒否 概要

`app/robots.ts`を編集する。

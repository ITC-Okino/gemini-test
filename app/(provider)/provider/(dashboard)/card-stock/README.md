# カード在庫登録

- valuecardのシステムでは、カード番号を事前に登録しておく必要がある。


## 開発環境でのカード在庫登録

- ダミーカードの一覧の生成

 実行方法： pnpm generate-dummy-card-stock
 => リポジトリルートに、dummy-card-stock-csv-${count}.csvの名前でファイルを生成します。

実行されるファイル： `core/tests/generators/generate-dummy-card-stock-csv.mjs`

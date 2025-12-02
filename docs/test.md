# テストコードについて

## サービスのテスト

- DB更新を伴うサーバー側の処理をテストする。
- `_services`配下の原則全てのファイルのテストコードを書く。（DB アクセスを含むビジネスロジック）
  - DBアクセスをmockするとテストの意味がほとんどなくなってしまうので、DBアクセスまで含めてテストする。
  - アクセス権限もテストする。
  - 事前データ生成の部分は、`core/tests/generator`配下にgeneratorを用意してい使い回すことが望ましい。
- テストコードでは、最後にデータのcleanupは行わない。テスト実行自に最初にデータベースがresetされる。
  - 各テストコードで、データのcleanupを行うと、テスト結果が不安定になってしまうので避ける。
- vscode のスニペット、`vitest server`でスニペットを生成できる。
- サンプル： 
  - `app/(provider)/provider/(dashboard)/point/reward/_service/create-point-reward-action.test.ts`
  - `app/(provider)/provider/(dashboard)/point/reward/_service/update-point-reward-action.test.ts`

- サービスのテストは、テスト対象のファイルと同じ階層に同名でおいておき、テストとテスト対象の処理が用意に紐付けされるようにしておく。

## Generators

- データ生成には、できる限り、`core/tests/generator`配下のgeneratorを使用する。
- テストに必要なgeneratorがなければ追加する。

## generatorの概要

テストで利用可能な以下のジェネレータが用意されています：

### `generate-terminal-id.ts`
- 13桁のランダムな数値からなる端末IDを生成するジェネレータ
- テストでの端末識別子の生成に使用

### `generate-kana-name.ts`
- ランダムな長さ（1-8文字）のひらがな文字列を生成するジェネレータ
- テストでの名前（カナ）データの生成に使用
- 基本的な母音（あ、い、う、え、お）からランダムに組み合わせて生成

### `generate-dummy-card-stock-csv.mjs`
- カード在庫CSVアップロード用のダミーファイルを生成するジェネレータ
- ローカル環境でのみ使用可能（テスト環境では利用不可）
- エンコード情報、カード番号、PINコードを含むCSVファイルを生成
- デフォルトで500件のダミーデータを生成
- 実行方法: `pnpm generate-dummy-card-stock`

### Drizzleジェネレータ
- `drizzle/`ディレクトリ配下にDrizzle関連のジェネレータが配置されている
- データベーススキーマに関連するテストデータの生成に使用

以下のジェネレータが利用可能です：

#### ユーザー関連
- `generate-test-user.ts` - 基本的なテストユーザーを生成
- `generate-test-user-personalization.ts` - パーソナライズ設定付きのユーザーを生成
- `generate-test-user-with-account.ts` - アカウント情報付きのユーザーを生成
- `generate-test-user-with-super.ts` - スーパーユーザー権限付きのユーザーを生成
- `generate-test-user-with-provider.ts` - プロバイダー権限付きのユーザーを生成
- `generate-test-user-with-merchant.ts` - 加盟店権限付きのユーザーを生成
- `generate-test-user-with-merchant-store.ts` - 店舗権限付きのユーザーを生成

#### 加盟店関連
- `generate-test-merchant.ts` - 基本的な加盟店データを生成
- `generate-test-merchant-store.ts` - 加盟店の店舗データを生成
- `generate-test-merchant-member.ts` - 加盟店メンバーを生成
- `generate-test-merchant-store-member.ts` - 店舗メンバーを生成

#### 決済関連
- `generate-test-payment.ts` - 基本的な決済データを生成
- `generate-test-payment-with-transaction.ts` - トランザクション付きの決済データを生成
- `generate-test-payment-order.ts` - 決済注文データを生成
- `generate-test-payment-order-token.ts` - 決済注文トークンを生成

#### カード関連
- `generate-test-card.ts` - 基本的なカードデータを生成
- `generate-test-card-no.ts` - カード番号を生成
- `generate-test-card-pin.ts` - カードPINを生成
- `generate-test-card-token.ts` - カードトークンを生成
- `generate-test-card-no-with-token.ts` - トークン付きカード番号を生成

#### プロバイダー関連
- `generate-test-provider-with-members.ts` - メンバー付きのプロバイダーデータを生成

注意：新しいテストデータの生成が必要な場合は、このディレクトリに適切なジェネレータを追加してください。各ジェネレータは、テストで必要となる特定のデータ構造やシナリオに対応するように設計されています。

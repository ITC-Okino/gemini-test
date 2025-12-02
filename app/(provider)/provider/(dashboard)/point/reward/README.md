# ポイント交換商品関連設定

## フォルダ構成

- page.tsx : ポイント交換商品一覧
  - new
    - page.tsx : ポイント交換商品新規作成
  - [pointRewardId]
    - page.tsx : ポイント交換商品表示・編集
    - history
      - page.tsx : ポイント交換商品申し込み履歴一覧
  - _components
    - point-reward-list.tsx : ポイント交換商品一覧
    - point-reward-form.tsx : ポイント交換商品フォーム
    - point-reward-history-list.tsx : ポイント交換商品申し込み履歴一覧
    - point-reward-tab.tsx : ポイント交換商品詳細と申し込み履歴のを切り替えるタブ
  _ _service
    - models.ts : データ更新用のvalibotモデル
    - create-point-reward-action.ts : ポイント交換商品作成用のaction
    - update-point-reward-action.ts : ポイント交換商品更新用のaction
    - delete-point-reward-action.ts : ポイント交換商品削除用のaction
    - get-point-reward-action.ts : ポイント交換商品情報を1件取得用のaction
    - list-point-reward.ts : ポイント交換商品一覧取得
    - list-point-reward-history.ts : ポイント交換商品申し込み履歴一覧取得
    - toggle-point-reward-publish-action.ts : ポイント交換商品公開・非公開切り替え用のaction

## 関連するテーブル定義

- db/schema/point.ts
  - pointRewards: ポイント交換商品のマスタデータ
  - pointRewardShipments: ポイント交換商品の交換出荷実績
- db/schema/payment.ts
  - payments: ポイント交換商品の申し込み履歴を取得する。

## 実装詳細

### ポイント交換商品一覧

- 自治体管理者の権限チェックを行う。
- ページングが必要
- ポイント交換商品種別は、PointRewardCategoryOptionsを利用する。
  参照：db/schema/point.enum.ts
- ステータスは以下のように定義する
  - 非公開：pointRewards.status = ActiveStatusEnum.INACTIVE
  - 公開終了：pointRewards.rewardEndAt < Date.now()
  - 公開：上記以外
- 検索条件
  - キーワード検索：pointRewards.nameを部分一致検索する
  - 商品種別：pointRewards.categoryを完全一致検索する
  - ステータス：pointRewards.status、pointRewards.rewardEndAtを組み合わせて検索する

### ポイント交換商品新規作成

- 自治体管理者の権限チェックを行う。
- 画像の登録、更新はimageのコンポーネントを利用する。
  以下のようにフォームの定義でtype: "image"を指定する
  参考：docs/image-upload.md
- ポイント交換の商品種別は、PointRewardCategoryOptionsを利用する。
  参照：db/schema/point.enum.ts

### ポイント交換商品申し込み履歴一覧

- 自治体管理者の権限チェックを行う。
- paymentから取得した履歴一覧を取得する。
- ページング必要
- ステータスは、関連するpointRewardShipmentsのshippedを参照する。
  - 未発送：pointRewardShipments.shipped = false
  - 発送済み：pointRewardShipments.shipped = true
- 検索条件
  - 未交換のみ、は「未発送のみ」に修正。未発送のみを条件に抽出する
  - キーワード検索は、pointRewardShipmentsのお届け先　名前で部分一致検索する。

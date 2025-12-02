# 加盟店クーポン管理

## テーブル定義

db/schema/coupon.ts

- merchantCoupons: クーポン一覧
  - 加盟店（merchants）, 加盟店店舗（merchantStores）に紐づく
- merchantCouponUsages: クーポン利用履歴
  - merchantCouponId, userAccountsに紐づく

db/schema/coupon.enum.ts

- MerchantCouponTypeEnum: クーポン種別
  - PAYMENT_LINKED: 決済連動型クーポン
  - DISPLAY: 提示型クーポン

## 実装パス

- base: app/(merchant)/merchant/(dashboard)/(merchant)/[merchantId]/coupons/

### クーポン管理画面（一覧画面）

- page: {base}/page.tsx
  - 一覧のフィールド
    - クーポン名: name
    - クーポン種別: type
      - core/lib/options/coupon-options.tsx の merchantCouponTypeOptionsを利用する。
    - 対象店舗: merchantStores.name
    - 期限: expiresAt 
      - core/lib/date/date.ts　の dateFormartを利用する。"yyyy年M月d日 HH時mm分"
    - ステータス: status
      - core/lib/options/coupon-options.tsx の couponStatusOptionsを利用する。
  - フィルタ条件
    - キーワードで検索：　クーポン名で部分一致検索する。
    - クーポン種別: type
    - ステータス: status

- データ取得
  - {base}/list-coupons.tsx


## クーポン新規登録、編集画面

- 新規登録ページ：{base}/new/page.tsx
- 編集ページ：{base}/[merchantCouponId]/page.tsx

- フォームの内容
  - クーポン名: name 必須
  - クーポン種別: radio 必須　初期値として  決済連動型クーポンを選択
    - core/lib/options/coupon-options.tsx の merchantCouponTypeOptionsを利用する。
  - 割引金額: discountAmount 0以上、1000000以下
  - 説明: description textarea 必須
  - 期限: expiresAt 必須
  - 利用条件: terms textarea
  - 注意事項: notes textarea
  - 対象店舗：radio 単一選択。必須選択
- データ取得処理
  - {base}/_service/get-merchant-coupon.ts : クーポンの情報を取得する。
  - app/(merchant)/merchant/(dashboard)/(merchant)/[merchantId]/stores/_service/list-merchant-stores.ts : この処理を共通化するため、上位階層の　app/(merchant)/merchant/(dashboard)/_service に移動する。 加盟店の対象の店舗一覧を取得する。
- 追加、更新処理（service）
  - {base}/_service/create-merchant-coupon-action.ts
  - {base}/_service/update-merchant-coupon-action.ts
  - {base}/_service/models.ts

### 公開、非公開ボタン

クーポン詳細画面から対象クーポンの公開、非公開を切り替える。(status)

- コンポーネント
  - {base}/_components/toggle-coupon-publish-button.tsx
- 処理
  - {base}/_service/toggle-coupon-publish-action.ts

### クーポン詳細タブ切り替え

- コンポーネント
  - {base}/_components/merchant-coupon-tab.tsx


編集ページと、利用履歴ページを切り替える。

- 編集ページ：{base}/[merchantCouponId]/page.tsx
- 利用履歴ページ：{base}/[merchantCouponId]/history/page.tsx

### クーポン利用履歴ページ

- データ取得
  - {base}/_service/list-merchant-coupon-usage.ts : クーポン利用履歴の情報を取得する。
    - merchantCouponIdをキーにデータを取得。
    - merchantCouponUsagesテーブルのデータを取得する。
  - フィルタ条件
    - キーワードで検索：店舗名(merchantStoreName)で部分一致検索する。

- page: {base}/[merchantCouponId]/history/page.tsx
  - 一覧のフィールド
    - クーポン名: name
    - 取引日時: usedAt
    - 割引金額：discountAmount
   - 期限: expiresAt 
      - core/lib/date/date.ts　の dateFormartを利用する。"yyyy年M月d日 HH時mm分"
    - ステータス: status
      - core/lib/options/coupon-options.tsx の couponStatusOptionsを利用する。
  - フィルタ条件
    - キーワードで検索：　クーポン名で部分一致検索する。
    - クーポン種別: type
    - ステータス: status

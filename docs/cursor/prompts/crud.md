一覧ページの生成、登録ページの生成、更新フォームの生成は次のファイルを参考にしてください。

# 一覧ページ

## page 
@app/(provider)/provider/(dashboard)/contents/information/page.tsx

## 一覧表示用のコンポーネント
@app/(provider)/provider/(dashboard)/contents/information/_components/information-list.tsx
@app/(provider)/provider/(dashboard)/contents/information/_components/information-list.test.tsx

## データ取得処理

@app/(provider)/provider/(dashboard)/contents/information/_service/list-information.ts
@app/(provider)/provider/(dashboard)/contents/information/_service/list-information.test.ts

# 新規登録、更新

## 新規登録ページ

@app/(provider)/provider/(dashboard)/contents/information/new/page.tsx

## 更新ページ

@app/(provider)/provider/(dashboard)/contents/information/[informationId]/page.tsx

## フォームコンポーネント

@app/(provider)/provider/(dashboard)/contents/information/_components/information-form.tsx
@app/(provider)/provider/(dashboard)/contents/information/_components/information-form.test.tsx

## サーバーアクション、モデル

### モデル(valibotのスキーマ定義)
@app/(provider)/provider/(dashboard)/contents/information/_service/models.ts

### フォーム表示用のデータ取得

@app/(provider)/provider/(dashboard)/contents/information/_service/get-information.ts
@app/(provider)/provider/(dashboard)/contents/information/_service/get-information.test.ts

### データ新規追加処理

@app/(provider)/provider/(dashboard)/contents/information/_service/create-information-action.ts
@app/(provider)/provider/(dashboard)/contents/information/_service/create-information-action.test.ts

### データ更新処理

@app/(provider)/provider/(dashboard)/contents/information/_service/update-information-action.ts
@app/(provider)/provider/(dashboard)/contents/information/_service/update-information-action.test.ts

# 開発ルール

## crud実装のルール

@docs/crud.md

## テストコード実装のルール

@docs/test.md

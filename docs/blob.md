# 画像のアップロード

https://vercel.com/docs/storage/vercel-blob#vercel-blob

- vercel blobに画像ファイルを保存する。

## 画像ファイルアップロードのendpoint

参考：`app/(api)/api/v1/blob-upload/route.ts`

- ファイルをBlobに格納後、グローバルにアクセスできるURLを発行してそのURLを返す。
- URLは推測不可能なランダムな文字列をファイル名として格納する。
- マルチメディア系のファイル以外のアップロードはエラーとしている。
- ローカル開発環境では、クラウド上のblobストレージに接続していないため、ダミーのファイルのURLを返す

## 画像アップロードのサンプル


`app/(provider)/provider/(dashboard)/point/reward/_components/point-reward-form.tsx`

- コード解説

```tsx
      image: {
          label: "画像",
          required: true,
          type: "image",
          uploadPath: "/point-rewards",
          onEdit: async (url: string) => {
            // 画像編集時の処理
            if (!data?.id) return;
            const result = await updatePointRewardAction({
              data: {
                id: data.id,
                image: url,
              },
            });
            if (!result.ok) {
              toast({
                title: "画像の更新に失敗しました。",
                description: errorMessages.SERVER_RESPONSE_ERROR,
              });
            }
          },
          onDelete: () => {},
        },
```

- フォームのフィールド定義
  - `uploadPath` : アップロード先のパス
  - `onEdit` : 画像編集時の処理
  - `onDelete` : 画像削除時の処理

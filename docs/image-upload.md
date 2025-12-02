# 画像アップロードフォーム

- フォームの定義でtype: "image"を指定すると、画像アップロードフォームが表示される。
  - uploadPath: blobのURLのパスになる。
  - onEdit: 画像の更新時のコールバック。editモードで呼ばれる。更新用のサーバーアクションを呼び出す。
  - onDelete: 画像の削除時のコールバック。editモードで呼ばれる。削除用のサーバーアクションを呼び出す。（nullで更新する）

```tsx
     imageUrl: {
        label: "企業ロゴ",
        uploadPath: `companies/${getId()}/logo`,
        description:
          "ロゴサイズ 120ｘ120 （ピクセル）／　形式：.jpg/.jpeg/.png",
        type: "image",
        required: true,
        readOnly: isCompanyUser,
        async onEdit(url) {
          if (!id) return;
          const result = await updateCompanyAction({
            data: {
              id,
              imageUrl: url,
            },
          });
          if (!result.ok) {
            toast({
              title: "画像の更新に失敗しました。",
              description: errorMessages.SERVER_RESPONSE_ERROR,
            });
          }
        },
        async onDelete() {
          if (!id) return;
          const result = await updateCompanyAction({
            data: {
              id,
              imageUrl: null,
            },
          });
          if (!result.ok) {
            toast({
              title: "画像の削除に失敗しました。",
              description: errorMessages.SERVER_RESPONSE_ERROR,
            });
          }
        },
      },
```

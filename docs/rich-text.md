# リッチテキストエディタ

- リッチテキストエディタには、[tiptap](https://tiptap.dev/) を利用している。
- フォームから呼び出すコンポーネントは、`core/ui/components/editor`にまとめている。
- `core/ui/components/data-form/forms/form-richtext.tsx`をフォームで出力して利用。
- 画像を選択すると、都度 `api/v1/blob-upload` にアップロードしてURLが返却されます。
  - ファイルのサイズが4MBが上限となっています。
  - マルチメディア系のファイルのみアップロード可能です。

## 利用サンプル

- フォームの定義に追加

```tsx
// 更新の結果表示に利用
const { toast } = useToast();

  // フォームの定義に追加
  const objectDef: ObjectDef = {
    // リッチコンテンツ
    contents: isTest // テストの時にリッチテキストを表示しようとするとエラーになってしまう。
      ? { type: "text", label: "コンテンツ" }
      : {
          label: "コンテンツ",
          type: "richtext", // リッチテキストを表示
          required: "showAlways",
          async onEdit(contents) {
              if (!props.data?.id) return;
              // 更新は即時反映なので、更新用サーバーアクションを呼び出す。
              const result = await updateProviderAction({
                data: {
                  id: props.data.id,
                  contents,
                },
              });
              if (result.ok) {
                toast({
                  title: "コンテンツを更新しました。",
                });
              } else {
                toast({
                  title: "コンテンツの更新に失敗しました。",
                  description: errorMessages.SERVER_RESPONSE_ERROR,
                });
            }
          },
        },
  };
```

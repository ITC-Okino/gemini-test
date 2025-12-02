# グローバル状態管理

- NEXT.jsでは基本グローバルで状態管理をする必要はないはず。もしグローバル状態管理の必要性が生じたら、設計を見直す方が良いかもしれない。
- グローバル状態管理が必要になった場合は、`nanostore`を利用してミニマムに状態を保持する。

## nanostore

https://github.com/nanostores/nanostores

## 利用シーン

### 動的フォーム

フォームで、あるフォームの値に応じて表示を切り替えたい、という場合に利用する

- sample

useStoreで、atomに変更が発生すると再レンダリングされる
各フィールドの定義のstoreにatomを設定すると、変更の都度atomに値がセットされる

```tsx
import { atom } from "nanostores";
import { useStore } from "@nanostores/react";

// 入力中の発行数
const $quantity = atom<number | undefined>(undefined);
// ギフトのとき、合計額を動的に計算するために、数量をストアに入れておく
const quantity = useStore($quantity);
  const objectDef: ObjectDef = {
    ...
      quantity: {
        label: "発行数",
        type: "number",
        min: 1,
        max: 5000,
        required: true,
        placeholder: "1",
        store: $quantity, // ギフトの合計額を動的に計算するために利用
      },
```

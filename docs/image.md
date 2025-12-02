# 画像の表示について

画像表示では、imgタグを利用せず、NEXTのImageコンポーネントを利用します。
これにより、画像のサイズが最適化され、読み込み速度が向上します。

参照： https://nextjs.org/docs/app/api-reference/components/image

```tsx
import Image from 'next/image'
 
export default function Page() {
  return (
    <div>
      <Image
        src="/profile.png"
        width={500}
        height={500}
        alt="Picture of the author"
      />
    </div>
  )
}
```

- propertyのwidth, heightは、表示する画像のサイズではなく、利用される画像データのサイズの指定です。そのため、ここで固定値を設定してもresponsiveに画像サイズを調整できます。
- 実際に表示する画像のサイズは別途classNameで指定します。
- svgファイルではImageコンポーネントを利用する必要はありません。外部ソースのURLから画像表示で利用します。

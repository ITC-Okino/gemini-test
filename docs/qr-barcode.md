# QRコードとバーコードの表示

## QRコード

[qrcode.react](https://github.com/zpao/qrcode.react)

以下のコンポーネントを利用する。

`core/ui/components/qrcode.tsx`

利用方法

```tsx
import QRcode from "@/core/components/qrcode";

<QRcode
  value={'123456789'}
  size={500}
  style={{ width: "100%", height: "auto" }}
/>
```

# バーコードの表示

[JsBarcode](https://github.com/lindell/JsBarcode)

以下のコンポーネントを利用する。

`core/ui/components/barcode.tsx`

利用方法

```tsx
import Barcode from "@/core/components/barcode";

<Barcode
  displayValue
  type="CODE128"
  value={'123456789'}
/>
```

# Suspense

- await を含むサーバーコンポーネントを読み込む場合は、Suspense と Loader で Wrap することで、ローディングの状態を表示することができる。

```tsx
import { Suspense } from "react";

import Loading from "@/core/components/loading";

<Suspense fallback={<Loading />}>
  <HeavyServerComponents />
</Suspense>;
```

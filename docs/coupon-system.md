# 地域ペイ残高システムの処理

- 地域ペイ残高システムの処理は、以下のコードから呼び出すことができる。
- 裏側のシステムにはvaluedesignと凸版の２種類があるが、初期リリースではvaluedesignのみ対応する。

## 共通処理のパス

`core/lib/coupon-system`

## 自治体・一般利用者向け処理

自治体や一般利用者向けの処理は、`core/lib/coupon-system/services/card`から提供される。

### 共通処理のimport

```ts
import {
  activateCard,
  getCardBalance,
  useCard,
  chargeCard,
  returnCard,
} from "@/core/lib/coupon-system/services/card";
```

### カード残高取得

- カードの現在の残高と有効期限が取得できる。
- パラメータ
  - type : "valuecard" | "toppan"
  - cardNo : カード番号

```ts
const balance = await getCardBalance({
  type: "valuecard",
  cardNo: cardNo,
});
```

### カード有効化（Activate）

- 利用者ごとに残高管理用のカードを有効化する。
- カードを有効化すると、そのカードに残高やポイントを加算したり、利用したりすることができるようになる。
- パラメータ
  - type : "valuecard"固定
  - methodType : null
  - cardNo : activateするカード番号
  - pinCode : PINコード
  - providerTerminalId : 端末ID
  - userAccountId : ユーザーアカウントID

```ts
const activateResult = await activateCard({
  type: "valuecard",
  methodType: null,
  cardNo: cardNo,
  pinCode: pinCode,
  providerTerminalId: providerTerminalId,
  userAccountId: userAccountId,
});
```

### チャージ

- カードに残高やポイントをチャージする。
- パラメータ
  - type : "valuecard"固定
  - methodType : "MPM" | "CPM"
  - cardNo : カード番号
  - merchantId : 加盟店ID
  - merchantStoreId : 店舗ID
  - merchantStoreTerminalId : 店舗端末ID
  - userAccountId : ユーザーアカウントID
  - value? : チャージする残高金額
  - point? : チャージするポイント

```ts
const chargeResult = await chargeCard({
  type: "valuecard",
  methodType: "CPM",
  cardNo: cardNo,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  value: 10000,
  point: 10000,
});
```

### 利用

- カードを利用して、残高やポイントを減算する。
- 現金のみ、ポイントのみ、または両方を同時に使用可能。
- パラメータ
  - type : "valuecard"固定
  - methodType : "MPM" | "CPM"
  - cardNo : カード番号
  - merchantId : 加盟店ID
  - merchantStoreId : 店舗ID
  - merchantStoreTerminalId : 店舗端末ID
  - userAccountId : ユーザーアカウントID
  - value? : 利用する残高金額
  - point? : 利用するポイント

```ts
// 現金のみを使用
const useResult = await useCard({
  type: "valuecard",
  methodType: "MPM",
  cardNo: cardNo,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  value: 1000,
});

// ポイントのみを使用
const pointUseResult = await useCard({
  type: "valuecard",
  methodType: null,
  cardNo: cardNo,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  point: 1000,
});

// 現金とポイントを同時に使用
const bothUseResult = await useCard({
  type: "valuecard",
  methodType: "CPM",
  cardNo: cardNo,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  value: 1000,
  point: 1000,
});
```

### 返品

- 利用した取引を返品（キャンセル）する。
- パラメータ
  - type : "valuecard"固定
  - methodType : "MPM" | "CPM"
  - cardNo : カード番号
  - merchantId : 加盟店ID
  - merchantStoreId : 店舗ID
  - merchantStoreTerminalId : 店舗端末ID
  - userAccountId : ユーザーアカウントID
  - volume : 返品金額
  - volumeType : "VALUE" | "POINT"
  - referencePaymentId : 元取引の決済ID
  - referenceTransactionId : 元取引のトランザクションID
  - tranNo : 元取引の取引番号

```ts
const returnResult = await returnCard({
  type: "valuecard",
  methodType: "MPM",
  cardNo: cardNo,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  volume: 1000,
  volumeType: "VALUE",
  referencePaymentId: originalPaymentId,
  referenceTransactionId: originalTransactionId,
  tranNo: originalTranNo,
});
```

## 加盟店・店舗向け処理

加盟店や店舗向けの処理は、`core/lib/coupon-system/services/merchant`から提供される。
カード番号の代わりにトークンを使用する点が、一般利用者向け処理との主な違いとなる。

### 共通処理のimport

```ts
import {
  getMerchantBalance,
  useMerchant,
  chargeMerchant,
  returnMerchant,
} from "@/core/lib/coupon-system/services/merchant";
```

### 残高取得

- トークン化されたカードの残高と有効期限が取得できる。
- パラメータ
  - type : "valuegateway"固定
  - cardToken : トークン化されたカード番号

```ts
const balance = await getMerchantBalance({
  type: "valuegateway",
  cardToken: cardToken,
});
```

### チャージ

- トークン化されたカードに残高やポイントをチャージする。
- パラメータ
  - type : "valuegateway"固定
  - methodType : "MPM" | "CPM"
  - cardToken : トークン化されたカード番号
  - merchantId : 加盟店ID
  - merchantStoreId : 店舗ID
  - merchantStoreTerminalId : 店舗端末ID
  - userAccountId : ユーザーアカウントID
  - value? : チャージする残高金額
  - point? : チャージするポイント

```ts
const chargeResult = await chargeMerchant({
  type: "valuegateway",
  methodType: "CPM",
  cardToken: cardToken,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  value: 10000,
  point: 10000,
});
```

### 利用

- トークン化されたカードを利用して、残高やポイントを減算する。
- 現金のみ、ポイントのみ、または両方を同時に使用可能。
- パラメータ
  - type : "valuegateway"固定
  - methodType : "MPM" | "CPM"
  - cardToken : トークン化されたカード番号
  - merchantId : 加盟店ID
  - merchantStoreId : 店舗ID
  - merchantStoreTerminalId : 店舗端末ID
  - userAccountId : ユーザーアカウントID
  - value? : 利用する残高金額
  - point? : 利用するポイント

```ts
const useResult = await useMerchant({
  type: "valuegateway",
  methodType: "CPM",
  cardToken: cardToken,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  value: 1000,
  point: 1000,
});
```

### 返品

- 利用した取引を返品（キャンセル）する。
- パラメータ
  - type : "valuegateway"固定
  - methodType : "MPM" | "CPM"
  - cardToken : トークン化されたカード番号
  - merchantId : 加盟店ID
  - merchantStoreId : 店舗ID
  - merchantStoreTerminalId : 店舗端末ID
  - userAccountId : ユーザーアカウントID
  - volume : 返品金額
  - volumeType : "VALUE" | "POINT"
  - referencePaymentId : 元取引の決済ID
  - referenceTransactionId : 元取引のトランザクションID
  - tranNo : 元取引の取引番号

```ts
const returnResult = await returnMerchant({
  type: "valuegateway",
  methodType: "MPM",
  cardToken: cardToken,
  merchantId: merchantId,
  merchantStoreId: merchantStoreId,
  merchantStoreTerminalId: merchantStoreTerminalId,
  userAccountId: userAccountId,
  volume: 1000,
  volumeType: "VALUE",
  referencePaymentId: originalPaymentId,
  referenceTransactionId: originalTransactionId,
  tranNo: originalTranNo,
});
```

## トークンシステム

- 利用時に、カード番号をワンタイムトークン化する場合に利用。
- トークンの有効期限は5分。
- 成功時はトークンと有効期限を返す。
- エラー時は例外を投げる。

```ts
type TokenizationSuccessResponse = {
  result: {
    status: string;
    token: string;
    expirationDate: string;
  };
};

type TokenizationErrorResponse = {
  result: {
    status: string;
    originalErrorCode: string;
    originalErrorMessage: string;
  };
};
```

## エラーハンドリング

- 決済処理中にエラーが発生した場合、自動的にロールバックが実行される。
- 例えば、現金とポイントを同時に使用する場合に現金の使用が失敗した場合、
  既に使用されたポイントは自動的にロールバックされる。

## 残高のフォーマット

- 残高表示時は以下のフォーマット関数を使用する。
- 有効期限が切れている場合は"0"を返す。

```ts
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";

const formattedBalance = formatCardVolume({
  volume: balance,
  expiredAt: expireDate,
});
```



# ごみ収集カレンダー設定

## 概要

このモジュールは地域ごとのごみ収集スケジュールを管理するための設定を提供します。

## データ構造

### CleanCalendarType

地域ごとのごみ収集カレンダー情報を定義します。

```typescript
type CleanCalendarType = {
  area: string;          // 地域名（例：和泉本町）
  district: string;      // 区域（例：1・2丁目）
  description: string;   // 説明文
  excludeDates: string[]; // 収集除外日（YYYYMMDD形式）
  cleanSchedule: Partial<Record<CleanTypeKey, CleanScheduleType>>;
};
```

### 収集スケジュール (CleanScheduleType)

各ごみ種別の収集パターンを定義します。

```typescript
type CleanScheduleType = {
  collectionPattern: {
    weekday: number[];   // 収集曜日（0=日曜、1=月曜、...、6=土曜）
    nthDays?: number[];  // 第n週目の指定（例：[2,4] = 第2・4週）
  };
  description?: string;  // 収集日の説明（例：「第2・4火曜日」）
};
```

### ごみ種別 (CLEAN_TYPES)

システムで扱うごみの種別と表示設定を定義します。

- `burnable`: 可燃ごみ
- `nonBurnable`: 不燃・有害ごみ
- `plastic`: プラスチック類ごみ
- `flammableAndBottle`: 発火物・ビン
- `can`: 缶
- `paperAndCloth`: 古紙・古布
- `petAndMetal`: ペットボトル・金属

各種別には以下の属性が設定されています：
```typescript
type CleanType = {
  name: string;            // 正式名称
  shortName: string;       // 略称
  backgroundColor: string; // 背景色（カラーコード）
  textColor: string;       // 文字色（カラーコード）
};
```

## 使用方法

### カレンダー設定の追加

`CLEAN_CALENDARS`オブジェクトに新しい地域の設定を追加します：

```typescript
export const CLEAN_CALENDARS = {
  districtId: {
    area: "地域名",
    district: "区域",
    description: "説明文",
    excludeDates: ["20241231", "20250101"],
    cleanSchedule: {
      burnable: {
        collectionPattern: {
          weekday: [1, 4],  // 月曜と木曜
        },
        description: "月曜・木曜日",
      },
      // 他のごみ種別の設定...
    },
  },
};
```

## 注意点

1. **除外日の形式**
   - `excludeDates`は`YYYYMMDD`形式で指定（例：`"20241231"`）
   - 年末年始などの収集休止日を設定

2. **曜日の指定**
   - `weekday`は数値で指定（0=日曜、1=月曜、...、6=土曜）
   - 複数の曜日を指定可能（例：`[1, 4]`で月曜と木曜）

3. **第n週の指定**
   - `nthDays`が未指定の場合は毎週収集
   - 指定する場合は配列で週を指定（例：`[2, 4]`で第2・4週）

4. **型の整合性**
   - `satisfies`演算子を使用して型の整合性を確保
   - 新しい設定を追加する際は既存の型定義に従うこと

5. **表示色の指定**
   - 背景色と文字色はカラーコードで指定

## 使用例

```typescript
import { CLEAN_CALENDARS } from "@/app/_config/clean-calendar/clean-config";

// 特定地域のカレンダー設定を取得
const calendar = CLEAN_CALENDARS.izumiHoncho12;

// 可燃ごみの収集パターンを取得
const burnablePattern = calendar.cleanSchedule.burnable?.collectionPattern;
```

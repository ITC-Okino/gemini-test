// 配列を指定のサイズに分割して返す
export function chunkArray<T>(a: Array<T>, size: number) {
  return Array.from(new Array(Math.ceil(a.length / size)), (_, i) =>
    a.slice(i * size, i * size + size),
  );
}

/**
 * 配列の中身を抽出するための関数のパラメーター。
 */
export type SelectFromArrayParams<T> = {
  /** 検索する配列 */
  values: T[];
  /** 抽出する数 */
  limit?: number;
  /** 抽出する開始位置 */
  offset?: number;
  /** 条件 */
  where: (value: T) => boolean;
  /** 並び替え条件 */
  orderBy?: (a: T, b: T) => number;
};

/**
 * 配列の中身を抽出する関数。
 */
export function selectFromArray<T>({
  values,
  limit = values.length,
  offset = 0,
  where,
  orderBy,
}: SelectFromArrayParams<T>) {
  const result: T[] = [];
  const sorted = orderBy ? values.toSorted(orderBy) : values;

  for (let i = offset, length = sorted.length; i < length; i++) {
    // 条件に合わない場合はスキップ
    if (!where(sorted[i])) {
      continue;
    }

    // 条件に合う場合は結果に追加
    result.push(sorted[i]);

    // 条件に合うものが limit と同じ数になったら終了
    if (result.length >= limit) {
      break;
    }
  }

  return result;
}

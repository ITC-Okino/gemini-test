/**
 * 既存のsearchParamsに新しいパラメータを追加して返す
 */
export function createQueryString({
  appends = [],
  searchParams,
  deletes = [],
}: {
  appends?: {
    name: string;
    values: string[];
  }[];
  deletes?: string[]; // 削除するキー
  searchParams: URLSearchParams;
}) {
  const params = new URLSearchParams(searchParams);
  // 不要なキーを削除する
  for (const deleteKey of deletes) {
    params.delete(deleteKey);
  }
  // キーバリューを追加する。
  for (const append of appends) {
    if (append.values.length === 1) {
      // 1件なら置き換え
      params.set(append.name, append.values[0]);
    } else if (append.values.length > 1) {
      // 複数ならキーを削除した上で追加
      params.delete(append.name);
      for (const value of append.values) {
        params.append(append.name, value);
      }
    }
  }
  return params.toString();
}

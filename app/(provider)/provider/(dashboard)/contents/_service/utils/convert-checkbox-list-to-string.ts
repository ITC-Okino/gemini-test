/**
 * チェックボックスリストのデータを文字列に変換する
 */
export const convertCheckboxListToString = (data?: Record<string, boolean>) => {
  if (!data) return undefined;
  return Object.entries(data)
    .filter(([_, value]) => value)
    .map(([key]) => key)
    .join(",");
};

/**
 * 逆変換。カンマ区切りの文字列を、チェックボックスリストのデータに変換する
 * 出力形式
 * {
 *   "key1": true,
 *   "key2": true,
 *   ...
 * }
 */
export const convertStringToCheckboxList = (data?: string | null) => {
  if (!data) return undefined;
  return data.split(",").reduce((acc, key) => {
    //@ts-ignore
    acc[key] = true;
    return acc;
  }, {});
};

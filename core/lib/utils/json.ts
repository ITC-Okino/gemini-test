/**
 * JSON 文字列に変換する。
 *
 * @param value
 * @param fallbackValue
 * @returns
 */
export function safeJSONStringify<F = undefined>(
  value: unknown,
  fallbackValue?: F,
) {
  try {
    return JSON.stringify(value);
  } catch {
    return fallbackValue;
  }
}

/**
 * JSON 文字列をパースする。
 *
 * @param value
 * @param fallbackValue
 * @returns
 */
export function safeJSONParse<V = unknown, F = undefined>(
  value: string,
  fallbackValue?: F,
) {
  try {
    return JSON.parse(value) as V;
  } catch {
    return fallbackValue;
  }
}

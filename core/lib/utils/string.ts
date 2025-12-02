export function arrayBufferToString(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
export function stringToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * ゼロフィルされた文字列の先頭の0を削除する
 *
 * 一旦数値化してから再度文字列化する
 *
 * @param str
 * @returns
 */
export function trimLeftZero(str?: string) {
  if (!str) {
    return "";
  }
  return Number.parseInt(str).toString();
}

/**
 * 年月日の数値オブジェクトを受け取って、yyyyMMdd形式の文字列に連結して返す
 * @param param0
 * @returns
 */
export function convertYmdToString({
  year,
  month,
  day,
}: {
  year: number;
  month: number;
  day: number;
}): string {
  return `${year}${month.toString().padStart(2, "0")}${day.toString().padStart(2, "0")}`;
}

import Encoding from "encoding-japanese";

/**
 * SJISの場合、UTF8に変換して返します。
 * @param str
 * @returns
 */
export function sjisToUtf8(str: string) {
  const detectedEncoding = Encoding.detect(Encoding.stringToCode(str));
  if (detectedEncoding === "SJIS") {
    const sjisArray = Encoding.stringToCode(str); // Convert string to code array
    const unicodeArray = Encoding.convert(sjisArray, {
      to: "UNICODE",
      from: "SJIS",
    });
    return Encoding.codeToString(unicodeArray);
  }
  // そのまま返す
  return str;
}

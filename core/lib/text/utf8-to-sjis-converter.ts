import Encoding from "encoding-japanese";

export function utf8ToSjis(str: string) {
  const unicodeArray = Encoding.stringToCode(str); // Convert string to code array
  const sjisArray = Encoding.convert(unicodeArray, {
    to: "SJIS",
    from: "UNICODE",
  });
  return new Uint8Array(sjisArray);
}

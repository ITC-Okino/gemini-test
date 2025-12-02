import Encoding from "encoding-japanese";

// ファイルの中身がUTF-8ではない場合、UTF-8に変換する。
export async function convertFileToUtf8(file: File): Promise<File> {
  const buffer = await file.arrayBuffer();
  const array = new Uint8Array(buffer);
  const detectedEncoding = Encoding.detect(array);
  if (detectedEncoding === "UTF8") {
    return file;
  }
  const unicodeArray = Encoding.convert(array, {
    to: "UNICODE",
    from: "SJIS",
  });
  const converted = Encoding.codeToString(unicodeArray);
  const blob = new Blob([converted], { type: "text/csv" });
  return new File([blob], file.name, { type: "text/csv" });
}

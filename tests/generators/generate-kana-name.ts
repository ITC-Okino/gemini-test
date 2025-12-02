/**
 * ランダムな長さのひらがな文字列を生成する関数
 */
export function generateKanaName() {
  const nameKanaBase = ["あ", "い", "う", "え", "お"];
  const randomLength = Math.floor(Math.random() * 8) + 1; // 1-8 の間でランダムな長さを生成

  let result = "";
  for (let i = 0; i < randomLength; i++) {
    result += nameKanaBase[Math.floor(Math.random() * nameKanaBase.length)];
  }

  return result;
}

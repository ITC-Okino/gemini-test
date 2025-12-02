export function getMapUrl(address: string) {
  // 住所からGoolgleMapのURLを生成する
  return `http://local.google.co.jp/maps?q=${address}`;
}

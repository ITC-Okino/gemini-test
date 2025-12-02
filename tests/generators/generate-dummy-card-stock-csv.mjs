/**
 * カード在庫CSVアップロード用のダミーファイルを生成します。
 * テスト環境では利用できません。Localのみで利用します。
 * countを修正することで、ダミーデータの件数を変更できます。
 * 実行方法： pnpm generate-dummy-card-stock
 * => リポジトリルートに、dummy-card-stock-csv-${count}.csvの名前でファイルを生成します。
 */
import fs from "node:fs";
import Papa from "papaparse";

function generateDummyCSVFile({ count }) {
  // 5万件のダミーデータを作成
  // 4桁のランダム数値を生成
  const random4Digits = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  const data = Array.from({ length: count }, (_, i) => ({
    encode:
      "a30000000000000000000000000000000000000100000000000000000000000000000",
    cardNo: `8${random4Digits}${i.toString().padStart(11, "0")}`,
    pinCode: "123456",
  }));
  const csv = Papa.unparse(data, {
    quotes: false,
    header: true,
    delimiter: ",",

    newline: "\r\n",
    columns: ["encode", "cardNo", "pinCode"],
  });

  fs.writeFileSync(`dummy-card-stock-csv-${count}.csv`, csv);
}

// 500件のアップロードファイルを作成する。
generateDummyCSVFile({ count: 500 });

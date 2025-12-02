import { expect, it } from "vitest";

import { zipSearchAction } from "./zip-search-action";

// 戻り値のサンプル
// {
//   result: {
//     ok: true,
//     data: {
//       prefCode: '13',
//       cityCode: '101',
//       postcode: '1000001',
//       pref: '東京都',
//       city: '千代田区',
//       town: '千代田',
//       allAddress: '東京都千代田区千代田'
//     }
//   }
// }
it.skip("Basic Test", async () => {
  const result = await zipSearchAction({ zipNumber: "1000001" });
  expect(result).toBeTruthy();
});

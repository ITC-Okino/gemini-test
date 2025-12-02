import { describe, expect, test } from "vitest";

import { calcTax } from "./tax";

describe("tax.test", async () => {
  test.each([
    [0, { amountExcludeTax: 0, tax: 0, amountIncludeTax: 0 }],
    [260, { amountExcludeTax: 260, tax: 26, amountIncludeTax: 286 }],
    [1000, { amountExcludeTax: 1000, tax: 100, amountIncludeTax: 1100 }],
    [2000, { amountExcludeTax: 2000, tax: 200, amountIncludeTax: 2200 }],
    [3500, { amountExcludeTax: 3500, tax: 350, amountIncludeTax: 3850 }],
    [5000, { amountExcludeTax: 5000, tax: 500, amountIncludeTax: 5500 }],
    [8000, { amountExcludeTax: 8000, tax: 800, amountIncludeTax: 8800 }],
    [10000, { amountExcludeTax: 10000, tax: 1000, amountIncludeTax: 11000 }],
  ])(
    "税抜 %s, 計算結果 %s",
    (source, { amountExcludeTax, tax, amountIncludeTax }) => {
      expect(calcTax(source)).toEqual({
        amountExcludeTax,
        tax,
        amountIncludeTax,
      });
    },
  );
});

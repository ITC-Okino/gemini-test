import { describe, expect, test } from "vitest";

import { truncateNumber, validateNumber } from "./number";

describe("tax.test", async () => {
  /**
   * 小数点以下切り捨てのテスト
   */
  test.each([
    [100, 100],
    [123.45, 123],
    [0.789, 0],
    [100000000.0, 100000000],
  ])("入力 %s, 出力 %s", (actual, expected) => {
    expect(truncateNumber(actual)).toEqual(expected);
  });

  /**
   * 数値の正規化のテスト
   * 0以下なら0に変換して、そうでなければ小数点以下切り捨てにする
   */
  test.each([
    [100, 100],
    [123.45, 123],
    [0.789, 0],
    [-5, 0],
    [-5.67, 0],
    [1000 * 0.03, 30],
    [0 * 0.03, 0],
    [100000000.0, 100000000],
  ])("入力 %s, 出力 %s", (actual, expected) => {
    expect(validateNumber(actual)).toEqual(expected);
  });
});

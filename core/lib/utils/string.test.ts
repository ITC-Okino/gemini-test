import { describe, expect, test } from "vitest";

import { convertYmdToString, trimLeftZero } from "./string";

describe("string.test", async () => {
  test("ゼロフィルされた文字列の左ゼロをトリムする", async () => {
    expect(trimLeftZero("01")).toBe("1");
    expect(trimLeftZero("24")).toBe("24");
    expect(trimLeftZero("30")).toBe("30");
  });

  test("ymdオブジェクトからyyyyMMdd形式文字列を生成する", async () => {
    expect(convertYmdToString({ year: 2021, month: 1, day: 1 })).toBe(
      "20210101",
    );
    expect(convertYmdToString({ year: 2020, month: 3, day: 24 })).toBe(
      "20200324",
    );
    expect(convertYmdToString({ year: 2019, month: 10, day: 5 })).toBe(
      "20191005",
    );
  });
});

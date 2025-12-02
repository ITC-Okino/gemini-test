import { describe, expect, it } from "vitest";

import { hankaku2Zenkaku, zenkaku2Hankaku } from "./hankaku-zenkaku-coverter";

describe("半角全角変換", async () => {
  it("半角=>全角", async () => {
    const text = "ｱｱｱｱ01234ZZA1234ABCDｲｲｲアアアア";
    const converted = hankaku2Zenkaku(text);
    expect(converted).toBe(
      "アアアア０１２３４ＺＺＡ１２３４ＡＢＣＤイイイアアアア",
    );
    expect(true).toBe(true);
  });

  it("全角=>半角", async () => {
    const text = "アアアア０１２３４ＺＺＡ1234ABCDｲｲｲ";
    const converted = zenkaku2Hankaku(text);
    expect(converted).toBe("ｱｱｱｱ01234ZZA1234ABCDｲｲｲ");
    expect(true).toBe(true);
  });

  it("全角記号=>半角", async () => {
    const text = "（アアアア）／．イイ イ－";
    const converted = zenkaku2Hankaku(text);
    expect(converted).toBe("(ｱｱｱｱ)/.ｲｲ ｲ-");
  });

  it("半角小文字=>全角大文字", () => {
    const text = "ブッチャケショウリョコウ";
    const converted = zenkaku2Hankaku(text);
    expect(converted).toBe("ﾌﾞﾂﾁﾔｹｼﾖｳﾘﾖｺｳ");

    const text2 = "ｽｽﾞｷﾏｯｹﾝﾕｰｼｮｳｺﾁｬﾝ";
    const converted2 = zenkaku2Hankaku(text2);
    expect(converted2).toBe("ｽｽﾞｷﾏﾂｹﾝﾕｰｼﾖｳｺﾁﾔﾝ");
  });
});

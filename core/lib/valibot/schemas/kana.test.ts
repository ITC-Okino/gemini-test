import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  hanKanaSchema,
  hiraganaSchema,
  kanaSchema,
  zenKanaSchema,
} from "./kana";

describe("Valibot Kana Schema のテスト", () => {
  describe("hiraganaSchema", () => {
    it("正しいひらがなを受け入れる", () => {
      const case1 = safeParse(hiraganaSchema, "たろう");
      expect(case1.success).toBe(true);

      const case2 = safeParse(hiraganaSchema, "はなこ　さん");
      expect(case2.success).toBe(true);
    });

    it("ひらがな以外の文字を拒否する", () => {
      const case1 = safeParse(hiraganaSchema, "タロウ");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("ひらがなで入力してください。");
      }

      const case2 = safeParse(hiraganaSchema, "taro");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe("ひらがなで入力してください。");
      }
    });

    it("100文字を超える入力を拒否する", () => {
      const longText = "あ".repeat(101);
      const case1 = safeParse(hiraganaSchema, longText);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("100文字以内で入力してください。");
      }
    });
  });

  describe("kanaSchema", () => {
    it("正しい全角・半角カナを受け入れる", () => {
      const case1 = safeParse(kanaSchema, "タロウ");
      expect(case1.success).toBe(true);

      const case2 = safeParse(kanaSchema, "ﾊﾅｺ");
      expect(case2.success).toBe(true);
    });

    it("カナ以外の文字を拒否する", () => {
      const case1 = safeParse(kanaSchema, "たろう");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("カナで入力してください。");
      }

      const case2 = safeParse(kanaSchema, "TARO");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe("カナで入力してください。");
      }
    });
  });

  describe("zenKanaSchema", () => {
    it("正しい全角カナを受け入れる", () => {
      const case1 = safeParse(zenKanaSchema, "タロウ");
      expect(case1.success).toBe(true);

      const case2 = safeParse(zenKanaSchema, "ハナコ　サン");
      expect(case2.success).toBe(true);
    });

    it("全角カナ以外の文字を拒否する", () => {
      const case1 = safeParse(zenKanaSchema, "ﾀﾛｳ");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("全角カナで入力してください。");
      }
    });
  });

  describe("hanKanaSchema", () => {
    it("正しい半角カナを受け入れる", () => {
      const case1 = safeParse(hanKanaSchema, "ﾀﾛｳ");
      expect(case1.success).toBe(true);

      const case2 = safeParse(hanKanaSchema, "ﾊﾅｺ ｻﾝ");
      expect(case2.success).toBe(true);
    });

    it("半角カナ以外の文字を拒否する", () => {
      const case1 = safeParse(hanKanaSchema, "タロウ");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("半角カナで入力してください。");
      }
    });
  });
});

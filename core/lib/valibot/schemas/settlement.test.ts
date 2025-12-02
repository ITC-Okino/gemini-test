import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  cardNoSchema,
  settlementRateSchema,
  terminalIdSchema,
} from "./settlement";

describe("Valibot Settlement Schema のテスト", () => {
  describe("settlementRateSchema", () => {
    it("正しい精算レートを受け入れる", () => {
      const case1 = safeParse(settlementRateSchema, "0.00");
      expect(case1.success).toBe(true);

      const case3 = safeParse(settlementRateSchema, "50.05");
      expect(case3.success).toBe(true);

      const case2 = safeParse(settlementRateSchema, "99.99");
      expect(case2.success).toBe(true);

      const case4 = safeParse(settlementRateSchema, 0);
      expect(case4.success).toBe(true);

      const case5 = safeParse(settlementRateSchema, 50.05);
      expect(case5.success).toBe(true);

      const case6 = safeParse(settlementRateSchema, 99.99);
      expect(case6.success).toBe(true);
    });

    it("不正な形式の精算レートを拒否する", () => {
      const case1 = safeParse(settlementRateSchema, "100.00");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "0.00から99.99までの間で数値で入力してください。",
        );
      }

      const case2 = safeParse(settlementRateSchema, "abc");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "0.00から99.99までの間で数値で入力してください。",
        );
      }
    });
  });

  describe("cardNoSchema", () => {
    it("正しいカード番号を受け入れる", () => {
      const case1 = safeParse(cardNoSchema, "1234567890123456");
      expect(case1.success).toBe(true);

      const case2 = safeParse(cardNoSchema, "9876543210987654");
      expect(case2.success).toBe(true);
    });

    it("不正な形式のカード番号を拒否する", () => {
      const case1 = safeParse(cardNoSchema, "12345"); // 桁数不足
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "カード番号は16桁の数字で入力してください。",
        );
      }

      const case2 = safeParse(cardNoSchema, "12345678901234567"); // 桁数超過
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "カード番号は16桁の数字で入力してください。",
        );
      }

      const case3 = safeParse(cardNoSchema, "abcd1234efgh5678"); // 数字以外を含む
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "カード番号は16桁の数字で入力してください。",
        );
      }
    });
  });

  describe("terminalIdSchema", () => {
    it("正しい端末IDを受け入れる", () => {
      const case1 = safeParse(terminalIdSchema, "1234567890123");
      expect(case1.success).toBe(true);

      const case2 = safeParse(terminalIdSchema, "0123456789012");
      expect(case2.success).toBe(true);
    });

    it("不正な形式の端末IDを拒否する", () => {
      const case1 = safeParse(terminalIdSchema, ""); // 空文字
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "端末IDは13桁で入力してください。",
        );
      }

      const case2 = safeParse(terminalIdSchema, "abc1234567890"); // 数字以外を含む
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "端末IDは全て数字である必要があります。",
        );
      }

      const case3 = safeParse(terminalIdSchema, "  "); // 空白文字
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "端末IDは13桁で入力してください。",
        );
      }
    });
  });
});

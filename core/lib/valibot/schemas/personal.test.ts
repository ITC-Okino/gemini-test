import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import { telStrictSchema, zipStrictSchema } from "./personal";

describe("Valibot Personal Schema のテスト", () => {
  describe("telStrictSchema", () => {
    it("正しい電話番号を受け入れる", () => {
      const case1 = safeParse(telStrictSchema, "0312345678");
      expect(case1.success).toBe(true);

      const case2 = safeParse(telStrictSchema, "09012345678");
      expect(case2.success).toBe(true);
    });

    it("不正な形式の電話番号を拒否する", () => {
      const case1 = safeParse(telStrictSchema, "123");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "電話番号の形式が正しくありません。",
        );
      }

      const case2 = safeParse(telStrictSchema, "090-1234-5678");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "電話番号の形式が正しくありません。",
        );
      }

      const case3 = safeParse(telStrictSchema, "090123456789"); // 12桁
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "電話番号の形式が正しくありません。",
        );
      }
    });
  });

  describe("zipStrictSchema", () => {
    it("正しい郵便番号を受け入れる", () => {
      const case1 = safeParse(zipStrictSchema, "1234567");
      expect(case1.success).toBe(true);
    });

    it("不正な形式の郵便番号を拒否する", () => {
      const case1 = safeParse(zipStrictSchema, "123-4567");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "郵便番号の形式が正しくありません。",
        );
      }

      const case2 = safeParse(zipStrictSchema, "12345");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "郵便番号の形式が正しくありません。",
        );
      }

      const case3 = safeParse(zipStrictSchema, "12345678"); // 8桁
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "郵便番号の形式が正しくありません。",
        );
      }
    });
  });
});

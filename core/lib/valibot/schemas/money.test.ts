import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import { yenSchema, yenWithZeroSchema } from "./money";

describe("Valibot Money Schema のテスト", () => {
  describe("yenSchema", () => {
    it("正しい金額を受け入れる", () => {
      const case1 = safeParse(yenSchema, 1000);
      expect(case1.success).toBe(true);

      const case2 = safeParse(yenSchema, "5000");
      expect(case2.success).toBe(true);

      const case3 = safeParse(yenSchema, 999999999);
      expect(case3.success).toBe(true);
    });

    it("0円を拒否する", () => {
      const case1 = safeParse(yenSchema, 0);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: >=1 を期待しましたが、 0 を受け取りました",
        );
      }
    });

    it("負の金額を拒否する", () => {
      const case1 = safeParse(yenSchema, -1000);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: >=1 を期待しましたが、 -1000 を受け取りました",
        );
      }
    });

    it("上限を超える金額を拒否する", () => {
      const case1 = safeParse(yenSchema, 1000000000);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: <=999999999 を期待しましたが、 1000000000 を受け取りました",
        );
      }
    });

    it("小数を拒否する", () => {
      const case1 = safeParse(yenSchema, 1000.5);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な整数: 1000.5 を受け取りました",
        );
      }
    });
  });

  describe("yenWithZeroSchema", () => {
    it("正しい金額を受け入れる", () => {
      const case1 = safeParse(yenWithZeroSchema, 0);
      expect(case1.success).toBe(true);

      const case2 = safeParse(yenWithZeroSchema, "5000");
      expect(case2.success).toBe(true);

      const case3 = safeParse(yenWithZeroSchema, 999999999);
      expect(case3.success).toBe(true);
    });

    it("負の金額を拒否する", () => {
      const case1 = safeParse(yenWithZeroSchema, -1000);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: >=0 を期待しましたが、 -1000 を受け取りました",
        );
      }
    });

    it("上限を超える金額を拒否する", () => {
      const case1 = safeParse(yenWithZeroSchema, 1000000000);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: <=999999999 を期待しましたが、 1000000000 を受け取りました",
        );
      }
    });

    it("小数を拒否する", () => {
      const case1 = safeParse(yenWithZeroSchema, 1000.5);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な整数: 1000.5 を受け取りました",
        );
      }
    });
  });
});

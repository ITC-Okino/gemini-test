import { parse, safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import { booleanSchema, intSchema } from "./primitive";

describe("Valibot Primitive Schema のテスト", () => {
  describe("booleanSchema", () => {
    it("真偽値に変換する", () => {
      const case1 = parse(booleanSchema, true);
      expect(case1).toBe(true);

      const case2 = parse(booleanSchema, false);
      expect(case2).toBe(false);

      const case3 = parse(booleanSchema, 1);
      expect(case3).toBe(true);

      const case4 = parse(booleanSchema, 0);
      expect(case4).toBe(false);

      const case5 = parse(booleanSchema, "true");
      expect(case5).toBe(true);

      const case6 = parse(booleanSchema, "");
      expect(case6).toBe(false);
    });
  });

  describe("intSchema", () => {
    it("整数値を受け入れる", () => {
      const case1 = parse(intSchema, 123);
      expect(case1).toBe(123);

      const case2 = parse(intSchema, "456");
      expect(case2).toBe(456);
    });

    it("小数を拒否する", () => {
      const case1 = safeParse(intSchema, 123.45);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な整数: 123.45 を受け取りました",
        );
      }
    });

    it("数値に変換できない値を拒否する", () => {
      const case1 = safeParse(intSchema, "abc");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な整数: NaN を受け取りました",
        );
      }
    });
  });
});

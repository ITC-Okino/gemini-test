import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import { arrayOperationSchema } from "./operation";

describe("Valibot Operation Schema のテスト", () => {
  describe("arrayOperationSchema", () => {
    it("正しい配列操作を受け入れる", () => {
      const case1 = safeParse(arrayOperationSchema, "append");
      expect(case1.success).toBe(true);

      const case2 = safeParse(arrayOperationSchema, "remove");
      expect(case2.success).toBe(true);

      const case3 = safeParse(arrayOperationSchema, "update");
      expect(case3.success).toBe(true);
    });

    it("不正な配列操作を拒否する", () => {
      const case1 = safeParse(arrayOperationSchema, "invalid");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          `無効な型: ("append" | "remove" | "update") を期待しましたが、 "invalid" を受け取りました`,
        );
      }

      const case2 = safeParse(arrayOperationSchema, "");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          `無効な型: ("append" | "remove" | "update") を期待しましたが、 "" を受け取りました`,
        );
      }
    });
  });
});

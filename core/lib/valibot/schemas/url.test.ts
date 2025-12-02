import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import { urlSchema } from "./url";

describe("Valibot URL Schema のテスト", () => {
  describe("urlSchema", () => {
    it("正しいURLを受け入れる", () => {
      const case1 = safeParse(urlSchema, "https://www.google.com/maps");
      expect(case1.success).toBe(true);

      const case2 = safeParse(urlSchema, "https://goo.gl/maps/abcdefg123456");
      expect(case2.success).toBe(true);

      const case3 = safeParse(urlSchema, "http://maps.google.com/?q=Tokyo");
      expect(case3.success).toBe(true);
    });

    it("不正な形式のURLを拒否する", () => {
      const case1 = safeParse(urlSchema, "invalid-url");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("URLの形式が正しくありません。");
      }

      const case2 = safeParse(urlSchema, "ftp://example.com");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "httpsで始まるURLを指定してください。",
        );
      }
    });

    it("2048 文字を超えるURLを拒否する", () => {
      const longUrl = `https://example.com/${"a".repeat(2029)}`;
      const case1 = safeParse(urlSchema, longUrl);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("URLが長すぎます。");
      }
    });
  });
});

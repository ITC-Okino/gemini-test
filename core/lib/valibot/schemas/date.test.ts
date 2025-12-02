import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  dateSchema,
  daySchema,
  monthSchema,
  timeSchema,
  yearSchema,
} from "./date";

describe("Valibot Date Schema のテスト", () => {
  describe("dateSchema", () => {
    it("正しい日付を受け入れる", () => {
      const case1 = safeParse(dateSchema, "2023-01-01");
      expect(case1.success).toBe(true);

      const case2 = safeParse(dateSchema, 1672531200000); // 2023-01-01
      expect(case2.success).toBe(true);

      const case3 = safeParse(dateSchema, new Date("2023-01-01"));
      expect(case3.success).toBe(true);
    });

    it("不正な日付を拒否する", () => {
      const case1 = safeParse(dateSchema, "invalid-date");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("日付が不正です。");
      }
    });
  });

  describe("yearSchema", () => {
    it("正しい年を受け入れる", () => {
      const case1 = safeParse(yearSchema, 2023);
      expect(case1.success).toBe(true);
    });

    it("範囲外の年を拒否する", () => {
      const case1 = safeParse(yearSchema, 1899);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: >=1900 を期待しましたが、 1899 を受け取りました",
        );
      }

      const case2 = safeParse(yearSchema, 2501);
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "無効な値: <=2500 を期待しましたが、 2501 を受け取りました",
        );
      }
    });
  });

  describe("monthSchema", () => {
    it("正しい月を受け入れる", () => {
      const case1 = safeParse(monthSchema, 1);
      expect(case1.success).toBe(true);

      const case2 = safeParse(monthSchema, 12);
      expect(case2.success).toBe(true);
    });

    it("範囲外の月を拒否する", () => {
      const case1 = safeParse(monthSchema, 0);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: >=1 を期待しましたが、 0 を受け取りました",
        );
      }

      const case2 = safeParse(monthSchema, 13);
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "無効な値: <=12 を期待しましたが、 13 を受け取りました",
        );
      }
    });
  });

  describe("daySchema", () => {
    it("正しい日を受け入れる", () => {
      const case1 = safeParse(daySchema, 1);
      expect(case1.success).toBe(true);

      const case2 = safeParse(daySchema, 31);
      expect(case2.success).toBe(true);
    });

    it("範囲外の日を拒否する", () => {
      const case1 = safeParse(daySchema, 0);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な値: >=1 を期待しましたが、 0 を受け取りました",
        );
      }

      const case2 = safeParse(daySchema, 32);
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "無効な値: <=31 を期待しましたが、 32 を受け取りました",
        );
      }
    });
  });

  describe("timeSchema", () => {
    it("正しい時刻形式を受け入れる", () => {
      const case1 = safeParse(timeSchema, "09:00");
      expect(case1.success).toBe(true);

      const case2 = safeParse(timeSchema, "23:59");
      expect(case2.success).toBe(true);
    });

    it("不正な時刻形式を拒否する", () => {
      const case1 = safeParse(timeSchema, "24:00");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("HH:mm の形式ではありません。");
      }

      const case2 = safeParse(timeSchema, "09:60");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe("HH:mm の形式ではありません。");
      }

      const case3 = safeParse(timeSchema, "9:00");
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe("HH:mm の形式ではありません。");
      }
    });
  });
});

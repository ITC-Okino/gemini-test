import { BankAccountTypeEnum } from "@/db/schema/common.enum";
import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  accountNumberSchema,
  accountTypeSchema,
  bankAccountNameSchema,
  bankAccountSchema,
  bankCodeSchema,
  branchCodeSchema,
} from "./personal-bank";

describe("Valibot Personal Bank Schema のテスト", () => {
  describe("bankCodeSchema", () => {
    it("正しい銀行コードを受け入れる", () => {
      const case1 = safeParse(bankCodeSchema, "0001");
      expect(case1.success).toBe(true);

      const case2 = safeParse(bankCodeSchema, "9999");
      expect(case2.success).toBe(true);
    });

    it("不正な形式の銀行コードを拒否する", () => {
      const case1 = safeParse(bankCodeSchema, "123");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "銀行コードは4桁の数字で入力してください。",
        );
      }

      const case2 = safeParse(bankCodeSchema, "12345");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "銀行コードは4桁の数字で入力してください。",
        );
      }

      const case3 = safeParse(bankCodeSchema, "abcd");
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "銀行コードは4桁の数字で入力してください。",
        );
      }
    });
  });

  describe("branchCodeSchema", () => {
    it("正しい支店コードを受け入れる", () => {
      const case1 = safeParse(branchCodeSchema, "001");
      expect(case1.success).toBe(true);

      const case2 = safeParse(branchCodeSchema, "999");
      expect(case2.success).toBe(true);
    });

    it("不正な形式の支店コードを拒否する", () => {
      const case1 = safeParse(branchCodeSchema, "12");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "支店コードは3桁の数字で入力してください。",
        );
      }

      const case2 = safeParse(branchCodeSchema, "1234");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "支店コードは3桁の数字で入力してください。",
        );
      }

      const case3 = safeParse(branchCodeSchema, "abc");
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "支店コードは3桁の数字で入力してください。",
        );
      }
    });
  });

  describe("accountTypeSchema", () => {
    it("正しい口座種別を受け入れる", () => {
      const case1 = safeParse(accountTypeSchema, BankAccountTypeEnum.ORDINARY);
      expect(case1.success).toBe(true);

      const case2 = safeParse(accountTypeSchema, BankAccountTypeEnum.CURRENT);
      expect(case2.success).toBe(true);
    });

    it("不正な口座種別を拒否する", () => {
      const case1 = safeParse(accountTypeSchema, "INVALID");
      expect(case1.success).toBe(false);
    });
  });

  describe("accountNumberSchema", () => {
    it("正しい口座番号を受け入れる", () => {
      const case1 = safeParse(accountNumberSchema, "12345");
      expect(case1.success).toBe(true);

      const case2 = safeParse(accountNumberSchema, "1234567");
      expect(case2.success).toBe(true);
    });

    it("不正な形式の口座番号を拒否する", () => {
      const case1 = safeParse(accountNumberSchema, "1234");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "口座番号は5桁以上7桁以下の数字で入力してください。",
        );
      }

      const case2 = safeParse(accountNumberSchema, "12345678");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "口座番号は5桁以上7桁以下の数字で入力してください。",
        );
      }

      const case3 = safeParse(accountNumberSchema, "abcde");
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "口座番号は5桁以上7桁以下の数字で入力してください。",
        );
      }
    });
  });

  describe("bankAccountNameSchema", () => {
    it("正しい口座名義人を受け入れる", () => {
      const case1 = safeParse(bankAccountNameSchema, "ﾔﾏﾀﾞ ﾀﾛｳ");
      expect(case1.success).toBe(true);

      const case2 = safeParse(bankAccountNameSchema, "ｶ)ﾔﾏﾀﾞ ｼﾖｳｼﾞ");
      expect(case2.success).toBe(true);
    });

    it("不正な形式の口座名義人を拒否する", () => {
      const case1 = safeParse(bankAccountNameSchema, "山田太郎");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "正しい名義人カナの形式で入力してください。",
        );
      }

      const case2 = safeParse(bankAccountNameSchema, "ヤマダ タロウ");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "正しい名義人カナの形式で入力してください。",
        );
      }

      const longName = "ﾔ".repeat(39);
      const case3 = safeParse(bankAccountNameSchema, longName);
      expect(case3.success).toBe(false);
      if (!case3.success) {
        expect(case3.issues[0].message).toBe(
          "無効な長さ: <=38 を期待しましたが、 39 を受け取りました",
        );
      }
    });
  });

  describe("bankAccountSchema", () => {
    it("正しい銀行口座情報を受け入れる", () => {
      const validAccount = {
        bankCode: "0001",
        branchCode: "001",
        accountType: BankAccountTypeEnum.ORDINARY,
        accountNumber: "1234567",
        accountName: "ﾔﾏﾀﾞ ﾀﾛｳ",
      };

      const case1 = safeParse(bankAccountSchema, validAccount);
      expect(case1.success).toBe(true);
    });

    it("不正な銀行口座情報を拒否する", () => {
      const invalidAccount = {
        bankCode: "001",
        branchCode: "01",
        accountType: "INVALID",
        accountNumber: "123",
        accountName: "山田太郎",
      };

      const case1 = safeParse(bankAccountSchema, invalidAccount);
      expect(case1.success).toBe(false);
    });
  });
});

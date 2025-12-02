import { safeParse } from "valibot";
import { describe, expect, it } from "vitest";
import {
  cuidSchema,
  customIdSchema,
  descriptionSchema,
  emailSchema,
  localGovernmentCodeSchema,
  nameSchema,
  textSchema,
} from "./basic";

describe("Valibot Basic Schema のテスト", () => {
  describe("cuidSchema", () => {
    it("正しい CUID2 形式の文字列を受け入れる", () => {
      const case1 = safeParse(cuidSchema, "kcwx44u8pcq8u87smbkxqmsp");
      expect(case1.success).toBe(true);
    });

    it("不正な形式の文字列を拒否する", () => {
      const case1 = safeParse(cuidSchema, "invalid-cuid");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("IDの形式が正しくありません。");
      }

      const case2 = safeParse(cuidSchema, "");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe("IDの形式が正しくありません。");
      }
    });
  });

  describe("customIdSchema", () => {
    it("正しいカスタムIDを受け入れる", () => {
      const case1 = safeParse(customIdSchema, "user123");
      expect(case1.success).toBe(true);

      const case2 = safeParse(customIdSchema, "custom-id-2023");
      expect(case2.success).toBe(true);
    });

    it("100文字を超えるIDを拒否する", () => {
      const longId = "a".repeat(101);
      const case1 = safeParse(customIdSchema, longId);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("100文字以内で入力してください。");
      }
    });
  });

  describe("localGovernmentCodeSchema", () => {
    it("正しい地方公共団体コードを受け入れる", () => {
      const case1 = safeParse(localGovernmentCodeSchema, "123456");
      expect(case1.success).toBe(true);

      const case2 = safeParse(localGovernmentCodeSchema, "999999");
      expect(case2.success).toBe(true);
    });

    it("6桁未満の数値文字列を拒否する", () => {
      const case1 = safeParse(localGovernmentCodeSchema, "12345");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な長さ: >=6 を期待しましたが、 5 を受け取りました",
        );
      }
    });

    it("空文字列を拒否する", () => {
      const case1 = safeParse(localGovernmentCodeSchema, "");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "無効な長さ: >=6 を期待しましたが、 0 を受け取りました",
        );
      }
    });
  });

  describe("textSchema", () => {
    it("正しいテキストを受け入れる", () => {
      const case1 = safeParse(textSchema, "これは正しいテキストです。");
      expect(case1.success).toBe(true);

      const case2 = safeParse(textSchema, "This is valid text.");
      expect(case2.success).toBe(true);
    });

    it("5000文字を超えるテキストを拒否する", () => {
      const longText = "あ".repeat(5001);
      const case1 = safeParse(textSchema, longText);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("入力した文字列が長すぎます。");
      }
    });
  });

  describe("descriptionSchema", () => {
    it("正しい説明を受け入れる", () => {
      const case1 = safeParse(descriptionSchema, "これは正しい説明文です。");
      expect(case1.success).toBe(true);

      const case2 = safeParse(
        descriptionSchema,
        "This is a valid description.",
      );
      expect(case2.success).toBe(true);
    });

    it("5000文字を超える説明を拒否する", () => {
      const longDescription = "あ".repeat(5001);
      const case1 = safeParse(descriptionSchema, longDescription);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("入力した文字列が長すぎます。");
      }
    });
  });

  describe("nameSchema", () => {
    it("正しい名前を受け入れる", () => {
      const case1 = safeParse(nameSchema, "山田太郎");
      expect(case1.success).toBe(true);

      const case2 = safeParse(nameSchema, "田中花子");
      expect(case2.success).toBe(true);
    });

    it("空文字を拒否する", () => {
      const case1 = safeParse(nameSchema, "");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("1文字以上で入力してください。");
      }
    });

    it("100文字を超える名前を拒否する", () => {
      const longName = "あ".repeat(101);
      const case1 = safeParse(nameSchema, longName);
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe("100文字以内で入力してください。");
      }
    });
  });

  describe("emailSchema", () => {
    it("正しいメールアドレスを受け入れる", () => {
      const case1 = safeParse(emailSchema, "test@example.com");
      expect(case1.success).toBe(true);

      const case2 = safeParse(emailSchema, "user.name+tag@example.co.jp");
      expect(case2.success).toBe(true);

      const case3 = safeParse(emailSchema, "test@sub.example.com");
      expect(case3.success).toBe(true);

      const case4 = safeParse(emailSchema, "user@sub1.sub2.example.co.jp");
      expect(case4.success).toBe(true);
    });

    it("不正な形式のメールアドレスを拒否する", () => {
      const case1 = safeParse(emailSchema, "invalid-email");
      expect(case1.success).toBe(false);
      if (!case1.success) {
        expect(case1.issues[0].message).toBe(
          "メールアドレスの形式が正しくありません。",
        );
      }

      const case2 = safeParse(emailSchema, "@example.com");
      expect(case2.success).toBe(false);
      if (!case2.success) {
        expect(case2.issues[0].message).toBe(
          "メールアドレスの形式が正しくありません。",
        );
      }
    });
  });
});

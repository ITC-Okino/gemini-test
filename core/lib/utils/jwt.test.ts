import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JWTPaylod } from "./jwt";
import { generateToken, verifyToken } from "./jwt";

describe("jwt", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.ACCESS_TOKEN_SECRET = "test-secret";
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  describe("generateToken", () => {
    it("正常系: トークンが生成できること", () => {
      const payload: JWTPaylod = {
        uid: "test-user-id",
        email: "test@example.com",
      };
      const expiresIn = 3600; // 1時間

      const token = generateToken(payload, expiresIn);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
    });
  });

  describe("verifyToken", () => {
    it("正常系: 有効なトークンを検証できること", () => {
      const payload: JWTPaylod = {
        uid: "test-user-id",
        email: "test@example.com",
      };
      const token = generateToken(payload, 3600);

      const decoded = verifyToken(token);
      expect(decoded).toBeDefined();
      expect(typeof decoded).toBe("object");
      if (typeof decoded === "object") {
        expect(decoded.uid).toBe(payload.uid);
        expect(decoded.email).toBe(payload.email);
      }
    });

    it("異常系: 無効なトークンの場合エラーとなること", () => {
      expect(() => verifyToken("invalid-token")).toThrow();
    });
  });
});

import type { SessionUser } from "@/core/lib/auth/user/session";
import { db } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { checkUniqueTerminalIdAction } from "./check-unique-terminal-id-action";

describe("checkUniqueTerminalIdAction", () => {
  let testMerchant: Awaited<ReturnType<typeof generateTestMerchant>>;
  let testMerchantStore: Awaited<ReturnType<typeof generateTestMerchantStore>>;
  let testUserWithMerchantAdmin: SessionUser;

  beforeAll(async () => {
    testMerchant = await generateTestMerchant();

    testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      terminalId: "test-terminal-id",
    });
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ユニークな端末IDの場合、trueを返すこと", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);
    const result = await checkUniqueTerminalIdAction(
      testMerchant.id,
      "unique-terminal-id",
    );
    expect(result).toBe(true);
  });

  it("既存の端末IDの場合、falseを返すこと", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);
    const result = await checkUniqueTerminalIdAction(
      testMerchant.id,
      testMerchantStore.terminalId,
    );
    expect(result).toBe(false);
  });

  it("excludeIdを指定した場合、そのIDを除外してチェックすること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);
    const result = await checkUniqueTerminalIdAction(
      testMerchant.id,
      testMerchantStore.terminalId,
      testMerchantStore.id,
    );
    expect(result).toBe(true);
  });

  it("存在しないexcludeIdを指定した場合、falseを返すこと", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);
    const result = await checkUniqueTerminalIdAction(
      testMerchant.id,
      testMerchantStore.terminalId,
      "non-existent-id",
    );
    expect(result).toBe(false);
  });

  it("存在しない加盟店IDを指定した場合、例外をスローすること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);
    await expect(
      checkUniqueTerminalIdAction(
        "non-existent-merchant-id",
        "test-terminal-id",
      ),
    ).rejects.toThrow("指定された加盟店が存在しません。");
  });

  it("エラーが発生した場合、例外をスローすること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);
    vi.spyOn(db, "select").mockRejectedValueOnce(new Error("Database error"));

    await expect(
      checkUniqueTerminalIdAction(testMerchant.id, "error-terminal-id"),
    ).rejects.toThrow("想定外のエラーが発生しました。");
  });
});

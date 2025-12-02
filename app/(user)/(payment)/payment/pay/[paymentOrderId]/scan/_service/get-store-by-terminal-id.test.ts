import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getStoreByTerminalId } from "./get-store-by-terminal-id";

describe("getStoreByTerminalId", async () => {
  const testMerchant = await generateTestMerchant();

  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const testInactiveMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    status: "INACTIVE",
  });

  const testUnpublishedMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    published: false,
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.resetAllMocks();
  });

  it("店舗端末IDから店舗情報を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getStoreByTerminalId(testMerchantStore.terminalId);

    expect(result.id).toBe(testMerchantStore.id);
    expect(result.name).toBe(testMerchantStore.name);
    expect(result.genre).toBe(testMerchantStore.genre);
  });

  it("非アクティブな店舗の場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    await expect(
      getStoreByTerminalId(testInactiveMerchantStore.terminalId),
    ).rejects.toThrow("店舗が見つかりませんでした");
  });

  it("非公開の店舗の場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    await expect(
      getStoreByTerminalId(testUnpublishedMerchantStore.terminalId),
    ).rejects.toThrow("店舗が見つかりませんでした");
  });

  it("存在しない店舗端末IDの場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    await expect(
      getStoreByTerminalId("non_existent_terminal_id"),
    ).rejects.toThrow("店舗が見つかりませんでした");
  });
});

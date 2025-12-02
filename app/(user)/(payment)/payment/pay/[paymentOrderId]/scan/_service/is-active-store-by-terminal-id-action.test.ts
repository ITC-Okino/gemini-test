import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { isActiveStoreByTerminalIdAction } from "./is-active-store-by-terminal-id-action";

describe("isActiveStoreByTerminalIdAction", async () => {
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

    const result = await isActiveStoreByTerminalIdAction(
      testMerchantStore.terminalId,
    );

    expect(result.ok).toBe(true);
    expect(result.data).toBe(true);
  });

  it("非アクティブな店舗の場合、false を返すこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await isActiveStoreByTerminalIdAction(
      testInactiveMerchantStore.terminalId,
    );

    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });

  it("非公開の店舗の場合、false を返すこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await isActiveStoreByTerminalIdAction(
      testUnpublishedMerchantStore.terminalId,
    );

    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });

  it("存在しない店舗端末IDの場合、false を返すこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await isActiveStoreByTerminalIdAction(
      "non_existent_terminal_id",
    );

    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });
});

import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { ActiveStatusEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listStores } from "./list-stores";

describe("getStores", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    status: ActiveStatusEnum.ACTIVE,
    published: true,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("店舗一覧を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listStores({ merchantId: testMerchant.id });

    expect(result).toMatchObject([
      {
        id: testStore.id,
        name: testStore.name,
        genre: testStore.genre,
      },
    ]);
  });

  it("非公開の店舗は取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 非公開の店舗を作成
    await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: false,
    });

    const result = await listStores({ merchantId: testMerchant.id });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(testStore.id);
  });

  it("非アクティブな店舗は取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 非アクティブな店舗を作成
    await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
      published: true,
    });

    const result = await listStores({ merchantId: testMerchant.id });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(testStore.id);
  });

  it("limit指定で指定件数のみ取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 追加の店舗を作成
    await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: true,
    });

    const result = await listStores({ merchantId: testMerchant.id, limit: 1 });

    expect(result).toHaveLength(1);
  });
});

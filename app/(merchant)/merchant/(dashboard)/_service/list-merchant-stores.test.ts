import type { PageSizeEnum } from "@/core/types/data-table";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMerchantStores } from "./list-merchant-stores";

describe("listMerchantStores", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店管理者
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  const testMerchantStoreCount = 3;
  await generateTestMerchantStores(testMerchantStoreCount, (index) => ({
    merchantId: testMerchant.id,
    name: `テスト店舗${index + 1}`,
    status: index % 2 === 0 ? "ACTIVE" : "INACTIVE",
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const pageSize = testMerchantStoreCount as PageSizeEnum;

    const result = await listMerchantStores({
      merchantId: testMerchant.id,
      pageSize,
    });

    expect(result.data).toHaveLength(pageSize);
    expect(result.count).toBeGreaterThanOrEqual(testMerchantStoreCount);

    for (const store of result.data) {
      expect(store).toMatchObject({
        id: expect.any(String),
        merchantId: testMerchant.id,
        name: expect.any(String),
        genre: expect.any(String),
        zip: expect.any(String),
        prefecture: expect.any(String),
        city: expect.any(String),
        address1: expect.any(String),
        tel: expect.any(String),
        terminalId: expect.any(String),
        status: expect.stringMatching(/^(ACTIVE|INACTIVE)$/),
        createdAt: expect.any(Date),
      });
    }
  });

  it("検索フィルターが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const searchKeyword = "テスト店舗1";

    const result = await listMerchantStores({
      merchantId: testMerchant.id,
      filter: { search: searchKeyword },
    });

    expect(
      result.data.every((store) => store.name.includes(searchKeyword)),
    ).toBe(true);
  });

  it("ステータスフィルターが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const searchStatus = "ACTIVE";

    const result = await listMerchantStores({
      merchantId: testMerchant.id,
      filter: { status: searchStatus },
    });

    expect(result.data.every((store) => store.status === searchStatus)).toBe(
      true,
    );
  });

  it("ページサイズが大きすぎる場合にエラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const tooLargePageSize = 1000 as PageSizeEnum;

    await expect(
      listMerchantStores({
        merchantId: testMerchant.id,
        pageSize: tooLargePageSize,
      }),
    ).rejects.toThrow();
  });

  // 下位権限チェック用のテスト店舗・店舗管理者
  const testLowerMerchantStore = (
    await generateTestMerchantStores(1, () => ({
      merchantId: testMerchant.id,
      name: "テスト店舗",
      status: "ACTIVE",
    }))
  )[0];
  const testLowerUserWithMerchantStore =
    await generateTestUserWithMerchantStore({
      merchantStoreId: testLowerMerchantStore.id,
    });
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchantStore);
    await expect(
      listMerchantStores({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});

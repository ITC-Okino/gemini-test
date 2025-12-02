import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterEach, describe, expect, it, vi } from "vitest";
import { listStores } from "./list-stores";

describe("listStores", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店データを作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店店舗を作成
  const genre = MerchantStoreGenreEnum.RESTAURANT;
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    genre,
    latitude: 35.6812,
    longitude: 139.7671,
  });

  afterEach(async () => {
    vi.resetAllMocks();
  });

  it("店舗一覧を正常に取得できること", async () => {
    if (!testMerchantStore.latitude || !testMerchantStore.longitude) {
      throw new Error("latitude or longitude is null");
    }

    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listStores({
      filter: {
        bounds: {
          south: 35.6,
          north: 35.7,
          west: 139.7,
          east: 139.8,
        },
      },
      cache: false,
    });

    expect(result).toContainEqual({
      id: testMerchantStore.id,
      name: testMerchantStore.name,
      genre: testMerchantStore.genre,
      latitude: testMerchantStore.latitude,
      longitude: testMerchantStore.longitude,
    });
  });

  it("ジャンルフィルターで絞り込みができること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listStores({
      filter: {
        genres: [genre],
        bounds: {
          south: 35.6,
          north: 35.7,
          west: 139.7,
          east: 139.8,
        },
      },
      cache: false,
    });

    // 取得した結果のgenre全てがgenreと一致することを確認
    expect(result.every((store) => store.genre === genre)).toBe(true);
  });

  it("位置フィルターの範囲外の店舗は除外されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listStores({
      filter: {
        bounds: {
          south: 34.6,
          north: 34.7,
          west: 138.7,
          east: 138.8,
        },
      },
      cache: false,
    });

    // resultのなかにtestMerchantStoreが含まれていないことを確認
    expect(result).not.toContain(testMerchantStore);
  });

  it("位置フィルターが指定されていない場合は空配列を返すこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listStores({
      cache: false,
    });

    expect(result).toHaveLength(0);
    expect(result).toMatchObject([]);
  });
});

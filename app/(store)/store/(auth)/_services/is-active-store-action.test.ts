import { ActiveStatusEnum } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { isActiveStoreAction } from "./is-active-store-action";

describe("isActiveStoreAction", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗がアクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用のユーザーの作成
    mockGetCurrentUser(
      await generateTestUserWithMerchantStore({
        merchantStoreId: testActiveMerchantStore.id,
      }),
    );

    const result = await isActiveStoreAction(testActiveMerchantStore.id);
    expect(result.ok).toBe(true);
    expect(result.data).toBe(true);
  });

  it("店舗が非アクティブな場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非アクティブな店舗の作成
    const testInactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のユーザーの作成
    mockGetCurrentUser(
      await generateTestUserWithMerchantStore({
        merchantStoreId: testInactiveMerchantStore.id,
      }),
    );

    const result = await isActiveStoreAction(testInactiveMerchantStore.id);
    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });

  it("加盟店が非アクティブな場合 false を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用のユーザーの作成
    mockGetCurrentUser(
      await generateTestUserWithMerchantStore({
        merchantStoreId: testActiveMerchantStore.id,
      }),
    );

    const result = await isActiveStoreAction(testActiveMerchantStore.id);
    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });

  it("店舗が存在しない場合 false を返すこと", async () => {
    mockGetCurrentUser(null);

    const result = await isActiveStoreAction("not-exist-store-id");
    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });

  it("checkPublished オプションが true のとき、公開状況をチェックすること", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非公開な店舗の作成
    const testUnpublishedMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: false,
    });

    // テスト用のユーザーの作成
    mockGetCurrentUser(
      await generateTestUserWithMerchantStore({
        merchantStoreId: testUnpublishedMerchantStore.id,
      }),
    );

    const result = await isActiveStoreAction(testUnpublishedMerchantStore.id, {
      checkPublished: true,
    });
    expect(result.ok).toBe(true);
    expect(result.data).toBe(false);
  });
});

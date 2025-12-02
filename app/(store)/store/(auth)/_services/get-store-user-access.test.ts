import { ActiveStatusEnum } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getStoreUserAccess } from "./get-store-user-access";

describe("getStoreUserAccess", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  // 1. 加盟店管理者のテスト

  it("加盟店管理者で店舗が取得できること", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の有効な加盟店に紐づく加盟店管理者の作成
    const testUserWithMerchantMember = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    mockGetCurrentUser(testUserWithMerchantMember);

    const result = await getStoreUserAccess(testMerchantStore.id);

    expect(result).not.toBeNull();
    if (!result) throw new Error();

    // テスト用の加盟店管理者の情報が取得できていること
    expect(result).toMatchObject({
      id: testUserWithMerchantMember.id,
      email: testUserWithMerchantMember.email!,
      store: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
        status: testMerchantStore.status,
        published: testMerchantStore.published,
        merchantId: testMerchant.id,
        terminalId: testMerchantStore.terminalId,
      },
    });
  });

  it("加盟店担当者が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の無効な加盟店担当者の作成
    const testUserWithInactiveMerchantMember =
      await generateTestUserWithMerchant({
        merchantId: testMerchant.id,
        merchantMember: { status: ActiveStatusEnum.INACTIVE },
      });

    mockGetCurrentUser(testUserWithInactiveMerchantMember);

    const result = await getStoreUserAccess(testMerchantStore.id);
    expect(result).toBeNull();
  });

  // 2. 加盟店のテスト

  it("加盟店が無効な場合は取得できないこと", async () => {
    // テスト用の無効な加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用の無効な加盟店に紐づく店舗の作成
    const testMerchantStoreWithInactiveMerchant =
      await generateTestMerchantStore({ merchantId: testInactiveMerchant.id });

    // テスト用の無効な加盟店に紐づく店舗に紐付く店舗担当者の作成
    const testUserWithInactiveMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testMerchantStoreWithInactiveMerchant.id,
      });

    mockGetCurrentUser(testUserWithInactiveMerchantStore);

    const result = await getStoreUserAccess(
      testMerchantStoreWithInactiveMerchant.id,
    );
    expect(result).toBeNull();
  });

  it("加盟店と店舗が紐づいていない場合は取得できないこと", async () => {
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗に紐づく店舗担当者の作成
    const testUserWithMerchant = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: (await generateTestMerchant()).id,
    });

    mockGetCurrentUser(testUserWithMerchant);

    const result = await getStoreUserAccess(testMerchantStore.id);
    expect(result).toBeNull();
  });

  // 3. 店舗担当者のテスト

  it("店舗担当者で店舗が取得できること", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の有効な店舗に紐づく店舗担当者の作成
    const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
      merchantStoreId: testMerchantStore.id,
    });

    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await getStoreUserAccess(testMerchantStore.id);

    expect(result).not.toBeNull();
    if (!result) throw new Error();

    // テスト用の店舗担当者の情報が取得できていること
    expect(result).toMatchObject({
      id: testUserWithMerchantStore.id,
      email: testUserWithMerchantStore.email!,
      store: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
        status: testMerchantStore.status,
        published: testMerchantStore.published,
        merchantId: testMerchant.id,
        terminalId: testMerchantStore.terminalId,
      },
    });
  });

  it("店舗担当者が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の無効な店舗担当者の作成
    const testUserWithInactiveMerchantStoreMember =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testMerchantStore.id,
        merchantStoreMember: { status: ActiveStatusEnum.INACTIVE },
      });

    mockGetCurrentUser(testUserWithInactiveMerchantStoreMember);

    const result = await getStoreUserAccess(testMerchantStore.id);
    expect(result).toBeNull();
  });

  it("指定した店舗とは異なる店舗担当者で値が取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の店舗と紐づいていない店舗ユーザーの作成
    const noRelationMerchant = await generateTestMerchant();
    const noRelationMerchantStore = await generateTestMerchantStore({
      merchantId: noRelationMerchant.id,
    });
    const noRelationUserWithMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: noRelationMerchantStore.id,
      });

    mockGetCurrentUser(noRelationUserWithMerchantStore);

    const result = await getStoreUserAccess(testMerchantStore.id);
    expect(result).toBeNull();
  });

  // 4. 店舗のテスト

  it("店舗が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の無効な店舗の作成
    const testInactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用の無効な店舗に紐づく店舗担当者の作成
    const testUserWithInactiveMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testInactiveMerchantStore.id,
      });

    mockGetCurrentUser(testUserWithInactiveMerchantStore);

    const result = await getStoreUserAccess(testInactiveMerchantStore.id);
    expect(result).toBeNull();
  });
});

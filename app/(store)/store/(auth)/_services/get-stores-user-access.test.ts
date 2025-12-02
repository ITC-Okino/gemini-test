import { ActiveStatusEnum } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import {
  generateTestUserWithMerchantStore,
  generateTestUserWithMerchantStores,
} from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type StoresUserAccess,
  getStoresUserAccess,
} from "./get-stores-user-access";

describe("getStoresUserAccess", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  // 1. 加盟店管理者のテスト

  it("加盟店管理者で加盟店の全店舗が取得できること", async () => {
    // テスト用の加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な加盟店に紐づく加盟店管理者の作成
    const testUserWithMerchantMember = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    // テスト用の有効な店舗の作成
    const testMerchantStore1 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });
    const testMerchantStore2 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の別の加盟店の店舗の作成
    await generateTestMerchantStore({
      merchantId: (await generateTestMerchant()).id,
    });

    mockGetCurrentUser(testUserWithMerchantMember);

    const result = await getStoresUserAccess();

    expect(result).not.toBeNull();
    if (!result) throw new Error();

    // テスト用の加盟店管理者の情報が取得できていること
    expect(result).toMatchObject({
      id: testUserWithMerchantMember.id,
      email: testUserWithMerchantMember.email!,
      stores: expect.arrayContaining([
        {
          id: testMerchantStore1.id,
          name: testMerchantStore1.name,
          status: testMerchantStore1.status,
          published: true,
          merchantId: testMerchant.id,
          terminalId: testMerchantStore1.terminalId,
        },
        {
          id: testMerchantStore2.id,
          name: testMerchantStore2.name,
          status: testMerchantStore2.status,
          published: true,
          merchantId: testMerchant.id,
          terminalId: testMerchantStore2.terminalId,
        },
      ]),
    } satisfies Partial<StoresUserAccess>);

    // 別加盟店の店舗は含まれていないこと
    expect(result.stores).toHaveLength(2);
  });

  it("加盟店管理者が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の無効な加盟店担当者の作成
    const testUserWithInactiveMerchantMember =
      await generateTestUserWithMerchant({
        merchantId: testMerchant.id,
        merchantMember: { status: ActiveStatusEnum.INACTIVE },
      });

    mockGetCurrentUser(testUserWithInactiveMerchantMember);

    const result = await getStoresUserAccess();
    expect(result).toBeNull();
  });

  // 2. 加盟店のテスト

  it("加盟店が無効な場合は取得できないこと", async () => {
    // テスト用の無効な加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用の無効な加盟店に紐づく加盟店管理者の作成
    const testUserWithMerchantMember = await generateTestUserWithMerchant({
      merchantId: testInactiveMerchant.id,
    });

    mockGetCurrentUser(testUserWithMerchantMember);

    const result = await getStoresUserAccess();
    expect(result).toBeNull();
  });

  // 3. 店舗のテスト

  it("店舗担当者で有効な店舗担当者の店舗のみ取得できること", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore1 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });
    const testMerchantStore2 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の有効な店舗担当者の作成
    const testUserWithMerchantStore = await generateTestUserWithMerchantStores(
      2,
      (index) => ({
        merchantStoreId:
          index === 0 ? testMerchantStore1.id : testMerchantStore2.id,
        merchantStoreMember:
          index === 0
            ? { status: ActiveStatusEnum.INACTIVE }
            : { status: ActiveStatusEnum.ACTIVE },
      }),
    );

    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await getStoresUserAccess();
    expect(result).not.toBeNull();
    if (!result) throw new Error();

    // テスト用の店舗担当者の情報が取得できていること
    expect(result).toMatchObject({
      id: testUserWithMerchantStore.id,
      email: testUserWithMerchantStore.email!,
      stores: expect.arrayContaining([
        {
          id: testMerchantStore2.id,
          name: testMerchantStore2.name,
          status: testMerchantStore2.status,
          published: true,
          merchantId: testMerchant.id,
          terminalId: testMerchantStore2.terminalId,
        },
      ]),
    });

    // 担当外の店舗は含まれていないこと
    expect(result.stores).toHaveLength(1);
  });

  it("店舗担当者で担当している店舗のみが取得できること", async () => {
    // テスト用の加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore1 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の別の加盟店の店舗の作成
    await generateTestMerchantStore({
      merchantId: (await generateTestMerchant()).id,
    });

    // テスト用の有効な店舗に紐づく店舗担当者の作成
    const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
      merchantStoreId: testMerchantStore1.id,
    });

    mockGetCurrentUser(testUserWithMerchantStore);

    const result = await getStoresUserAccess();

    expect(result).not.toBeNull();
    if (!result) throw new Error();

    // テスト用の店舗担当者の情報が取得できていること
    expect(result).toMatchObject({
      id: testUserWithMerchantStore.id,
      email: testUserWithMerchantStore.email!,
      stores: expect.arrayContaining([
        {
          id: testMerchantStore1.id,
          name: testMerchantStore1.name,
          status: testMerchantStore1.status,
          published: true,
          merchantId: testMerchant.id,
          terminalId: testMerchantStore1.terminalId,
        },
      ]),
    });

    // 担当外の店舗は含まれていないこと
    expect(result.stores).toHaveLength(1);
  });

  it("店舗担当者が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の無効な店舗担当者の作成
    const testUserWithInactiveMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testMerchantStore.id,
        merchantStoreMember: { status: ActiveStatusEnum.INACTIVE },
      });

    mockGetCurrentUser(testUserWithInactiveMerchantStore);

    const result = await getStoresUserAccess();
    expect(result).toBeNull();
  });

  it("全ての店舗担当者が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の有効な店舗の作成
    const testMerchantStore1 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });
    const testMerchantStore2 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // テスト用の無効な店舗担当者の作成
    const testUserWithInactiveMerchantStores =
      await generateTestUserWithMerchantStores(2, (index) => ({
        merchantStoreId:
          index === 0 ? testMerchantStore1.id : testMerchantStore2.id,
        merchantStoreMember: { status: ActiveStatusEnum.INACTIVE },
      }));

    mockGetCurrentUser(testUserWithInactiveMerchantStores);

    const result = await getStoresUserAccess();
    expect(result).toBeNull();
  });

  // 4. 店舗のテスト

  it("どれか１つでも有効な店舗がある場合は取得できること", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の無効な店舗の作成（複数店舗）
    const testInactiveMerchantStore1 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });
    const testInactiveMerchantStore2 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用の有効な店舗に紐づく店舗担当者の作成（複数店舗担当）
    const testUserWithMerchantStores = await generateTestUserWithMerchantStores(
      2,
      (index) => ({
        merchantStoreId:
          index === 0
            ? testInactiveMerchantStore1.id
            : testInactiveMerchantStore2.id,
      }),
    );

    mockGetCurrentUser(testUserWithMerchantStores);

    const result = await getStoresUserAccess();

    expect(result).not.toBeNull();
    if (!result) throw new Error();

    // テスト用の店舗担当者の情報が取得できていること
    expect(result).toMatchObject({
      id: testUserWithMerchantStores.id,
      email: testUserWithMerchantStores.email!,
      stores: expect.arrayContaining([
        {
          id: testInactiveMerchantStore2.id,
          name: testInactiveMerchantStore2.name,
          status: testInactiveMerchantStore2.status,
          published: true,
          merchantId: testMerchant.id,
          terminalId: testInactiveMerchantStore2.terminalId,
        },
      ]),
    });

    // 担当外の店舗は含まれていないこと
    expect(result.stores).toHaveLength(1);
  });

  it("全ての店舗が無効な場合は取得できないこと", async () => {
    // テスト用の有効な加盟店の作成
    const testMerchant = await generateTestMerchant();

    // テスト用の無効な店舗の作成（複数店舗）
    const testInactiveMerchantStore1 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });
    const testInactiveMerchantStore2 = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用の無効な店舗に紐づく店舗担当者の作成（複数店舗担当）
    const testUserWithInactiveMerchantStore =
      await generateTestUserWithMerchantStores(2, (index) => ({
        merchantStoreId:
          index === 0
            ? testInactiveMerchantStore1.id
            : testInactiveMerchantStore2.id,
      }));

    mockGetCurrentUser(testUserWithInactiveMerchantStore);

    const result = await getStoresUserAccess();
    expect(result).toBeNull();
  });
});

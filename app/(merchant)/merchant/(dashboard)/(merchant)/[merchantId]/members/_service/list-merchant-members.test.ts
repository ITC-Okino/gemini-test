import type { PageSizeEnum } from "@/core/types/data-table";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUsersWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMerchantMembers } from "./list-merchant-members";

describe("listMerchantMembers", async () => {
  // テスト用の加盟店メンバーの数
  const testMerchantMemberCount = 3;

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店メンバー（複数）を作成
  const testUsersWithMerchantMember = await generateTestUsersWithMerchant(
    testMerchantMemberCount,
    (index: number) => ({
      merchantId: testMerchant.id,
      merchantMember: {
        name: `テスト加盟店メンバー${index + 1}`,
      },
    }),
  );

  // テスト用の加盟店メンバー
  const testUserWithMerchantMember = testUsersWithMerchantMember[0];

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店メンバー一覧を正常に取得できること", async () => {
    // 自治体担当者のユーザーでログイン
    mockCheckCurrentUser(testUserWithMerchantMember);

    const pageSize = testMerchantMemberCount as PageSizeEnum;

    const result = await listMerchantMembers({
      merchantId: testMerchant.id,
      pageSize,
    });

    expect(result.data).toHaveLength(pageSize);
    expect(result.count).toBeGreaterThanOrEqual(pageSize);
    for (const merchantMember of result.data) {
      expect(merchantMember).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        nameKana: expect.any(String),
        status: expect.any(String),
        user: {
          email: expect.any(String),
        },
      });
    }
  });

  it("検索フィルターが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantMember);

    const searchName = "テスト加盟店メンバー1";

    const result = await listMerchantMembers({
      merchantId: testMerchant.id,
      filter: { search: searchName },
    });

    expect(
      result.data.every((member) => member.name.includes(searchName)),
    ).toBe(true);
  });

  it("ページネーションが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantMember);

    const result = await listMerchantMembers({
      merchantId: testMerchant.id,
      pageSize: testMerchantMemberCount as PageSizeEnum,
    });

    expect(result.data).toHaveLength(testMerchantMemberCount);
    expect(result.count).toBeGreaterThanOrEqual(testMerchantMemberCount);
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantMember);

    await expect(
      listMerchantMembers({
        merchantId: testAnotherMerchant.id,
      }),
    ).rejects.toThrow();
  });

  // 下位権限チェック用のテスト店舗・店舗管理者
  const testLowerMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  const testLowerUserWithMerchantStore =
    await generateTestUserWithMerchantStore({
      merchantStoreId: testLowerMerchantStore.id,
    });
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    await expect(
      listMerchantMembers({
        merchantId: testMerchant.id,
      }),
    ).rejects.toThrow();
  });
});

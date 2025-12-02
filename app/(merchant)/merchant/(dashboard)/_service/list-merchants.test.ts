import { afterAll, describe, expect, it, vi } from "vitest";

import type { PageSizeEnum } from "@/core/types/data-table";
import { generateTestMerchants } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { listMerchants } from "./list-merchants";

describe("listMerchant", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testMerchantCount = 3;

  // テスト用の加盟店を作成
  const testMerchants = await generateTestMerchants({
    count: testMerchantCount,
    name: (index) => `テスト加盟店${index + 1}`,
    status: (index) => (index % 2 === 0 ? "ACTIVE" : "INACTIVE"),
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    const pageSize = testMerchantCount as PageSizeEnum;
    const result = await listMerchants({
      pageSize,
    });

    expect(result.data).toHaveLength(pageSize);
    expect(result.count).toBeGreaterThanOrEqual(pageSize);

    for (const merchant of result.data) {
      expect(merchant).toMatchObject({
        id: expect.any(String),
        customId: expect.any(String),
        name: expect.any(String),
        tel: expect.any(String),
        zip: expect.any(String),
        prefecture: expect.any(String),
        city: expect.any(String),
        address1: expect.any(String),
      });
    }
  });

  it("検索フィルターが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listMerchants({
      filter: { search: "テスト加盟店1" },
    });

    expect(result.data.length).toBeGreaterThanOrEqual(1);
    expect(result.count).toBeGreaterThanOrEqual(1);
  });

  // 下位権限チェック用の加盟店管理者
  const testLowerUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchants[0].id,
  });
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchantAdmin);

    await expect(listMerchants()).rejects.toThrow();
  });
});

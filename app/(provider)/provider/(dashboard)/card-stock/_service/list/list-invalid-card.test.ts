import { afterAll, describe, expect, it, vi } from "vitest";

import { getId } from "@/core/lib/utils/id";
import type { PageSizeEnum } from "@/core/types/data-table";
import { db, providerCardStocks } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { listInvalidCards } from "./list-invalid-card";

describe("listInvalidCards", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の無効カードデータを作成
  const providerCardNo1 = getId();
  await db.insert(providerCardStocks).values([
    {
      cardNo: providerCardNo1,
      invalid: true,
      pinCode: "123456",
    },
    {
      cardNo: getId(),
      invalid: true,
      pinCode: "123456",
    },
  ]);

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("無効カードの一覧を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listInvalidCards();

    expect(result.data.length).toBeGreaterThanOrEqual(2);
    expect(result.count).toBeGreaterThanOrEqual(2);
    for (const card of result.data) {
      expect(card.invalid).toBe(true);
    }
  });

  it("ページネーションが正しく機能すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listInvalidCards({
      page: 0,
      pageSize: 1 as PageSizeEnum,
    });

    expect(result.data.length).toBe(1);
    expect(result.count).toBeGreaterThanOrEqual(2);
  });

  it("検索フィルターが正しく機能すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listInvalidCards({
      filter: { search: providerCardNo1 },
    });

    expect(result.data.length).toBe(1);
    expect(result.data[0].cardNo).toBe(providerCardNo1);
  });

  it("自治体管理者以外のユーザーがアクセスするとエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    await expect(listInvalidCards()).rejects.toThrow();
  });
});

import { afterAll, describe, expect, it, vi } from "vitest";

import { db, providerCardStockUploads } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { listBulkUploadResult } from "./list-bulk-upload-result";

describe("listBulkUploadResult", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用の一括アップロードデータを作成
  await db.insert(providerCardStockUploads).values([
    {
      operationId: "OP001",
      uploadedById: testUserWithProviderAdmin.id,
      status: "PROCESSING" as const,
      operation: "ADD" as const,
      recordCount: 100,
      processed: 100,
      startCardNo: "CARD001",
      endCardNo: "CARD100",
      createdAt: new Date(),
      uploadedAt: new Date(),
    },
    {
      operationId: "OP002",
      uploadedById: testUserWithProviderAdmin.id,
      status: "SUCCESS" as const,
      operation: "ADD" as const,
      recordCount: 200,
      processed: 50,
      startCardNo: "CARD101",
      endCardNo: "CARD300",
      createdAt: new Date(),
      uploadedAt: new Date(),
    },
  ]);

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("一括アップロード結果を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listBulkUploadResult();

    expect(result.data.length).toBeGreaterThanOrEqual(2);
    for (const item of result.data) {
      expect(item).toMatchObject({
        operationId: expect.any(String),
        status: expect.any(String),
      });
    }
  });

  it("結果が正しく集計されていること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await listBulkUploadResult();

    expect(result.data.length).toBeGreaterThanOrEqual(2);
    for (const item of result.data) {
      expect(item).toMatchObject({
        recordCount: expect.any(Number),
        processed: expect.any(Number),
      });
    }
  });

  it("アクセス権のないユーザーからのリクエストでエラーになること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    await expect(listBulkUploadResult()).rejects.toThrow();
  });
});

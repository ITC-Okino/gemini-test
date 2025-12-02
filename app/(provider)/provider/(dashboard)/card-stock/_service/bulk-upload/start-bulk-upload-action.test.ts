import { db, providerCardStockUploads } from "@/db";
import { CardStockUploadOperationEnum } from "@/db/schema/provider.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type ChunkProcessStatus,
  startBulkUploadAction,
} from "./start-bulk-upload-action";

describe("start-bulk-upload-action.test", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const chunkInfo: ChunkProcessStatus = [
    {
      index: 0,
      startCardNo: "8000000000000000",
      endCardNo: "8000000000000009",
      recordCount: 10,
      processed: 0,
      status: "pending",
    },
    {
      index: 1,
      startCardNo: "8000000000000010",
      endCardNo: "8000000000000019",
      recordCount: 10,
      processed: 0,
      status: "pending",
    },
  ];

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("バルクアップロードを正常にトリガーできること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await startBulkUploadAction({
      operation: CardStockUploadOperationEnum.ADD,
      chunkInfo,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data).toEqual({
      operationId: expect.any(String),
    });

    const updated = await db
      .select({
        operation: providerCardStockUploads.operation,
        startCardNo: providerCardStockUploads.startCardNo,
        endCardNo: providerCardStockUploads.endCardNo,
        recordCount: providerCardStockUploads.recordCount,
        status: providerCardStockUploads.status,
      })
      .from(providerCardStockUploads)
      .where(eq(providerCardStockUploads.operationId, result.data.operationId))
      .orderBy(providerCardStockUploads.startCardNo);

    expect(updated).toEqual([
      {
        operation: "ADD",
        startCardNo: "8000000000000000",
        endCardNo: "8000000000000009",
        recordCount: 10,
        status: "PENDING",
      },
      {
        operation: "ADD",
        startCardNo: "8000000000000010",
        endCardNo: "8000000000000019",
        recordCount: 10,
        status: "PENDING",
      },
    ]);
  });

  it("自治体管理者以上の権限を持たないユーザーでアクセスした場合、エラーが発生する", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    await expect(
      startBulkUploadAction({
        operation: CardStockUploadOperationEnum.ADD,
        chunkInfo,
      }),
    ).resolves.toEqual({
      ok: false,
      cause: {
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
        title: "想定外のエラーが発生しました",
      },
    });
  });
});

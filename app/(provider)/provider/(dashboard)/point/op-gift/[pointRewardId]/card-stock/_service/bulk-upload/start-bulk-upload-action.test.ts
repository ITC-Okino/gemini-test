import { db, pointRewardOPGiftCardStockUploads } from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import { OPGiftCardStockUploadOperationEnum } from "@/db/schema/point.enum";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { startBulkUploadAction } from "./start-bulk-upload-action";

describe("startBulkUploadAction", async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });
  const testPointReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にバルクアップロードが開始される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await startBulkUploadAction({
      pointRewardId: testPointReward.id,
      operation: OPGiftCardStockUploadOperationEnum.ADD,
      chunkInfo: [
        {
          index: 0,
          startCardNo: "START0001",
          endCardNo: "START0100",
          recordCount: 100,
          processed: 0,
          status: "pending",
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(result.data.operationId).toBeDefined();

    // DBに保存されたことを確認
    const records = await db
      .select()
      .from(pointRewardOPGiftCardStockUploads)
      .where(
        eq(
          pointRewardOPGiftCardStockUploads.operationId,
          result.data.operationId,
        ),
      );

    expect(records.length).toBe(1);
    expect(records[0].status).toBe(ProcessStatusEnum.PENDING);
    expect(records[0].operation).toBe(OPGiftCardStockUploadOperationEnum.ADD);
    expect(records[0].recordCount).toBe(100);
    expect(records[0].startCardNo).toBe("START0001");
    expect(records[0].endCardNo).toBe("START0100");
  });

  it("複数チャンクが正常に登録される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await startBulkUploadAction({
      pointRewardId: testPointReward.id,
      operation: OPGiftCardStockUploadOperationEnum.ADD,
      chunkInfo: [
        {
          index: 0,
          startCardNo: "CHUNK0001",
          endCardNo: "CHUNK0050",
          recordCount: 50,
          processed: 0,
          status: "pending",
        },
        {
          index: 1,
          startCardNo: "CHUNK0051",
          endCardNo: "CHUNK0100",
          recordCount: 50,
          processed: 0,
          status: "pending",
        },
        {
          index: 2,
          startCardNo: "CHUNK0101",
          endCardNo: "CHUNK0150",
          recordCount: 50,
          processed: 0,
          status: "pending",
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // DBに保存されたことを確認
    const records = await db
      .select()
      .from(pointRewardOPGiftCardStockUploads)
      .where(
        eq(
          pointRewardOPGiftCardStockUploads.operationId,
          result.data.operationId,
        ),
      );

    expect(records.length).toBe(3);
    expect(records.every((r) => r.status === ProcessStatusEnum.PENDING)).toBe(
      true,
    );
  });

  it("DELETE操作が正常に登録される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await startBulkUploadAction({
      pointRewardId: testPointReward.id,
      operation: OPGiftCardStockUploadOperationEnum.DELETE,
      chunkInfo: [
        {
          index: 0,
          startCardNo: "DEL0001",
          endCardNo: "DEL0050",
          recordCount: 50,
          processed: 0,
          status: "pending",
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // DBに保存されたことを確認
    const records = await db
      .select()
      .from(pointRewardOPGiftCardStockUploads)
      .where(
        eq(
          pointRewardOPGiftCardStockUploads.operationId,
          result.data.operationId,
        ),
      );

    expect(records.length).toBe(1);
    expect(records[0].operation).toBe(
      OPGiftCardStockUploadOperationEnum.DELETE,
    );
  });
});

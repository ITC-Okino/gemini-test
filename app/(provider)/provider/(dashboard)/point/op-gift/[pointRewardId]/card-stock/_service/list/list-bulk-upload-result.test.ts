import { getId } from "@/core/lib/utils/id";
import { db, pointRewardOPGiftCardStockUploads } from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import { OPGiftCardStockUploadOperationEnum } from "@/db/schema/point.enum";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listBulkUploadResult } from "./list-bulk-upload-result";

describe("listBulkUploadResult", async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });
  const testPointReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にアップロード結果一覧が取得できる", async () => {
    mockCheckCurrentUser(testUser);

    // テストデータを作成
    const operationId = getId();
    await db.insert(pointRewardOPGiftCardStockUploads).values([
      {
        operationId,
        pointRewardId: testPointReward.id,
        operation: OPGiftCardStockUploadOperationEnum.ADD,
        status: ProcessStatusEnum.SUCCESS,
        uploadedById: testUser.id,
        recordCount: 100,
        processed: 100,
        startCardNo: "TEST0001",
        endCardNo: "TEST0100",
      },
    ]);

    const result = await listBulkUploadResult({
      pointRewardId: testPointReward.id,
    });

    expect(result.data).toBeDefined();
    expect(result.data.length).toBeGreaterThanOrEqual(1);

    const found = result.data.find((item) => item.operationId === operationId);
    expect(found).toBeDefined();
    expect(found?.operation).toBe(OPGiftCardStockUploadOperationEnum.ADD);
    expect(found?.status).toBe(ProcessStatusEnum.SUCCESS);
    expect(found?.recordCount).toBe(100);
    expect(found?.processed).toBe(100);
  });

  it("複数のチャンクが集計される", async () => {
    mockCheckCurrentUser(testUser);

    // 同じoperationIdで複数レコードを作成
    const operationId = getId();
    await db.insert(pointRewardOPGiftCardStockUploads).values([
      {
        operationId,
        pointRewardId: testPointReward.id,
        operation: OPGiftCardStockUploadOperationEnum.ADD,
        status: ProcessStatusEnum.SUCCESS,
        uploadedById: testUser.id,
        recordCount: 50,
        processed: 50,
        startCardNo: "BULK0001",
        endCardNo: "BULK0050",
      },
      {
        operationId,
        pointRewardId: testPointReward.id,
        operation: OPGiftCardStockUploadOperationEnum.ADD,
        status: ProcessStatusEnum.SUCCESS,
        uploadedById: testUser.id,
        recordCount: 50,
        processed: 50,
        startCardNo: "BULK0051",
        endCardNo: "BULK0100",
      },
    ]);

    const result = await listBulkUploadResult({
      pointRewardId: testPointReward.id,
    });

    // 同じoperationIdとstatusの組み合わせで集計される
    const found = result.data.find((item) => item.operationId === operationId);
    expect(found).toBeDefined();
    expect(found?.recordCount).toBe(100);
    expect(found?.processed).toBe(100);
    expect(found?.startCardNo).toBe("BULK0001");
    expect(found?.endCardNo).toBe("BULK0100");
  });

  it("DELETE操作も取得できる", async () => {
    mockCheckCurrentUser(testUser);

    const operationId = getId();
    await db.insert(pointRewardOPGiftCardStockUploads).values([
      {
        operationId,
        pointRewardId: testPointReward.id,
        operation: OPGiftCardStockUploadOperationEnum.DELETE,
        status: ProcessStatusEnum.SUCCESS,
        uploadedById: testUser.id,
        recordCount: 30,
        processed: 30,
        startCardNo: "DEL0001",
        endCardNo: "DEL0030",
      },
    ]);

    const result = await listBulkUploadResult({
      pointRewardId: testPointReward.id,
    });

    const found = result.data.find((item) => item.operationId === operationId);
    expect(found).toBeDefined();
    expect(found?.operation).toBe(OPGiftCardStockUploadOperationEnum.DELETE);
  });
});

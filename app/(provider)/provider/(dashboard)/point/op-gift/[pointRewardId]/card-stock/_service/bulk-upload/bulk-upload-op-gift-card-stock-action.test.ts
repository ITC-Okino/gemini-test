import { getId } from "@/core/lib/utils/id";
import {
  db,
  pointRewardOPGiftCardStockUploads,
  pointRewardOPGiftCardStocks,
} from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import { OPGiftCardStockUploadOperationEnum } from "@/db/schema/point.enum";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { and, eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { bulkUploadOPGiftCardStockAction } from "./bulk-upload-op-gift-card-stock-action";

describe("bulkUploadOPGiftCardStockAction", async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にOPギフトコードが一括追加される", async () => {
    mockCheckCurrentUser(testUser);

    const operationId = getId();
    const startCardNo = "ADDTST01";
    const endCardNo = "ADDTST03";

    // 事前にアップロードレコードを作成
    await db.insert(pointRewardOPGiftCardStockUploads).values({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.ADD,
      status: ProcessStatusEnum.PENDING,
      uploadedById: testUser.id,
      recordCount: 3,
      startCardNo,
      endCardNo,
    });

    const result = await bulkUploadOPGiftCardStockAction({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.ADD,
      data: [
        { giftCode: "ADDTST01" },
        { giftCode: "ADDTST02" },
        { giftCode: "ADDTST03" },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(result.data.processed).toBe(3);

    // DBに在庫が追加されたことを確認
    const stocks = await db
      .select()
      .from(pointRewardOPGiftCardStocks)
      .where(eq(pointRewardOPGiftCardStocks.pointRewardId, testReward.id));

    const addedStocks = stocks.filter((s) => s.giftCode.startsWith("ADDTST"));
    expect(addedStocks.length).toBe(3);

    // アップロードレコードのステータスが更新されたことを確認
    const uploadRecord = await db
      .select()
      .from(pointRewardOPGiftCardStockUploads)
      .where(eq(pointRewardOPGiftCardStockUploads.operationId, operationId))
      .get();

    expect(uploadRecord?.status).toBe(ProcessStatusEnum.SUCCESS);
    expect(uploadRecord?.processed).toBe(3);
  });

  it("正常にOPギフトコードが一括削除される", async () => {
    mockCheckCurrentUser(testUser);

    // 事前に在庫を作成
    await db.insert(pointRewardOPGiftCardStocks).values([
      {
        giftCode: "DELTST01",
        pointRewardId: testReward.id,
        activated: false,
        deleted: false,
      },
      {
        giftCode: "DELTST02",
        pointRewardId: testReward.id,
        activated: false,
        deleted: false,
      },
    ]);

    const operationId = getId();
    const startCardNo = "DELTST01";
    const endCardNo = "DELTST02";

    // アップロードレコードを作成
    await db.insert(pointRewardOPGiftCardStockUploads).values({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.DELETE,
      status: ProcessStatusEnum.PENDING,
      uploadedById: testUser.id,
      recordCount: 2,
      startCardNo,
      endCardNo,
    });

    const result = await bulkUploadOPGiftCardStockAction({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.DELETE,
      data: [{ giftCode: "DELTST01" }, { giftCode: "DELTST02" }],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(result.data.processed).toBe(2);
  });

  it("すでに完了している場合は処理をスキップする", async () => {
    mockCheckCurrentUser(testUser);

    const operationId = getId();
    const startCardNo = "SKIPCD01";

    // すでに完了しているレコードを作成
    await db.insert(pointRewardOPGiftCardStockUploads).values({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.ADD,
      status: ProcessStatusEnum.SUCCESS,
      uploadedById: testUser.id,
      recordCount: 1,
      processed: 1,
      startCardNo,
      endCardNo: startCardNo,
    });

    const result = await bulkUploadOPGiftCardStockAction({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.ADD,
      data: [{ giftCode: "SKIPCD01" }],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // 処理されていない（スキップされた）
    expect(result.data.processed).toBe(0);
  });

  it("使用済みの在庫は削除されない", async () => {
    mockCheckCurrentUser(testUser);

    // 使用済みの在庫を作成
    await db.insert(pointRewardOPGiftCardStocks).values({
      giftCode: "ACTIV001",
      pointRewardId: testReward.id,
      activated: true,
      deleted: false,
    });

    const operationId = getId();
    const startCardNo = "ACTIV001";

    await db.insert(pointRewardOPGiftCardStockUploads).values({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.DELETE,
      status: ProcessStatusEnum.PENDING,
      uploadedById: testUser.id,
      recordCount: 1,
      startCardNo,
      endCardNo: startCardNo,
    });

    const result = await bulkUploadOPGiftCardStockAction({
      operationId,
      pointRewardId: testReward.id,
      operation: OPGiftCardStockUploadOperationEnum.DELETE,
      data: [{ giftCode: "ACTIV001" }],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // 使用済みなので削除されない
    expect(result.data.processed).toBe(0);

    // 在庫がまだ存在することを確認
    const stock = await db
      .select()
      .from(pointRewardOPGiftCardStocks)
      .where(
        and(
          eq(pointRewardOPGiftCardStocks.giftCode, "ACTIV001"),
          eq(pointRewardOPGiftCardStocks.pointRewardId, testReward.id),
        ),
      )
      .get();

    expect(stock).toBeDefined();
  });
});

import { getId } from "@/core/lib/utils/id";
import { db, providerCardStockUploads, providerCardStocks } from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import { CardStockUploadOperationEnum } from "@/db/schema/provider.enum";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { and, eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { bulkUploadProviderCardStockAction } from "./bulk-upload-provider-card-stock-action";
import type { ProviderCardStockBulkUploadModelType } from "./models";

describe.skip("bulkUploadProviderCardStockAction", async () => {
  const testUser = await generateTestUser();

  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // ランダム CUID2 を作成
  const operationId = getId();
  const cardStockData: ProviderCardStockBulkUploadModelType = [
    { cardNo: "8000000000000000", pinCode: "1234" },
    { cardNo: "8000000000000001", pinCode: "5678" },
  ];

  await db.insert(providerCardStockUploads).values({
    operationId,
    status: ProcessStatusEnum.PENDING,
    operation: CardStockUploadOperationEnum.ADD,
    startCardNo: cardStockData[0].cardNo,
    endCardNo: cardStockData[1].cardNo,
    recordCount: cardStockData.length,
    uploadedById: testUserWithProviderAdmin.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("カード番号を一括でアップロードできること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await bulkUploadProviderCardStockAction({
      operation: CardStockUploadOperationEnum.ADD,
      operationId,
      data: cardStockData,
    });

    expect(result).toEqual({
      ok: true,
      data: {
        processed: 2,
      },
    });

    const [updatedUpload] = await db
      .select()
      .from(providerCardStockUploads)
      .where(
        and(
          eq(providerCardStockUploads.operationId, operationId),
          eq(providerCardStockUploads.startCardNo, cardStockData[0].cardNo),
        ),
      );

    expect(updatedUpload).toMatchObject({
      status: ProcessStatusEnum.SUCCESS,
      processed: 2,
    });

    const insertedCards = await db
      .select()
      .from(providerCardStocks)
      .where(
        inArray(
          providerCardStocks.cardNo,
          cardStockData.map((card) => card.cardNo),
        ),
      );

    expect(insertedCards).toHaveLength(2);
    expect(insertedCards[0]).toMatchObject({
      cardNo: cardStockData[0].cardNo,
      pinCode: cardStockData[0].pinCode,
    });
    expect(insertedCards[1]).toMatchObject({
      cardNo: cardStockData[1].cardNo,
      pinCode: cardStockData[1].pinCode,
    });
  });

  it("自治体管理者以上の権限を持たないユーザーでアクセスした場合、エラーが発生する", async () => {
    await mockCheckCurrentUser(testUser);

    expect(
      await bulkUploadProviderCardStockAction({
        operation: CardStockUploadOperationEnum.ADD,
        operationId,
        data: cardStockData,
      }),
    ).toEqual({
      ok: false,
      cause: {
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
        title: "想定外のエラーが発生しました",
      },
    });
  });
});

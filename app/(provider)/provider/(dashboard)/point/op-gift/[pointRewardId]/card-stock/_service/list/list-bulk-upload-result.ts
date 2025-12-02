import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointRewardOPGiftCardStockUploads } from "@/db";
import { desc, eq, max, min, sum } from "drizzle-orm";

/**
 * OPギフトコード一括アップロード結果を取得する。
 */
export async function listBulkUploadResult(props: { pointRewardId: string }) {
  // ユーザーを取得
  const user = await checkCurrentUser();

  // アクセス権限をチェック
  await checkUserAccess("provider", {
    user,
    role: "ADMIN",
  });

  // ステータスごとに集計
  const summaryData = await db
    .select({
      operationId: pointRewardOPGiftCardStockUploads.operationId,
      operation: pointRewardOPGiftCardStockUploads.operation,
      status: pointRewardOPGiftCardStockUploads.status,
      recordCount: sum(pointRewardOPGiftCardStockUploads.recordCount).mapWith(
        Number,
      ),
      processed: sum(pointRewardOPGiftCardStockUploads.processed).mapWith(
        Number,
      ),
      startCardNo: min(pointRewardOPGiftCardStockUploads.startCardNo),
      endCardNo: max(pointRewardOPGiftCardStockUploads.endCardNo),
      createdAt: min(pointRewardOPGiftCardStockUploads.createdAt),
      uploadedAt: max(pointRewardOPGiftCardStockUploads.uploadedAt),
    })
    .from(pointRewardOPGiftCardStockUploads)
    .where(
      eq(pointRewardOPGiftCardStockUploads.pointRewardId, props.pointRewardId),
    )
    .groupBy(
      pointRewardOPGiftCardStockUploads.operationId,
      pointRewardOPGiftCardStockUploads.status,
      pointRewardOPGiftCardStockUploads.operation,
    )
    .orderBy(desc(pointRewardOPGiftCardStockUploads.operationId));

  // 集計結果を整形して返す
  return {
    data: summaryData.map((item) => ({
      operationId: item.operationId,
      operation: item.operation,
      status: item.status,
      recordCount: Number(item.recordCount),
      processed: Number(item.processed),
      startCardNo: item.startCardNo,
      endCardNo: item.endCardNo,
      createdAt: item.createdAt,
      uploadedAt: item.uploadedAt,
    })),
  };
}

export type listBulkUploadResultType = Awaited<
  ReturnType<typeof listBulkUploadResult>
>["data"];

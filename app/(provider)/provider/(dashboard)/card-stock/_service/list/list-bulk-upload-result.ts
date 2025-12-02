import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerCardStockUploads } from "@/db";
import { desc, max, min, sum } from "drizzle-orm";

/**
 * 一括アップロード結果を取得する。
 */
export async function listBulkUploadResult() {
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
      operationId: providerCardStockUploads.operationId,
      operation: providerCardStockUploads.operation,
      status: providerCardStockUploads.status,
      recordCount: sum(providerCardStockUploads.recordCount).mapWith(Number),
      processed: sum(providerCardStockUploads.processed).mapWith(Number),
      startCardNo: min(providerCardStockUploads.startCardNo),
      endCardNo: max(providerCardStockUploads.endCardNo),
      createdAt: min(providerCardStockUploads.createdAt),
      uploadedAt: max(providerCardStockUploads.uploadedAt),
    })
    .from(providerCardStockUploads)
    .groupBy(
      providerCardStockUploads.operationId,
      providerCardStockUploads.status,
      providerCardStockUploads.operation,
    )
    .orderBy(desc(providerCardStockUploads.operationId));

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

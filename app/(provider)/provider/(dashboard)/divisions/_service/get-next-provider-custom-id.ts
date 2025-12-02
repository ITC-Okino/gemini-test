import { logger } from "@/core/lib/logger";
import { db, providerDivisions } from "@/db";
import { count } from "drizzle-orm";

/**
 * 次の自治体部門カスタムIDを取得する
 * 番号体系は "cus_" + 10桁頭0埋めの連番
 * 例） cus_0000000001
 * @returns 次の自治体部門カスタムID
 */
export async function getNextProviderDivisionCustomId(): Promise<
  string | null
> {
  try {
    // 自治体部門の全体数を取得
    const [result] = await db
      .select({
        totalCount: count(),
      })
      .from(providerDivisions);

    // 次の番号を生成（全体数 + 1）
    const nextNumber = result.totalCount + 1;

    // 10桁の0埋め
    const paddedNumber = nextNumber.toString().padStart(10, "0");
    const nextCustomId = `div_${paddedNumber}`;

    return nextCustomId;
  } catch (error) {
    logger.error(
      "次の自治体部門カスタムIDの取得に失敗しました",
      {},
      error as Error,
    );
    return null;
  }
}

import { logger } from "@/core/lib/logger";
import { db, merchants } from "@/db";
import { count } from "drizzle-orm";

/**
 * 次の加盟店カスタムIDを取得する
 * 番号体系は "cus_" + 10桁頭0埋めの連番
 * 例） cus_0000000001
 * @returns 次の加盟店カスタムID
 */
export async function getNextMerchantCustomId(): Promise<string | null> {
  try {
    // 加盟店の全体数を取得
    const [result] = await db
      .select({
        totalCount: count(),
      })
      .from(merchants);

    // 次の番号を生成（全体数 + 1）
    const nextNumber = result.totalCount + 1;

    // 10桁の0埋め
    const paddedNumber = nextNumber.toString().padStart(10, "0");
    const nextCustomId = `cus_${paddedNumber}`;

    return nextCustomId;
  } catch (error) {
    logger.error(
      "次の加盟店カスタムIDの取得に失敗しました",
      {},
      error as Error,
    );
    return null;
  }
}

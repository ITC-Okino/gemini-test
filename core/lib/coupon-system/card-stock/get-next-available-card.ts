import { db, providerCardStocks } from "@/db";
import { type TablesRelationalConfig, and, asc, eq } from "drizzle-orm";
import type { SQLiteTransaction } from "drizzle-orm/sqlite-core";

type TransactionType = SQLiteTransaction<
  "async",
  unknown,
  Record<string, unknown>,
  TablesRelationalConfig
>;

/**
 * Valuecard の次の空き番号を取得する。
 *
 * 同時に空きカードを取得しようとすると、同じカード番号を返してしまうことがある。
 * Drizzle の場合、デフォルトのトランザクション分離レベルが Deferred のため、
 * 明示的に Exclusive を指定して、重複レコードの取得を防ぐ。
 *
 * NOTE:
 * ただしその場合デッドロックが発生する可能性があるので、
 * デッドロックが発生したことがエラーコードが分かれば、手動でリトライを実行する。
 *
 * 参考：
 * https://www.prisma.io/docs/orm/prisma-client/queries/transactions
 *
 * @param props
 * @returns
 */
export async function getNextAvailableCard(
  props: { tx?: TransactionType } = {},
) {
  const card = await (props.tx || db).transaction(
    async (tx) => {
      // 次の空きカードを取得
      const [stock] = await tx
        .select()
        .from(providerCardStocks)
        .where(
          and(
            eq(providerCardStocks.activated, false),
            eq(providerCardStocks.invalid, false),
            eq(providerCardStocks.deleted, false),
          ),
        )
        .orderBy(asc(providerCardStocks.createdAt))
        .limit(1);

      if (!stock) {
        throw new Error("No available card found");
      }

      // アクティベートに更新
      await tx
        .update(providerCardStocks)
        .set({ activated: true })
        .where(eq(providerCardStocks.id, stock.id));

      return stock;
    },
    { behavior: "exclusive" },
  );

  return {
    cardNo: card.cardNo,
    pinCode: card.pinCode,
  };
}

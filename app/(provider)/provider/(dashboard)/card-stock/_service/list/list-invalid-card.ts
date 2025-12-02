import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, providerCardStocks } from "@/db";
import { and, count, desc, eq, like } from "drizzle-orm";

/**
 * 無効カードの一覧を表示する。
 */
export async function listInvalidCards({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合はpageLimit
  filter?: {
    search?: string; // 検索キーワード。自治体名
  };
} = {}) {
  // 念のためレコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("pageSize is too large");
  }

  // 現在のユーザーを取得
  const user = await checkCurrentUser();

  // アクセス権限をチェック
  await checkUserAccess("provider", {
    user,
    role: "ADMIN",
  });

  // where条件
  const searchConditions = and(
    // 無効カードのみを対象とする
    eq(providerCardStocks.invalid, true),
    // 検索キーワードが指定されている場合はカード番号で部分一致検索
    filter.search
      ? like(providerCardStocks.cardNo, `%${filter.search}%`)
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [cardList, [{ value: cardCount }]] = await db.batch([
    db
      .select({
        cardNo: providerCardStocks.cardNo,
        invalid: providerCardStocks.invalid,
        createdAt: providerCardStocks.createdAt,
        updatedAt: providerCardStocks.updatedAt,
      })
      .from(providerCardStocks)
      .where(searchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(providerCardStocks.updatedAt)),

    db
      .select({ value: count() })
      .from(providerCardStocks)
      .where(searchConditions),
  ]);

  // 現在ページのデータと件数を返す
  return {
    data: cardList,
    count: cardCount,
  };
}

export type ListInvalidCardsType = Awaited<
  ReturnType<typeof listInvalidCards>
>["data"];

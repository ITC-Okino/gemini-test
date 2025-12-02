import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime } from "@/core/lib/date";
import { ForbiddenError } from "@/core/lib/exceptions";
import { isSuperUser } from "@/core/lib/role/utils";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import { db, payments } from "@/db";
import { paymentErrorHandlings } from "@/db";
import type { PaymentStatus, PaymentType } from "@/db/enum";
import {
  and,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lt,
  or,
} from "drizzle-orm";
import { forbidden } from "next/navigation";

/**
 * モニタリング用トランザクションステータス一覧を取得する。
 */
export async function listTransactionStatus({
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合はpageLimit
  filter?: {
    search?: string; // 検索キーワード。注文番号、カード番号、tranNo, tranNo2
    // トランザクションのステータス
    status?: PaymentStatus[];
    // 取引の種類
    type?: PaymentType[]; // 取引種別
    // 未確認のみ
    unconfirmed?: boolean; // 未確認のみ
    // タイムアウトのみ
    timeout?: boolean; // タイムアウトのみ
    // 取引日次
    from?: Date; // 取引日次
    to?: Date; // 取引日次
  };
}) {
  // 念のためレコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("pageSize is too large");
  }
  const user = await checkCurrentUser();
  // アクセス権のチェック。スーパーユーザーのみ
  if (!isSuperUser(user)) {
    forbidden();
  }

  // toを翌日より小さいという判定にするために、1日足す
  const toNextDay = filter.to
    ? DateTime.fromJSDate(filter.to).plus({ day: 1 }).toJSDate()
    : undefined;

  const paymentsSearchConditions = and(
    // 検索キーワード
    filter.search
      ? // 注文番号
        or(
          eq(payments.paymentOrderId, filter.search),
          eq(payments.providerTerminalId, filter.search),
          eq(payments.merchantStoreTerminalId, filter.search),
        )
      : undefined,

    // トランザクションのステータス
    filter.status && filter.status.length > 0
      ? inArray(payments.status, filter.status)
      : undefined,

    // 取引の種類
    filter.type && filter.type.length > 0
      ? inArray(payments.type, filter.type)
      : undefined,

    // 未確認のみ
    filter.unconfirmed === true
      ? eq(paymentErrorHandlings.manualConfirmed, false)
      : undefined,

    // タイムアウトのみ
    filter.timeout === true ? isNotNull(payments.timeoutAt) : undefined,

    // 取引日次
    filter.from && toNextDay
      ? and(gte(payments.tranAt, filter.from), lt(payments.tranAt, toNextDay))
      : undefined,
  );

  // データの取得と全件数の取得を並列で行う
  const [paymentsList, [{ count: paymentsCount }]] = await db.batch([
    db
      .select({
        /** 決済ID */
        id: payments.id,
        /** 取引の種類 */
        type: payments.type,
        /** 決済方法の種別 */
        methodType: payments.methodType,
        /** ステータス（Transaction の結果により変わる） */
        status: payments.status,
        /** 決済予定金額、キャンセル予定金額、獲得ポイント数、ポイント交換数など */
        price: payments.price,
        /** 取引後の金額残高 */
        valueBalance: payments.valueBalance,
        /** 取引後のポイント残高 */
        pointBalance: payments.pointBalance,
        /** 自治体端末ID */
        providerTerminalId: payments.providerTerminalId,
        /** 店舗端末ID */
        merchantStoreTerminalId: payments.merchantStoreTerminalId,
        /** キャンセルや返品時に対象にしたPaymentのid */
        referencePaymentId: payments.referencePaymentId,
        /** 支払い注文ID（MPM・CPMで決済が発生した場合にのみ紐づかれる） */
        paymentOrderId: payments.paymentOrderId,
        /** 取引日時 */
        tranAt: payments.tranAt,
        /** タイムアウト発生日時 */
        timeoutAt: payments.timeoutAt,
        /** 手動確認フラグ */
        manualConfirmed: paymentErrorHandlings.manualConfirmed,
        /** 手動確認日時 */
        manualConfirmedAt: paymentErrorHandlings.manualConfirmedAt,
      })
      .from(payments)
      // エラーハンドリング情報
      .leftJoin(
        paymentErrorHandlings,
        eq(payments.id, paymentErrorHandlings.paymentId),
      )
      .where(paymentsSearchConditions)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(payments.tranAt)),
    db
      .select({ count: count() })
      .from(payments)
      .leftJoin(
        paymentErrorHandlings,
        eq(payments.id, paymentErrorHandlings.paymentId),
      )
      .where(paymentsSearchConditions),
  ]);

  return {
    data: paymentsList,
    count: paymentsCount,
  };
}

export type ListTransactionStatusType = Awaited<
  ReturnType<typeof listTransactionStatus>
>["data"];

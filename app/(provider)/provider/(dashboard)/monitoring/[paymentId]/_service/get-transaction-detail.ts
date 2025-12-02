import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { UnexpectedError } from "@/core/lib/exceptions";
import { isSuperUser } from "@/core/lib/role/utils";
import { maskCardNo } from "@/core/lib/utils/security";
import { db, payments } from "@/db";
import { eq } from "drizzle-orm";
import { forbidden } from "next/navigation";

/**
 * トランザクションデータの詳細情報を取得する。
 */
export async function getTransactionDetail(props: {
  paymentId: string;
}) {
  // アクセス権のチェック
  const user = await checkCurrentUser();
  // アクセス権のチェック。スーパーユーザーのみ
  if (!isSuperUser(user)) {
    forbidden();
  }

  // トランザクションデータの詳細情報を取得する。
  const [result] = await db.query.payments.findMany({
    where: eq(payments.id, props.paymentId),
    with: {
      paymentTransactions: true,
      errorHandling: true,
      merchant: {
        columns: {
          customId: true,
          name: true,
        },
      },
      merchantStore: {
        columns: {
          name: true,
          terminalId: true,
        },
      },
      userAccount: {
        columns: {
          id: true,
          name: true,
        },
      },
    },
    columns: {
      id: true,
      type: true,
      methodType: true,
      status: true,
      price: true,
      valueBalance: true,
      pointBalance: true,
      providerTerminalId: true,
      merchantStoreTerminalId: true,
      referencePaymentId: true,
      tranAt: true,
      createdAt: true,
      updatedAt: true,
      timeoutAt: true,
    },
  });

  if (!result) {
    throw new UnexpectedError("トランザクションデータが見つかりません。", {
      cause: {
        title: "トランザクションデータが見つかりません。",
        additionalData: {
          paymentId: props.paymentId,
        },
      },
    });
  }

  return {
    id: result.id,
    payments: {
      id: result.id,
      type: result.type,
      methodType: result.methodType,
      status: result.status,
      price: result.price,
      valueBalance: result.valueBalance,
      pointBalance: result.pointBalance,
      providerTerminalId: result.providerTerminalId,
      merchantStoreTerminalId: result.merchantStoreTerminalId,
      referencePaymentId: result.referencePaymentId,
      tranAt: result.tranAt,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
      timeoutAt: result.timeoutAt,
    },
    paymentTransactions: result.paymentTransactions.map((transaction) => ({
      id: transaction.id,
      type: transaction.type,
      status: transaction.status,
      operationType: transaction.operationType,
      orderNo: transaction.orderNo,
      reqNo: transaction.reqNo,
      // カード番号をマスクする
      cardNo: maskCardNo(transaction.cardNo),
      volume: transaction.volume,
      volumeType: transaction.volumeType,
      valueUsed: transaction.valueUsed,
      valueCharged: transaction.valueCharged,
      valueBalance: transaction.valueBalance,
      valueIncentive: transaction.valueIncentive,
      pointUsed: transaction.pointUsed,
      pointCharged: transaction.pointCharged,
      pointBalance: transaction.pointBalance,
      pointIncentive: transaction.pointIncentive,
      tranNo: transaction.tranNo,
      tranNo2: transaction.tranNo2,
      originalErrorCode: transaction.originalErrorCode,
      originalErrorMessage: transaction.originalErrorMessage,
      referencePaymentTransactionId: transaction.referencePaymentTransactionId,
      tranAt: transaction.tranAt,
    })),
    paymentErrorHandlings: result.errorHandling
      ? result.errorHandling
      : {
          manualConfirmed: null,
          manualConfirmedAt: null,
          manualConfirmedMemo: null,
        },
    merchant: result.merchant,
    merchantStore: result.merchantStore,
    userAccount: result.userAccount,
  };
}

export type GetTransactionDetailType = Awaited<
  ReturnType<typeof getTransactionDetail>
>;

import { db, paymentTransactions, payments } from "@/db";
import type { PaymentTransactionType } from "@/db/enum";
import { eq } from "drizzle-orm";
import { generateTestCardNo } from "./generate-test-card-no";
import {
  type GenerateTestPaymentProps,
  generateTestPayment,
} from "./generate-test-payment";

/**
 * テスト用の決済詳細データを生成する関数のパラメーター
 */
export interface GenerateTestPaymentWithTransactionsProps
  extends GenerateTestPaymentProps {
  transactionLength: number;
  transactions: (index: number) => {
    type: PaymentTransactionType;
    amountUsed?: number;
    amountCharged?: number;
    amountBalance?: number;
    amountIncentive?: number;
    pointUsed?: number;
    pointCharged?: number;
    pointBalance?: number;
    pointIncentive?: number;
  };
}

/**
 * テスト用の決済詳細データを生成する。
 */
export async function generateTestPaymentWithTransactions(
  props: GenerateTestPaymentWithTransactionsProps,
) {
  // 決済データを作成
  const payment = await generateTestPayment(props);

  // 決済詳細データを作成
  await db.insert(paymentTransactions).values(
    Array.from({ length: props.transactionLength }).map((_, index) => {
      const transaction = props.transactions(index);
      return {
        paymentId: payment.id,
        type: transaction.type,
        status: "SUCCESS" as const,
        orderNo: `TEST-ORDER-${Math.random().toString(36).slice(2)}`,
        reqNo: `TEST-REQ-${Math.random().toString(36).slice(2)}`,
        cardNo: generateTestCardNo(),
        tranAt: new Date(),
        tranNo: `TEST-TRAN-${Math.random().toString(36).slice(2)}`,
        tranNo2: `TEST-TRAN-2-${Math.random().toString(36).slice(2)}`,
        providerTerminalId: props.providerTerminalId,
        merchantId: props.merchantId,
        merchantStoreTerminalId: props.merchantStoreTerminalId,
        valueUsed: transaction.amountUsed || 0,
        valueCharged: transaction.amountCharged || 0,
        valueBalance: transaction.amountBalance || 0,
        valueIncentive: transaction.amountIncentive || 0,
        pointUsed: transaction.pointUsed || 0,
        pointCharged: transaction.pointCharged || 0,
        pointBalance: transaction.pointBalance || 0,
        pointIncentive: transaction.pointIncentive || 10,
      };
    }),
  );

  // 決済データをリレーションをつけて再取得
  const result = await db.query.payments.findFirst({
    where: eq(payments.id, payment.id),
    with: {
      paymentTransactions: true,
    },
  });

  if (!result) {
    throw new Error("決済データの作成に失敗しました。");
  }

  return result;
}

/**
 * テスト用の決済詳細データを複数作成する。
 */
export async function generateTestPaymentsWithTransactions(
  length: number,
  props: (index: number) => GenerateTestPaymentWithTransactionsProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPaymentWithTransactions(props(index)),
    ),
  );
}

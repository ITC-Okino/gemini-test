import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { calcPaymentTotalValue } from "@/core/lib/coupon-system/payment/total-values";
import { db, payments } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * 決済情報を取得するためのプロパティ。
 */
type GetPaymentProps =
  | {
      paymentId: string;
      paymentOrderId?: undefined;
    }
  | {
      paymentOrderId: string;
      paymentId?: undefined;
    };

/**
 * [概要]
 * 指定された決済IDの決済情報を取得する
 *
 * [詳細]
 * - 指定された自治体のユーザーの決済情報を取得する
 */
export async function getPayment({
  paymentId,
  paymentOrderId,
}: GetPaymentProps) {
  if (!paymentId && !paymentOrderId) {
    throw new Error("paymentId or paymentOrderId is required");
  }

  const user = await checkUserWithAccount();

  const payment = await db.query.payments.findFirst({
    columns: {
      id: true,
      type: true,
      price: true,
      status: true,
      tranAt: true,
      paymentOrderId: true,
      referencePaymentId: true,
    },
    with: {
      merchant: {
        columns: {
          name: true,
        },
      },
      merchantStore: {
        columns: {
          name: true,
        },
      },
      referencePayment: {
        columns: {
          paymentOrderId: true,
        },
      },
      paymentTransactions: {
        columns: {
          id: true,
          type: true,
          valueUsed: true,
          valueCharged: true,
          valueIncentive: true,
          valueBalance: true,
          pointUsed: true,
          pointCharged: true,
          pointIncentive: true,
          pointBalance: true,
        },
      },
      pointEvent: {
        columns: {
          name: true,
        },
      },
      pointReward: {
        columns: {
          name: true,
          category: true,
        },
      },
      pointRewardShipment: {
        columns: {
          count: true,
        },
      },
      pointRewardDonation: {
        columns: {
          count: true,
        },
      },
    },
    where: and(
      paymentId ? eq(payments.id, paymentId) : undefined,
      paymentOrderId ? eq(payments.paymentOrderId, paymentOrderId) : undefined,
      eq(payments.userAccountId, user.userAccount.id),
    ),
  });

  if (!payment) {
    throw new Error("決済情報が見つかりません");
  }

  return {
    ...payment,
    total: calcPaymentTotalValue(payment.paymentTransactions),
  };
}

/**
 * 決済情報の型。
 */
export type GetPaymentReturnType = Awaited<ReturnType<typeof getPayment>>;

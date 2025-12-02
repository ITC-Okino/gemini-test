import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { db, merchantStores, payments } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * [概要]
 * 指定された決済IDの決済情報を取得する
 *
 * [詳細]
 * - 指定された自治体のユーザーの決済情報を取得する
 */
export async function getReferencePayment(props: {
  storeId: string;
  referencePaymentId: string;
}) {
  const { referencePaymentId, storeId } = props;

  const user = await checkStoreUserAccess(storeId);

  const referencePayment = await db
    .select({
      id: payments.id,
      type: payments.type,
      status: payments.status,
      tranAt: payments.tranAt,
      paymentOrderId: payments.paymentOrderId,
    })
    .from(payments)
    .innerJoin(merchantStores, eq(payments.merchantStoreId, merchantStores.id))
    .where(
      and(
        eq(payments.referencePaymentId, referencePaymentId),
        eq(merchantStores.id, user.store.id),
      ),
    )
    .limit(1)
    .get();

  if (!referencePayment) return null;

  return referencePayment;
}

export type GetReferencePaymentReturnType = Awaited<
  ReturnType<typeof getReferencePayment>
>;

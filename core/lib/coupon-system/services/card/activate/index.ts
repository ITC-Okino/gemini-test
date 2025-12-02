import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import { type TransactionType, db, userAccountCards } from "@/db";
import type { PaymentMethodType } from "@/db/enum";
import { providerCardStocks } from "@/db/schema/provider";
import { postActivateHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/activate/post";
import { eq } from "drizzle-orm";
import type { PostActivateSchemaType } from "../../../model/cards";
import {
  type ExecutePaymentResult,
  type PaymentExecutionTerminalInput,
  createPaymentExecutionTerminalId,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type ActivateCardProps = PaymentExecutionTerminalInput & {
  type: Extract<PaymentAPIType, "valuecard" | "toppan">;
  methodType: PaymentMethodType | null;
  cardNo: string;
  pinCode: string;
  userAccountId?: string;
};

/**
 * カードを有効化する。
 */
export async function activateCard(props: ActivateCardProps) {
  const {
    type,
    methodType,
    cardNo,
    pinCode,
    providerTerminalId,
    merchantStoreTerminalId,
    userAccountId,
  } = props;

  let result: ExecutePaymentResult | undefined;

  try {
    // 既に有効化済みのカードがある場合はエラーを返す
    if (userAccountId) {
      await checkUserAccountAlreadyActivatedCard(userAccountId);
    }

    const header = getPaymentAPIHeader(type);
    const termId = createPaymentExecutionTerminalId(props);

    // 決済を実行する
    result = await executePayment(
      {
        type: "ACTIVATE",
        methodType,
        cardNo,
        cardToken: null,
        price: 0,
        providerTerminalId,
        merchantStoreTerminalId,
        userAccountId,
      },
      [
        {
          // NOTE: Activate の場合は VALUE になる。
          executeType: "VALUE",
          execute: (transaction) => {
            const url = `${paymentConnection.endpoint}/cards/${cardNo}/activate`;
            const request = {
              method: "POST",
              headers: header,
              body: JSON.stringify({
                transactionId: transaction.id,
                pinCode,
                termId,
              } satisfies PostActivateSchemaType),
            };

            // テスト環境の場合はモックを返却
            if (isTestPaymentEndpoint()) {
              return postActivateHandler(new Request(url, request));
            }

            // 本番環境の場合は実際にAPIを呼び出す
            return fetch(url, request);
          },
        },
      ],
    );

    // 決済が成功しなかった場合はエラーをスローする
    // NOTE: 失敗時は共通して providerCardStocks を無効化したいのでエラーをスローしている
    if (!result.isSuccess) {
      throw new Error("カードの有効化に失敗しました。");
    }

    // 成功した場合はカードを userAccount に紐づける
    if (userAccountId) {
      await createUserAccountCard({
        userAccountId,
        cardNo,
        pinCode,
      });
    }

    return result;

    // 失敗した場合はカードを無効化する
  } catch (error) {
    await invalidateCardStock(cardNo);

    // Result が存在する場合はその結果を返す
    if (result) {
      return result;
    }

    // 予期せぬエラーが発生した場合はエラーをスローする
    throw error;
  }
}

/**
 * カードの有効化の結果。
 */
export type ActivateCardResponse = Awaited<ReturnType<typeof activateCard>>;

/**
 * 既に有効化済みのカードがある場合はエラーを返す。
 */
export async function checkUserAccountAlreadyActivatedCard(
  userAccountId: string,
) {
  if (!userAccountId) return;

  // アカウントが指定されている場合、既に有効化済みのカードがある場合はエラーを返す
  const alreadyActivatedCard = await db.query.userAccountCards.findFirst({
    columns: { id: true },
    where: eq(userAccountCards.userAccountId, userAccountId),
  });

  // 既に有効化済みのカードがある場合はエラーを返す
  if (alreadyActivatedCard) {
    throw new Error("既にカードを保持しているアカウントです。");
  }
}

/**
 * カードを作成する
 */
export async function createUserAccountCard({
  tx,
  ...props
}: {
  userAccountId: string;
  cardNo: string;
  pinCode: string;
  tx?: TransactionType;
}) {
  await (tx || db).insert(userAccountCards).values(props);
}

/**
 * カードストックを無効化する
 */
export async function invalidateCardStock(cardNo: string) {
  await db
    .update(providerCardStocks)
    .set({ invalid: true })
    .where(eq(providerCardStocks.cardNo, cardNo));
}

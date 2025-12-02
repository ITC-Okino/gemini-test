import { DateTime } from "@/core/lib/date";
import { eq } from "drizzle-orm";
import {
  db,
  paymentOrderTokens,
  paymentOrders,
  paymentTransactions,
  payments,
  providerCardStocks,
  userAccountCards,
} from "..";
import {
  PaymentMethodTypeEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
} from "../enum";
import { generateNumber } from "../seed";

/**
 * カード在庫のシードデータを生成する
 */
async function seedCardStock() {
  // 5000件のカード在庫の投入
  const random4Digits = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");

  return await db
    .insert(providerCardStocks)
    .values(
      Array.from({ length: 500 }, (_, i) => ({
        encode:
          "a30000000000000000000000000000000000000100000000000000000000000000000",
        cardNo: `8${random4Digits}${i.toString().padStart(11, "0")}`,
        pinCode: "123456",
      })),
    )
    .returning({
      id: providerCardStocks.id,
      cardNo: providerCardStocks.cardNo,
      pinCode: providerCardStocks.pinCode,
    });
}

/**
 * 決済関連のシードデータを生成する
 */
async function seedPayment({
  merchant,
  merchantStore,
  userAccount,
  cardStock,
}: {
  merchant: { id: string };
  merchantStore: { id: string; terminalId: string };
  userAccount: { id: string };
  cardStock: { cardNo: string; pinCode: string };
}) {
  function generateCardToken() {
    return generateNumber(24);
  }
  function generateOrderNo() {
    return generateNumber(15);
  }
  function generateReqNo() {
    return generateNumber(6);
  }

  // ユーザーのカード情報を追加
  const userAccountCard = await db
    .insert(userAccountCards)
    .values({
      userAccountId: userAccount.id,
      cardNo: cardStock.cardNo,
      pinCode: cardStock.pinCode,
    })
    .returning()
    .get();
  // カードをactivate済みにする
  await db
    .update(providerCardStocks)
    .set({
      activated: true,
      activatedAt: new Date(),
    })
    .where(eq(providerCardStocks.cardNo, userAccountCard.cardNo));

  // 作成する決済情報の定義
  const paymentTypes = [
    {
      kind: "use",
      executable: PaymentTypeEnum.USE,
      cancelable: PaymentTypeEnum.USE_CANCEL,
    },
    {
      kind: "charge",
      executable: PaymentTypeEnum.CHARGE,
      cancelable: PaymentTypeEnum.CHARGE_CANCEL,
    },
    {
      kind: "return",
      executable: PaymentTypeEnum.USE,
      cancelable: PaymentTypeEnum.RETURN,
    },
  ] as const;

  // 決済注文の数を定義
  const paymentOrderCount = paymentTypes.length * 24;

  // 決済注文トークンの数を定義（決済注文の数 * 3）
  const paymentOrderTokenFactor = 3; // e.g. 48 * 3 = 144
  const paymentOrderTokenCount = paymentOrderCount * paymentOrderTokenFactor;

  // 決済の数を定義（決済注文の数 * 0.5）
  const paymentCountFactor = 0.5;
  const paymentCount = paymentOrderCount * paymentCountFactor; // e.g. 48 * 0.5 = 24

  // PaymentOrder の作成
  const paymentOrderList = await db
    .insert(paymentOrders)
    .values(
      Array.from({ length: paymentOrderCount }, (_) => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning();

  // PaymentOrderToken の作成 (１つの PaymentOrder に３つの PaymentOrderToken を作成)
  const paymentOrderTokenList = await db
    .insert(paymentOrderTokens)
    .values(
      Array.from(
        { length: paymentOrderTokenCount },
        (_, i) =>
          ({
            paymentOrderId:
              paymentOrderList[Math.floor(i / paymentOrderTokenFactor)].id,
            cardNo: userAccountCard.cardNo,
            cardToken: generateCardToken(),
          }) satisfies typeof paymentOrderTokens.$inferInsert,
      ),
    )
    .returning();

  // 追加系の決済の作成
  const executablePaymentList = await db
    .insert(payments)
    .values(
      Array.from({ length: paymentCount / 2 }, (_, i) => {
        const paymentHalfCount = Math.floor(paymentCount / 2 / 2);
        const paymentOrderToken =
          paymentOrderTokenList[
            (i * paymentOrderTokenFactor) / paymentCountFactor
          ];
        return {
          type: paymentTypes[i % paymentTypes.length].executable,
          methodType:
            i % 2 === 0 ? PaymentMethodTypeEnum.MPM : PaymentMethodTypeEnum.CPM,
          status: paymentTypes
            .map((_, i) => paymentHalfCount + i)
            .some((index) => index === i)
            ? PaymentStatusEnum.FAILED
            : PaymentStatusEnum.SUCCESS,
          price: (i + 1) * 1000,
          merchantId: merchant.id,
          merchantStoreId: merchantStore.id,
          merchantStoreTerminalId: merchantStore.terminalId,
          userAccountId: userAccount.id,
          paymentOrderId: paymentOrderList[i / paymentCountFactor].id,
          paymentOrderTokenId: paymentOrderToken.id,
          valueBalance: 0,
          pointBalance: 0,
        } satisfies typeof payments.$inferInsert;
      }),
    )
    .returning();

  // 参照型の決済の作成
  const cancelablePaymentList = await db
    .insert(payments)
    .values(
      Array.from({ length: executablePaymentList.length }, (_, i) => {
        const payment = executablePaymentList[i];
        const paymentOrderToken =
          paymentOrderTokenList[
            (i * paymentOrderTokenFactor) / paymentCountFactor + 1
          ];
        return {
          type: paymentTypes[i % paymentTypes.length].cancelable,
          methodType:
            i % 2 === 0 ? PaymentMethodTypeEnum.MPM : PaymentMethodTypeEnum.CPM,
          status: payment.status,
          price: payment.price,
          merchantId: merchant.id,
          merchantStoreId: merchantStore.id,
          merchantStoreTerminalId: merchantStore.terminalId,
          userAccountId: userAccount.id,
          paymentOrderId: paymentOrderList[i / paymentCountFactor + 1].id,
          paymentOrderTokenId: paymentOrderToken.id,
          referencePaymentId: payment.id,
          valueBalance: 0,
          pointBalance: 0,
        } satisfies typeof payments.$inferInsert;
      }),
    )
    .returning();

  // 決済詳細の作成
  let valueBalance = 0;
  let pointBalance = 0;
  await db.insert(paymentTransactions).values(
    executablePaymentList
      .concat(cancelablePaymentList)
      .flatMap((payment, i) => {
        const transactions: (typeof paymentTransactions.$inferInsert)[] = [];
        const status = payment.status;
        const price = payment.price;

        const paymentType = paymentTypes[i % paymentTypes.length];

        const baseTransaction = {
          paymentId: payment.id,
          orderNo: generateOrderNo(),
          reqNo: generateReqNo(),
          cardNo: userAccountCard.cardNo,
          cardToken: null,
          merchantId: merchant.id,
          merchantStoreId: merchantStore.id,
          merchantStoreTerminalId: merchantStore.terminalId,
          userAccountId: userAccount.id,
          tranAt: payment.tranAt,
        } as const;

        // 決済使用は現金とポイントを分割
        if (paymentType.kind === "use" && payment.type === "USE") {
          const volume = price * 0.5;
          const operationType =
            payment.methodType === "CPM" ? "MERCHANT_USE" : "USE";

          pointBalance -= volume;
          transactions.push({
            ...baseTransaction,
            status: "SUCCESS",
            type: "POINT",
            operationType,
            volume: volume,
            volumeType: "POINT",
            valueBalance,
            pointBalance,
            valueUsed: 0,
            valueCharged: 0,
            valueIncentive: 0,
            pointUsed: volume,
            pointCharged: 0,
            pointIncentive: 0,
          });

          valueBalance -= volume;
          transactions.push({
            ...baseTransaction,
            status: "SUCCESS",
            type: "VALUE",
            operationType,
            volume: volume,
            volumeType: "VALUE",
            valueBalance,
            pointBalance,
            valueUsed: volume,
            valueCharged: 0,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointIncentive: 0,
          });

          // 失敗時のポイントのキャンセル
          if (status !== "SUCCESS") {
            transactions[transactions.length - 1].status = "FAILED";
            pointBalance += volume;

            valueBalance += volume;
            transactions.push({
              ...baseTransaction,
              status: "SUCCESS",
              type: "POINT_CANCEL",
              operationType:
                payment.methodType === "CPM"
                  ? "MERCHANT_USE_CANCEL"
                  : "USE_CANCEL",
              volume: volume,
              volumeType: "POINT",
              valueBalance,
              pointBalance,
              valueUsed: 0,
              valueCharged: 0,
              valueIncentive: 0,
              pointUsed: -volume,
              pointCharged: 0,
              pointIncentive: 0,
            });
          }
        }

        // 決済キャンセルは現金とポイントの分割
        if (
          paymentType.kind === "use" &&
          payment.type === PaymentTypeEnum.USE_CANCEL
        ) {
          const volume = price * 0.5;
          const operationType =
            payment.methodType === "CPM" ? "MERCHANT_USE_CANCEL" : "USE_CANCEL";

          pointBalance += volume;
          transactions.push({
            ...baseTransaction,
            status: "SUCCESS",
            type: "POINT_CANCEL",
            operationType,
            volume: volume,
            volumeType: "POINT",
            valueBalance,
            pointBalance,
            valueUsed: 0,
            valueCharged: 0,
            valueIncentive: 0,
            pointUsed: -volume,
            pointCharged: 0,
            pointIncentive: 0,
          });

          valueBalance += volume;
          transactions.push({
            ...baseTransaction,
            status: "SUCCESS",
            type: "VALUE_CANCEL",
            operationType,
            volume: volume,
            volumeType: "VALUE",
            valueBalance,
            pointBalance,
            valueUsed: -volume,
            valueCharged: 0,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointIncentive: 0,
          });

          // 失敗時の現金のキャンセル
          if (status !== "SUCCESS") {
            transactions[transactions.length - 1].status = "FAILED";
            valueBalance -= volume;

            pointBalance -= volume;
            transactions.push({
              ...baseTransaction,
              status: "SUCCESS",
              type: "VALUE",
              operationType:
                payment.methodType === "CPM" ? "MERCHANT_USE" : "USE",
              volume: volume,
              volumeType: "VALUE",
              valueBalance,
              pointBalance,
              valueUsed: volume,
              valueCharged: 0,
              valueIncentive: 0,
              pointUsed: 0,
              pointCharged: 0,
              pointIncentive: 0,
            });
          }
        }

        // チャージは現金のみ
        if (
          paymentType.kind === "charge" &&
          payment.type === PaymentTypeEnum.CHARGE
        ) {
          const volume = status === "SUCCESS" ? price : 0;
          const operationType =
            payment.methodType === "CPM" ? "MERCHANT_CHARGE" : "CHARGE";

          valueBalance += volume;
          transactions.push({
            ...baseTransaction,
            status,
            type: "VALUE",
            operationType,
            volume: volume,
            volumeType: "VALUE",
            valueBalance,
            pointBalance,
            valueUsed: 0,
            valueCharged: volume,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointIncentive: 0,
          });
        }

        // チャージのキャンセルは現金のみ
        if (
          paymentType.kind === "charge" &&
          payment.type === PaymentTypeEnum.CHARGE_CANCEL
        ) {
          const volume = status === "SUCCESS" ? price : 0;
          const operationType =
            payment.methodType === "CPM"
              ? "MERCHANT_CHARGE_CANCEL"
              : "CHARGE_CANCEL";

          valueBalance -= volume;
          transactions.push({
            ...baseTransaction,
            status,
            type: "VALUE_CANCEL",
            operationType,
            volume: volume,
            volumeType: "VALUE",
            valueBalance,
            pointBalance,
            valueUsed: 0,
            valueCharged: -volume,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointIncentive: 0,
          });
        }

        // 返金中の入金は現金のみ
        if (
          paymentType.kind === "return" &&
          payment.type === PaymentTypeEnum.USE
        ) {
          const volume = status === "SUCCESS" ? price : 0;
          const operationType =
            payment.methodType === "CPM" ? "MERCHANT_USE" : "USE";

          valueBalance -= volume;
          transactions.push({
            ...baseTransaction,
            status,
            type: "VALUE",
            operationType,
            volume: volume,
            volumeType: "VALUE",
            valueBalance,
            pointBalance,
            valueUsed: volume,
            valueCharged: 0,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointIncentive: 0,
          });
        }

        // 返金中のキャンセル
        if (
          paymentType.kind === "return" &&
          payment.type === PaymentTypeEnum.RETURN
        ) {
          const volume = status === "SUCCESS" ? price : 0;
          const operationType = "RETURN";

          valueBalance += volume;
          transactions.push({
            ...baseTransaction,
            status,
            type: "VALUE_CANCEL",
            operationType,
            volume: volume,
            volumeType: "VALUE",
            valueBalance,
            pointBalance,
            valueUsed: -volume,
            valueCharged: 0,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointIncentive: 0,
          });
        }

        return transactions;
      }),
  );

  // 1年前の日付
  const lastYearDate = DateTime.now().minus({ year: 1 }).toJSDate();

  const pointIncentivePaymentOrderList = await db
    .insert(paymentOrders)
    .values(
      Array.from({ length: 3 }, () => ({
        userAccountId: userAccount.id,
      })),
    )
    .returning({
      id: paymentOrders.id,
    });

  // ポイントインセンティブ付きの決済を作成
  const pointIncentivePayments = await db
    .insert(payments)
    .values([
      {
        type: PaymentTypeEnum.USE,
        methodType: PaymentMethodTypeEnum.MPM,
        status: "SUCCESS",
        price: 1000,
        valueBalance: 0,
        pointBalance: 0,
        userAccountId: userAccount.id,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        paymentOrderId: pointIncentivePaymentOrderList[0].id,
      },
      {
        type: PaymentTypeEnum.USE,
        methodType: PaymentMethodTypeEnum.MPM,
        status: "SUCCESS",
        price: 2000,
        valueBalance: 0,
        pointBalance: 0,
        userAccountId: userAccount.id,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        paymentOrderId: pointIncentivePaymentOrderList[1].id,
      },
      {
        type: PaymentTypeEnum.USE,
        methodType: PaymentMethodTypeEnum.MPM,
        status: "SUCCESS",
        price: 3000,
        valueBalance: 0,
        pointBalance: 0,
        tranAt: lastYearDate,
        createdAt: lastYearDate,
        updatedAt: lastYearDate,
        userAccountId: userAccount.id,
        merchantId: merchant.id,
        merchantStoreId: merchantStore.id,
        paymentOrderId: pointIncentivePaymentOrderList[2].id,
      },
    ])
    .returning();

  await db.insert(paymentTransactions).values(
    pointIncentivePayments.map(
      (payment) =>
        ({
          paymentId: payment.id,
          type: "VALUE",
          operationType: "USE",
          status: "SUCCESS",
          volume: payment.price,
          volumeType: "VALUE",
          valueBalance,
          pointBalance,
          valueUsed: payment.price,
          valueIncentive: 0,
          pointUsed: 0,
          pointCharged: 0,
          valueCharged: payment.price,
          pointIncentive: payment.price * 0.1,
          reqNo: generateReqNo(),
          orderNo: generateOrderNo(),
          cardNo: userAccountCard.cardNo,
          cardToken: null,
          merchantId: merchant.id,
          merchantStoreId: merchantStore.id,
          merchantStoreTerminalId: merchantStore.terminalId,
          userAccountId: userAccount.id,
          tranAt: payment.tranAt,
          createdAt: payment.createdAt,
          updatedAt: payment.updatedAt,
        }) satisfies typeof paymentTransactions.$inferInsert,
    ),
  );
}

export async function seedPaymentRelatedData({
  merchant,
  merchantStore,
  userAccount,
}: {
  merchant: { id: string };
  merchantStore: { id: string; terminalId: string };
  userAccount: { id: string };
}) {
  const cardStock = await seedCardStock();
  await seedPayment({
    merchant,
    merchantStore,
    userAccount,
    cardStock: cardStock[0],
  });
}

"use server";

import { siteConfig } from "@/app/_config/site-config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { alertCardStock } from "@/core/lib/coupon-system/card-stock/alert-card-stock";
import { getNextAvailableCard } from "@/core/lib/coupon-system/card-stock/get-next-available-card";
import {
  activateCard,
  createUserAccountCard,
  invalidateCardStock,
} from "@/core/lib/coupon-system/services/card/activate";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logger } from "@/core/lib/logger";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { sendMail } from "@/core/lib/mail/send-mail";
import { convertYmdToString } from "@/core/lib/utils/string";
import { db, paymentTransactions, payments, userAccounts } from "@/db";
import UserRegisteredEmail from "@/emails/user/user-registered";
import { waitUntil } from "@vercel/functions";
import { eq, inArray } from "drizzle-orm";
import { isNil } from "es-toolkit";
import { parse } from "valibot";
import {
  CreateUserAccountModel,
  type CreateUserAccountModelType,
} from "./models";

const actionName = "createUserAccountAction";

// 戻り値の型
export type CreateUserAccountReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 利用者を新規登録する
 */
export async function createUserAccountAction(props: {
  data: CreateUserAccountModelType;
}): Promise<
  | { ok: true; data?: CreateUserAccountReturnDataType }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  let activatedCardNo: string | undefined;

  try {
    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = parse(CreateUserAccountModel, props.data);

    // メールアドレスが存在しない場合はエラーを返す
    if (!user.email) {
      throw new Error("メールアドレスが存在しません");
    }

    // すでにユーザーアカウントが存在する場合はエラーを返す
    if (user.userAccount) {
      throw new Error("すでにユーザーアカウントが存在します");
    }

    // 空きカードの取得
    const card = await getNextAvailableCard();

    // バリューカードのアクティベート実行
    const activateResult = await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
    });

    // バリューカードのアクティベートに失敗した場合はエラーを返す
    if (!activateResult.isSuccess) {
      throw new Error("バリューカードのアクティベートに失敗しました");
    }

    // アクティベートしたカードの番号を保存
    activatedCardNo = card.cardNo;

    // 生年月日がフォームでは個々の項目になっているので単一の文字列に連結する
    const dateOfBirthString = convertYmdToString({
      year: parsed.dateOfBirth.year,
      month: parsed.dateOfBirth.month,
      day: parsed.dateOfBirth.day,
    });

    // 利用者アカウント作成処理
    const userAccount = await db.transaction(async (tx) => {
      // 利用者情報を作成
      const userAccount = await tx
        .insert(userAccounts)
        .values({
          name: parsed.name,
          kana: parsed.kana,
          zip: parsed.address.zip,
          prefecture: parsed.address.prefecture,
          city: parsed.address.city,
          address1: parsed.address.address1,
          tel: parsed.tel,
          dateOfBirth: dateOfBirthString,
          gender: parsed.gender,
          userId: user.id,
        })
        .returning({ id: userAccounts.id })
        .get();

      // カードを作成
      await createUserAccountCard({
        tx,
        userAccountId: userAccount.id,
        cardNo: card.cardNo,
        pinCode: card.pinCode,
      });

      // 作成された Payment に userAccountId を紐づける
      await tx
        .update(payments)
        .set({ userAccountId: userAccount.id })
        .where(eq(payments.id, activateResult.payment.id));

      // 作成された PaymentTransaction に userAccountId を紐づける
      await tx
        .update(paymentTransactions)
        .set({ userAccountId: userAccount.id })
        .where(
          inArray(
            paymentTransactions.id,
            activateResult.successTransactions
              .filter((transaction) => !isNil(transaction))
              .map((transaction) => transaction.id),
          ),
        );

      return userAccount;
    });

    // 残りカード枚数が閾値を下回ったら通知する
    waitUntil(
      alertCardStock().catch((e) =>
        logger.error("カード残数通知に失敗しました", props.data, e),
      ),
    );

    // 新規会員登録完了通知を送信
    waitUntil(
      sendMail({
        sendTo: [user.email],
        subject: `【${siteConfig.name}】会員登録完了のお知らせ`,
        type: "react",
        react: UserRegisteredEmail({ userName: parsed.name }),
      }).catch((e) => logger.error("メール送信に失敗しました", props.data, e)),
    );

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: userAccount,
    });

    return { ok: true, data: userAccount };

    // エラー時は何もしない
  } catch (e) {
    if (activatedCardNo) {
      await invalidateCardStock(activatedCardNo);
    }

    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

import { logger } from "@/core/lib/logger";
import { qstash } from "@/core/lib/upstash/client";
import { PaymentSettlementStatusEnum } from "@/db/schema/payment-settlement.enum";
import { type PublishResponse, QstashRatelimitError } from "@upstash/qstash";
import { retry } from "es-toolkit";
import type {
  CreatingPaymentSettlement,
  SettlementPeriodicDate,
} from "./settlement";
import { updatePaymentSettlementStatuses } from "./update-payment-settlement-statuses";

/**
 * 複数の加盟店の決済精算処理をキューイングする
 */
export async function queueCreatingPaymentSettlements(props: {
  merchantIds: string[];
  periodicDate: SettlementPeriodicDate;
}) {
  const periodicDate = props.periodicDate;
  const items: PublishResponse<unknown>[] = [];
  const errors: Error[] = [];

  // 加盟店IDを1件ずつ処理
  for (const merchantId of props.merchantIds) {
    await queueCreatingPaymentSettlement({
      merchantId,
      periodicDate,
    })
      .then((item) => items.push(item))
      .catch((error) => errors.push(error));
  }

  // 結果を返却する
  return { items, errors };
}

/**
 * 加盟店の決済精算処理をキューイングする
 */
export async function queueCreatingPaymentSettlement(props: {
  merchantId: string;
  periodicDate: SettlementPeriodicDate;
}) {
  const { merchantId, periodicDate } = props;

  try {
    // 加盟店の精算データのステータスを更新
    await updatePaymentSettlementStatuses({
      status: PaymentSettlementStatusEnum.PROCESSING,
      merchantIds: [merchantId],
      periodicDateFrom: periodicDate.from,
    });

    // キューを実行
    const result = await retry(
      () =>
        queueRequestCreatingPaymentSettlement({
          merchantId,
          periodicDate,
        }),
      {
        retries: 3,
        delay: 400,
      },
    );

    // エラーが発生した場合はエラーをスロー
    if (!result.ok) {
      throw result.error;
    }

    // 精算データのキューイングに成功したことをログに出力
    logger.info("精算データのキューイングに成功しました", props);

    // キューイングが完了したらレスポンスを返却する
    return result.item;

    // エラー時はログを出力してステータスを FAILED に更新
  } catch (error) {
    // エラーをログに出力
    logger.error(
      "精算データの作成キューイングに失敗しました",
      props,
      error as Error,
    );

    // 精算データのステータスを FAILED に更新
    await updatePaymentSettlementStatuses({
      status: PaymentSettlementStatusEnum.FAILED,
      merchantIds: [merchantId],
      periodicDateFrom: periodicDate.from,
    }).catch(() => {
      logger.error(
        "精算データのステータスを FAILED に更新できませんでした",
        props,
        error as Error,
      );
    });

    // エラーをスロー
    throw error;
  }
}

/**
 * 加盟店の決済精算処理をキューイングをリクエストする
 */
export async function queueRequestCreatingPaymentSettlement(
  body: CreatingPaymentSettlement,
) {
  try {
    const item = await qstash.publishJSON({
      url: `${process.env.NEXT_PUBLIC_APP_URL}/api/upstash/settlements/periodic`,
      deduplicationId: `settlement-periodic-${body.merchantId}-${body.periodicDate.from}`,
      body,
    });

    // キューイングが完了したらレスポンスを返却する
    return { ok: true as const, item };

    // エラーが発生した場合はエラーをスロー
  } catch (error) {
    // リクエスト数が上限に達した場合はエラーをスローしてリトライ
    if (error instanceof QstashRatelimitError) {
      logger.warn(
        "精算データの生成キューイングが Upstash のリクエス数上限に達したためリトライ",
        body,
      );
      throw error;
    }

    // エラーが発生した場合はエラーをスローしないことでリトライを無視する
    return { ok: false as const, error };
  }
}

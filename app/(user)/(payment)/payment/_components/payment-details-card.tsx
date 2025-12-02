import { siteConfig } from "@/app/_config/site-config";
import { Card } from "@/core/components/ui/card";
import { Tag } from "@/core/components/ui/tag";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import { dateTimeDisplayJpWithSecondFn } from "@/core/lib/display-fn";
import { UnexpectedError } from "@/core/lib/exceptions";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { paymentResultTypeLabels } from "@/core/lib/options/payment-options";
import { cn } from "@/core/lib/utils";
import {
  AlertCircle,
  CheckCircle2,
  Redo2,
  Ticket,
  XCircle,
} from "lucide-react";
import type { GetPaymentReturnType } from "../_service/get-payment";
import { getRewardCount } from "../_utils/get-point-reward-count";
import PaymentOrderCopyButton from "./payment-order-copy-button";

/**
 * 利用詳細カードの表示情報
 */
interface PaymentDisplayInfo {
  label: string;
  labelIcon?: React.ReactNode;
  title: string;
  prefix: boolean; // 金額の前に付与する符号
  totalValue: number;
  unit: "円" | "pt";
  tranAt: Date;
  incentive?: {
    values: {
      label: string;
      value: number;
      unit: "円" | "pt";
    }[];
    coupon?: {
      label: string;
    };
  };
  breakdowns?: {
    label: string;
    value: number;
    unit: "円" | "pt";
    className?: string;
  }[];
  details: {
    label: string;
    values: string[];
    copyable?: boolean;
  }[];
}

/**
 * クーポンのインセンティブを計算する。
 */
function getPaymentIncentive(payment: GetPaymentReturnType) {
  const { total } = payment;

  const values: NonNullable<PaymentDisplayInfo["incentive"]>["values"] = [];

  if (total.valueIncentive) {
    values.push({
      label: "付与金額",
      value: total.valueIncentive,
      unit: "円",
    });
  }

  if (total.pointIncentive) {
    if (total.pointIncentive > 0) {
      values.push({
        label: "付与ポイント",
        value: total.pointIncentive,
        unit: "pt",
      });
    } else if (total.pointIncentive < 0) {
      values.push({
        label: "付与ポイントの取消",
        value: total.pointIncentive,
        unit: "pt",
      });
    }
  }

  // TODO: クーポン情報の処理
  let coupon:
    | NonNullable<PaymentDisplayInfo["incentive"]>["coupon"]
    | undefined;

  // インセンティブが存在する場合のみ返却
  return values.length > 0 || coupon ? { values, coupon } : undefined;
}

/**
 * 利用詳細カードの表示情報を取得する。
 *
 * @param payment 利用詳細データ
 * @returns 表示情報
 */
function getDisplayInfo(
  payment: GetPaymentReturnType,
  isPointIncentive: boolean,
): PaymentDisplayInfo | null {
  const { tranAt, type, total, merchantStore, pointEvent } = payment;
  const totalValue = payment.price;

  const label =
    getOptionName({
      id: isPointIncentive
        ? total.pointIncentive > 0
          ? "POINT_INCENTIVE"
          : "POINT_INCENTIVE_CANCEL"
        : type,
      options: paymentResultTypeLabels,
    }) || "不明";

  const merchantStoreName = merchantStore?.name ?? "不明";

  const details: PaymentDisplayInfo["details"] = [];
  if (payment.paymentOrderId) {
    details.push({
      label: "取引番号",
      values: [payment.paymentOrderId],
      copyable: true,
    });
  }

  if (isPointIncentive) {
    const pointIncentive = Math.abs(total.pointIncentive ?? 0);
    // ポイントインセンティブ獲得の場合
    if (total.pointIncentive > 0) {
      return {
        label,
        title: merchantStoreName,
        prefix: true,
        totalValue: pointIncentive,
        unit: "pt",
        tranAt,
        details,
      };
    }
    // ポイントインセンティブ取消の場合
    return {
      label,
      labelIcon: <XCircle className="size-4" />,
      title: merchantStoreName,
      prefix: false,
      totalValue: pointIncentive,
      unit: "pt",
      tranAt,
      details,
    };
  }

  switch (type) {
    case "CHARGE": {
      details.push(
        {
          label: "チャージ店舗",
          values: [payment.merchantStore?.name ?? "不明"],
        },
        {
          label: "支払い方法",
          values: ["現金"],
        },
      );

      return {
        label,
        title: "現金チャージ",
        prefix: true,
        totalValue,
        unit: "円",
        tranAt,
        incentive: getPaymentIncentive(payment),
        details,
      };
    }

    case "USE": {
      const breakdowns: PaymentDisplayInfo["breakdowns"] = [];

      if (total.valueUsed) {
        breakdowns.push({
          label: `${siteConfig.name}残高`,
          value: total.valueUsed,
          unit: "円",
        });
      }

      if (total.pointUsed) {
        breakdowns.push({
          label: "ポイント",
          value: total.pointUsed,
          unit: "pt",
        });
      }

      breakdowns.push({
        label: "支払い合計",
        value: total.valueUsed + total.pointUsed,
        unit: "円",
        className: "font-bold",
      });

      details.push({
        label: "支払い方法",
        values: [
          ...(total.valueUsed ? [`${siteConfig.name}残高`] : []),
          ...(total.pointUsed ? ["ポイント"] : []),
        ],
      });

      return {
        label,
        title: merchantStoreName,
        prefix: false,
        totalValue,
        unit: "円",
        tranAt,
        incentive: getPaymentIncentive(payment),
        breakdowns,
        details,
      };
    }

    case "POINT_EVENT": {
      const title = pointEvent?.name ?? "不明";

      return {
        label,
        title,
        prefix: true,
        totalValue,
        unit: "pt",
        tranAt,
        details,
      };
    }

    case "POINT_REWARD": {
      const count = payment.pointReward
        ? getRewardCount(payment.pointReward.category, {
            shipment: payment.pointRewardShipment,
            donation: payment.pointRewardDonation,
          })
        : null;
      const rewardName = payment.pointReward?.name ?? "不明";
      const title = count ? `${rewardName}（×${count}個）` : rewardName;

      return {
        label,
        title,
        prefix: false,
        totalValue,
        unit: "pt",
        tranAt,
        details,
      };
    }

    case "USE_CANCEL":
    case "RETURN": {
      const breakdowns: PaymentDisplayInfo["breakdowns"] = [];
      if (total.valueUsed) {
        breakdowns.push({
          label: `${siteConfig.name}残高`,
          value: Math.abs(total.valueUsed),
          unit: "円",
        });
      }

      if (total.pointUsed) {
        breakdowns.push({
          label: "ポイント",
          value: Math.abs(total.pointUsed),
          unit: "pt",
        });
      }

      breakdowns.push({
        label: "支払い合計",
        value: Math.abs(total.valueUsed + total.pointUsed),
        unit: "円",
        className: "font-bold",
      });

      details.push({
        label: "支払い方法",
        values: [
          ...(total.valueUsed ? [`${siteConfig.name}残高`] : []),
          ...(total.pointUsed ? ["ポイント"] : []),
        ],
      });

      return {
        label: "返金",
        labelIcon: <Redo2 className="size-4" />,
        title: merchantStoreName,
        prefix: false,
        totalValue,
        unit: "円",
        tranAt,
        incentive: getPaymentIncentive(payment),
        breakdowns,
        details,
      };
    }

    case "CHARGE_CANCEL": {
      details.push({
        label: "チャージ取消店舗",
        values: [merchantStoreName],
      });

      details.push({
        label: "返金方法",
        values: ["現金"],
      });

      return {
        label: "チャージ取消",
        labelIcon: <Redo2 className="size-4" />,
        title: "チャージ取消",
        prefix: false,
        totalValue,
        unit: "円",
        tranAt,
        details,
      };
    }
  }

  return null;
}

type Props = {
  payment: GetPaymentReturnType;
  isPointIncentive?: boolean;
};

/**
 * [概要]
 * 利用詳細カード
 *
 * @param paymentId PaymentのID
 * @returns 利用詳細カード
 */
export default async function PaymentDetailCard({
  payment,
  isPointIncentive = false,
}: Props) {
  // 利用詳細の表示情報を取得
  const displayInfo = getDisplayInfo(payment, isPointIncentive);
  if (!displayInfo) throw new UnexpectedError("displayInfo is null");

  const isSuccess = payment.status === "SUCCESS";

  return (
    <Card className="flex flex-col gap-6 p-6">
      <div className="flex flex-col items-center gap-4">
        {/* 種類ラベル */}
        <Tag
          variant="secondary"
          size="md"
          className={cn(
            "hover:primary gap-1 border-none",
            ["RETURN", "USE_CANCEL", "CHARGE_CANCEL"].includes(payment.type) &&
              "bg-muted text-foreground hover:bg-muted",
            !isSuccess &&
              "bg-destructive text-destructive-foreground hover:bg-destructive",
          )}
        >
          {isSuccess ? (
            <>
              {displayInfo.labelIcon ?? <CheckCircle2 className="size-4" />}
              <span>{displayInfo.label}</span>
            </>
          ) : (
            <>
              <AlertCircle className="size-4" />
              <span>取引エラー</span>
            </>
          )}
        </Tag>

        {/* タイトル */}
        <p className="font-bold text-base">{displayInfo.title}</p>

        {/* 金額 */}
        <p className="font-bold text-3xl">
          {displayInfo.prefix ? <span className="mr-2">+</span> : null}
          {formatCardVolume({ volume: displayInfo.totalValue })}
          <span className="ml-1 font-normal text-base">{displayInfo.unit}</span>
        </p>

        {/* 決済日時 */}
        <time className="text-muted-foreground text-xs">
          {dateTimeDisplayJpWithSecondFn(payment.tranAt)}
        </time>
      </div>

      {/* ポイント */}
      {displayInfo.incentive ? (
        <div className="flex flex-col gap-4 border-t pt-6">
          {displayInfo.incentive.values.map((value) => (
            <div key={value.label} className="flex justify-between gap-1">
              <dt>{value.label}</dt>
              <dd className="font-bold text-lg">
                {formatCardVolume({ volume: value.value })}
                <span className="ml-1 font-normal text-sm">{value.unit}</span>
              </dd>
            </div>
          ))}

          {/* TODO: クーポン情報を追加 */}
          {displayInfo.incentive.coupon && (
            <div className="bg-secondary p-3">
              <div className="flex items-center gap-1 text-sm">
                <Ticket className="size-4" />
                クーポンが適用されました
              </div>
              <div className="mt-2 bg-background p-2 font-medium text-xs">
                1,000円以上ご利用で30ptプレゼント
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* 内訳（支払い） */}
      {displayInfo.breakdowns && (
        <div className="flex flex-col gap-2 border-t pt-6 text-sm">
          {displayInfo.breakdowns.map((breakdown) => (
            <dl
              key={breakdown.label}
              className={`flex justify-between gap-1 ${breakdown.className}`}
            >
              <dt>{breakdown.label}</dt>
              <dd>
                {formatCardVolume({ volume: breakdown.value })}
                {breakdown.unit}
              </dd>
            </dl>
          ))}
        </div>
      )}

      {/* 決済情報詳細 */}
      <div className="flex flex-col gap-4 border-t pt-6 text-sm">
        {displayInfo.details.map((detail) => (
          <dl key={detail.label} className="flex justify-between gap-1">
            <dt>{detail.label}</dt>
            <dd className="flex flex-col items-center gap-2">
              {detail.values.map((v, i) => (
                <div key={i} className={"ml-auto flex items-center"}>
                  {v}
                  {detail.copyable && (
                    <PaymentOrderCopyButton
                      text={detail.values[0]}
                      className="ml-1.5"
                    />
                  )}
                </div>
              ))}
            </dd>
          </dl>
        ))}
      </div>
    </Card>
  );
}

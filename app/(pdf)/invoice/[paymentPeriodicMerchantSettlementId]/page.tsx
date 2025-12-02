import { getSettlementPeriodicDateTime } from "@/app/_config/settlement/periodic-date";
import { siteConfig } from "@/app/_config/site-config";
import { DateTime, dateFormat } from "@/core/lib/date";
import { yenDisplayFn } from "@/core/lib/display-fn";
import Image from "next/image";
import { getPaymentPeriodicMerchantSettlements } from "./_service/get-payment-periodic-merchant-settlements";

function getPaymentDueDateText({
  isBilling,
  settlementPeriodFrom,
}: { isBilling: boolean; settlementPeriodFrom: string }) {
  const settlementPeriodicDateTime = getSettlementPeriodicDateTime({
    date: DateTime.fromFormat(settlementPeriodFrom, "yyyyMMdd"),
  });

  // 月次精算であるか（fromが月初、toが月末）
  const isMonthly =
    settlementPeriodicDateTime.from
      .startOf("month")
      .equals(settlementPeriodicDateTime.from) &&
    settlementPeriodicDateTime.to
      .endOf("month")
      .equals(settlementPeriodicDateTime.to);

  const dateText = isMonthly ? "翌月末" : "翌月15日";
  const endText = isBilling
    ? "を目処にお引き落としいたします。"
    : "を目処にお振込みいたします。";

  return `${dateText}${endText}`;
}

type Props = {
  params: Promise<{
    paymentPeriodicMerchantSettlementId: string;
    merchantId?: string;
  }>;
};

export default async function Page({ params }: Props) {
  const { paymentPeriodicMerchantSettlementId } = await params;

  const { settlementType, merchant, ...paymentSettlement } =
    await getPaymentPeriodicMerchantSettlements({
      paymentPeriodicMerchantSettlementId,
    });

  // 請求書であるか
  const isBilling = settlementType === "BILLING";

  // 精算期間
  const settlementPeriod = {
    from: dateFormat(
      new Date(
        DateTime.fromFormat(
          paymentSettlement.settlementPeriodFrom,
          "yyyyMMdd",
        ).toJSDate(),
      ),
      "yyyy年M月d日",
    ),
    to: dateFormat(
      new Date(
        DateTime.fromFormat(
          paymentSettlement.settlementPeriodTo,
          "yyyyMMdd",
        ).toJSDate(),
      ),
      "yyyy年M月d日",
    ),
  };

  // 請求まとめ（内訳：チャージ+決済手数料+ポイント決済手数料）
  const billingSummary = {
    amount:
      paymentSettlement.chargeAmount +
      paymentSettlement.paymentFee +
      paymentSettlement.pointPaymentFee,
    tax: paymentSettlement.paymentFeeConsumptionTax,
  };

  // 支払いまとめ（内訳：決済+ポイント決済+チャージ手数料+クーポン・体験）
  const paymentSummary = {
    amount:
      paymentSettlement.paymentAmount +
      paymentSettlement.pointPaymentAmount +
      paymentSettlement.chargeFee +
      paymentSettlement.pointRewardUsageAmount,
    tax: paymentSettlement.chargeFeeConsumptionTax,
  };

  const paymentDueDateText = getPaymentDueDateText({
    isBilling,
    settlementPeriodFrom: paymentSettlement.settlementPeriodFrom,
  });

  /**
   * 消費税(%)
   * NOTE: 税率が10%から変わる場合は、「XX年XX月以前までは10%、以降5%」などテキスト変更にて対応する想定
   */
  const tax =
    (Number(siteConfig.provider?.settlement?.consumptionTaxRate) || 0) * 100;

  return (
    <div className="flex min-h-screen w-full justify-center bg-white">
      <div className="w-[750px] space-y-6 px-7 py-10">
        {/* ヘッダー部分 */}
        <h1 className="text-center font-medium text-2xl">
          {isBilling ? "請求書" : "支払い通知書"}
        </h1>

        {/* ヘッダー部分 */}
        <div className="flex justify-between gap-x-8 text-[13px]">
          <div className="w-full">{merchant.name}御中</div>

          <div className="w-full space-y-4">
            <div className="grid grid-cols-[80px_1fr] gap-x-1.5">
              <div>発行番号：</div>
              <div>{paymentSettlement.issueNumber}</div>

              <div>発行日：</div>
              <div>
                {dateFormat(paymentSettlement.updatedAt, "yyyy年M月d日")}
              </div>

              <div>登録番号：</div>
              <div>
                {siteConfig.provider.settlement.invoiceRegistrationNumber}
              </div>
            </div>

            <div className="flex items-end justify-between gap-x-4">
              <div className="space-y-2">
                <div className="font-medium">
                  {siteConfig.provider.settlement.invoiceName}
                </div>
                <div>
                  <span>
                    〒{siteConfig.provider.settlement.invoicePostalCode}
                  </span>
                  <span className="pl-1">
                    {siteConfig.provider.settlement.invoiceAddress}
                  </span>
                  <span className="block">
                    電話：{siteConfig.provider.settlement.invoiceTel}
                  </span>
                </div>
              </div>

              <div className="-mr-1.5 -mb-1.5 flex h-[50px] w-[50px] flex-shrink-0 items-center justify-center">
                <Image
                  src={siteConfig.provider.settlement.invoiceSealImgUrl}
                  alt="印影"
                  width={50}
                  height={50}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-medium text-[13px]">
            対象期間： {settlementPeriod.from} - {settlementPeriod.to}
          </div>
          <div className="text-[13px]">
            {isBilling
              ? "下記の通りご請求申し上げます。"
              : "下記の通りお支払いさせていただきます。"}
          </div>
          <div className="flex justify-between gap-x-3 text-[12px]">
            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="h-6">
                  <th className="border border-[#000]">前回繰越額（税込）</th>
                  <th className="border border-[#000]">今回精算金額（税込）</th>
                </tr>
              </thead>
              <tbody>
                <tr className="h-10">
                  <td className="border border-[#000]">
                    {yenDisplayFn(paymentSettlement.prevPeriodCarryoverAmount)}
                  </td>
                  <td className="border border-[#000]">
                    {yenDisplayFn(
                      paymentSettlement.settlementPaymentAmount -
                        paymentSettlement.settlementBillingAmount,
                    )}
                  </td>
                </tr>
              </tbody>
            </table>

            <table className="w-full min-w-[285px] border-collapse text-center">
              <thead>
                <tr className="h-6">
                  <th className="border border-[#000]">
                    {isBilling
                      ? "今回ご請求金額（税込）"
                      : "今回お支払い額（税込）"}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="h-10">
                  <td className="border border-[#000] font-bold text-base">
                    {yenDisplayFn(paymentSettlement.settlementAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="text-[13px]">{paymentDueDateText}</div>
        </div>

        <div className="space-y-2">
          <div className="text-[13px]">内訳</div>
          <div className="text-[13px]">
            計算式：③ + ⑤ - (④ + ⑥) - (① - ②) + ⑧
          </div>
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="h-6 text-left">
                <th className="border border-[#000] px-2">分類</th>
                <th className="border border-[#000] px-2">項目</th>
                <th className="border border-[#000] px-2">税抜</th>
                <th className="border border-[#000] px-2">消費税%</th>
                <th className="border border-[#000] px-2">消費税額</th>
                <th className="border border-[#000] px-2">税込金額</th>
              </tr>
            </thead>
            <tbody>
              <tr className="h-[22px]">
                <td rowSpan={2} className="border border-[#000] px-2">
                  チャージ
                </td>
                <td className="border border-[#000] px-2">①チャージ金額</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.chargeAmount)}
                </td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
              </tr>
              <tr className="h-[22px]">
                <td className="border border-[#000] px-2">
                  ②チャージ手数料({tax}%)
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.chargeFee)}
                </td>
                <td className="border border-[#000] px-2">{tax}%</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.chargeFeeConsumptionTax)}
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(
                    paymentSettlement.chargeFee +
                      paymentSettlement.chargeFeeConsumptionTax,
                  )}
                </td>
              </tr>

              <tr className="h-[22px]">
                <td rowSpan={2} className="border border-[#000] px-2">
                  決済
                </td>
                <td className="border border-[#000] px-2">③決済金額</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.paymentAmount)}
                </td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
              </tr>
              <tr className="h-[22px]">
                <td className="border border-[#000] px-2">
                  ④決済手数料({tax}%)
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.paymentFee)}
                </td>
                <td className="border border-[#000] px-2">{tax}%</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.paymentFeeConsumptionTax)}
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(
                    paymentSettlement.paymentFee +
                      paymentSettlement.paymentFeeConsumptionTax,
                  )}
                </td>
              </tr>

              <tr className="h-[22px]">
                <td rowSpan={2} className="border border-[#000] px-2">
                  ポイント
                  <br />
                  決済
                </td>
                <td className="border border-[#000] px-2">⑤ポイント決済金額</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.pointPaymentAmount)}
                </td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
              </tr>
              <tr className="h-[22px]">
                <td className="border border-[#000] px-2">
                  ⑥ポイント決済手数料({tax}%)
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.pointPaymentFee)}
                </td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
              </tr>

              <tr className="h-[22px]">
                <td rowSpan={2} className="border border-[#000] px-2">
                  クーポン・
                  <br />
                  体験
                </td>
                <td className="border border-[#000] px-2">
                  ⑦クーポン・体験利用件数
                </td>
                <td className="border border-[#000] px-2">
                  {paymentSettlement.pointRewardUsageCount}件
                </td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
              </tr>
              <tr className="h-[22px]">
                <td className="border border-[#000] px-2">
                  ⑧クーポン・体験利用金額
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.pointRewardUsageAmount)}
                </td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">-</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSettlement.pointRewardUsageAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="space-y-2">
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="h-6 text-left">
                <th className="border border-[#000] px-2">消費税額</th>
                <th className="border border-[#000] px-2">金額</th>
                <th className="border border-[#000] px-2">消費税額</th>
                <th className="border border-[#000] px-2">税込金額</th>
              </tr>
            </thead>
            <tbody>
              <tr className="h-[22px]">
                <td className="border border-[#000] px-2">請求{tax}%対象 </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(billingSummary.amount)}
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(billingSummary.tax)}
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(billingSummary.amount + billingSummary.tax)}
                </td>
              </tr>
              <tr className="h-[22px]">
                <td className="border border-[#000] px-2">支払{tax}%対象</td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSummary.amount)}
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSummary.tax)}
                </td>
                <td className="border border-[#000] px-2">
                  {yenDisplayFn(paymentSummary.amount + paymentSummary.tax)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import { getSettlementPeriodicDateTime } from "@/app/_config/settlement/periodic-date";
import { siteConfig } from "@/app/_config/site-config";
import { Button } from "@/core/components/ui/button";
import { toast } from "@/core/components/ui/use-toast";
import { DateTime } from "@/core/lib/date";
import { useTextDownload } from "@/core/lib/hooks/use-text-download";
import { zenkaku2Hankaku } from "@/core/lib/text/hankaku-zenkaku-coverter";
import { DownloadIcon } from "lucide-react";
import React from "react";
import type { ZenginCode } from "zengin-code";
import { convertToRemittanceBankFormat } from "../_service/convert-to-remittance-bank-format";
import { convertToWithdrawalBankFormat } from "../_service/convert-to-withdrawal-bank-format";
import { listSettlementPeriodByFB } from "./list-settlement-period-by-FB";

type Props = {
  period: {
    from: string;
    to: string;
  };
};

/**
 * 全銀フォーマットダウンロードボタン
 */
export default function FBDownloadBtn({ period }: Props) {
  const [isPending, startTransition] = React.useTransition();

  // 全銀フォーマット用のデータ変換関数
  const [zenginCode, setZenginCode] = React.useState<ZenginCode>({});

  // 全銀フォーマット用のデータ変換関数
  React.useEffect(() => {
    import("zengin-code").then((zenginCode) => {
      setZenginCode(zenginCode.default);
    });
  }, []);

  const isMutating = isPending;

  const { next } = getSettlementPeriodicDateTime({
    date: DateTime.fromFormat(period.from, "yyyyMMdd"),
  });

  // テキストダウンロード用のフィールドマップ
  const { onDownload: onTextDownload } = useTextDownload();

  async function FBDownload() {
    try {
      const { paymentPeriodSettlements, withdrawalPeriodSettlements } =
        await listSettlementPeriodByFB({
          from: period.from,
          to: period.to,
        });

      if (
        paymentPeriodSettlements.length === 0 &&
        withdrawalPeriodSettlements.length === 0
      ) {
        toast({
          variant: "default",
          title: "精算データがありません",
          description:
            "請求金額・支払い金額が0円のため、全銀フォーマットを作成できません。",
        });
        return;
      }

      // 振込データ
      if (paymentPeriodSettlements.length > 0) {
        const remittanceBankFormatDataList = paymentPeriodSettlements.map(
          (item) => {
            const bankCode = item.bankAccount.bankCode;
            const branchCode = item.bankAccount.branchCode;
            // 銀行コードが見つからない場合はエラー
            if (!zenginCode[bankCode]) {
              throw new Error(`銀行コードが見つかりません: ${bankCode}`);
            }
            const bankName = zenkaku2Hankaku(zenginCode[bankCode].kana);

            // 支店コードが見つからない場合はエラー
            if (!zenginCode[bankCode]?.branches[branchCode]) {
              throw new Error(
                `支店コードが見つかりません: ${bankCode} ${branchCode}`,
              );
            }
            const branchName = zenkaku2Hankaku(
              zenginCode[bankCode]?.branches[branchCode]?.kana,
            );

            return {
              bankCode: bankCode,
              bankName: bankName,
              branchCode: branchCode,
              branchName: branchName,
              depositType: item.bankAccount.accountType,
              accountNumber: item.bankAccount.accountNumber,
              recipientName: item.bankAccount.accountName,
              amount: item.settlementAmount,
            };
          },
        );

        const bankFormatData = convertToRemittanceBankFormat({
          header: {
            requestCode: siteConfig.provider.settlement.FB.requestCode, // 依頼人コード
            requestName: siteConfig.provider.settlement.FB.requestName, // 依頼人名
            requestDate: next.remittance.toFormat("MMdd"), // 振込指定日
            requestBranchCode: siteConfig.provider.settlement.FB.branchCode, // 仕向支店番号
            requestDepositType: siteConfig.provider.settlement.FB.depositType, // 預金種目
            requestAccountNumber:
              siteConfig.provider.settlement.FB.accountNumber, // 口座番号
          },
          data: remittanceBankFormatDataList,
          trailer: {
            totalCount: remittanceBankFormatDataList.length, // 合計件数
            totalAmount: remittanceBankFormatDataList.reduce(
              (acc, curr) => acc + curr.amount,
              0,
            ), // 合計金額,
          },
        });

        onTextDownload(
          bankFormatData,
          `FB-Invoice-${period.from}-${period.to}`,
        );
      }

      // 引き落としデータ
      if (withdrawalPeriodSettlements.length > 0) {
        const withdrawalBankFormatDataList = withdrawalPeriodSettlements.map(
          (item) => {
            const bankCode = item.bankAccount.bankCode;
            const branchCode = item.bankAccount.branchCode;
            // 銀行コードが見つからない場合はエラー
            if (!zenginCode[bankCode]) {
              throw new Error(`銀行コードが見つかりません: ${bankCode}`);
            }
            const bankName = zenkaku2Hankaku(zenginCode[bankCode].kana);

            // 支店コードが見つからない場合はエラー
            if (!zenginCode[bankCode]?.branches[branchCode]) {
              throw new Error(
                `支店コードが見つかりません: ${bankCode} ${branchCode}`,
              );
            }
            const branchName = zenkaku2Hankaku(
              zenginCode[bankCode]?.branches[branchCode]?.kana,
            );

            return {
              bankCode: bankCode, // 被仕向金融機関番号
              bankName: bankName, // 被仕向金融機関名
              branchCode: branchCode, // 被仕向支店番号
              branchName: branchName, // 被仕向支店名
              depositType: item.bankAccount.accountType, // 預金種目
              accountNumber: item.bankAccount.accountNumber, // 口座番号
              depositorName: item.bankAccount.accountName, // 預金者名
              amount: item.settlementAmount, // 振替金額
              customerNumber: undefined, // 顧客番号（省略）
            };
          },
        );

        // 引き落としデータ
        const withdrawalBankFormatData = convertToWithdrawalBankFormat({
          header: {
            requestCode: siteConfig.provider.settlement.FB.requestCode, // 依頼人コード
            requestName: siteConfig.provider.settlement.FB.requestName, // 依頼人名
            withdrawalDate: next.withdrawal.toFormat("MMdd"), // 引落日
            transactionBranchCode: siteConfig.provider.settlement.FB.branchCode, // 取引支店番号
            depositType: siteConfig.provider.settlement.FB.depositType, // 預金種目
            accountNumber: siteConfig.provider.settlement.FB.accountNumber, // 口座番号
          },
          data: withdrawalBankFormatDataList,
          trailer: {
            totalCount: withdrawalBankFormatDataList.length, // 合計件数
            totalAmount: withdrawalBankFormatDataList.reduce(
              (acc, curr) => acc + curr.amount,
              0,
            ), // 合計金額
          },
        });
        onTextDownload(
          withdrawalBankFormatData,
          `FB-Payment-Notification-${period.from}-${period.to}`,
        );
      }
    } catch {
      toast({
        variant: "destructive",
        title: "エラー",
        description: "全銀フォーマットダウンロードに失敗しました",
      });
    }
  }

  return (
    <Button
      disabled={isMutating}
      variant="default"
      onClick={() => startTransition(FBDownload)}
    >
      <DownloadIcon className="mr-2 size-4" />
      全銀フォーマット
    </Button>
  );
}

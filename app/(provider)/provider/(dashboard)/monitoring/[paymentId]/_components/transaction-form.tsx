"use client";

import type { ObjectDef } from "@/core/types/fields";
import { SetManualConfirmModel } from "../_service/models";
import { setManualConfirmAction } from "../_service/set-manual-confirm-action";

import DataDisplay from "@/core/components/data-form/data-display";
import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/core/components/ui/accordion";
import { TypographyH2 } from "@/core/components/ui/typography";
import {
  dateTimeDisplayJpWithSecondFn,
  numberDisplayFn,
} from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import {
  paymentMethodTypeOptions,
  paymentResultTypeLabels,
  paymentTransactionMethodTypeLabels,
} from "@/core/lib/options/payment-options";
import { paymentStatusOptions } from "@/core/lib/options/payment-status-options";
import { paymentTransactionOperationTypeOptions } from "@/core/lib/options/payment-transaction-operation-type-options";
import { paymentTransactionTypeOptions } from "@/core/lib/options/payment-transaction-type-options";
import type { GetTransactionDetailType } from "../_service/get-transaction-detail";

type Props = {
  data: GetTransactionDetailType;
};

/**
 * [概要]
 * 決済詳細
 */
export default function TransactionForm(props: Props) {
  // フォームの定義
  const objectDef: ObjectDef = {
    title: "取引詳細",
    fields: {
      // paymentTransactionId
      id: {
        label: "id",
        type: "hidden",
      },
      // paymentErrorHandlings
      paymentErrorHandlings: {
        type: "group",
        label: "マニュアル確認",
        fields: {
          manualConfirmed: {
            type: "checkbox",
            label: "確認済み",
            displayFn(value: boolean) {
              return value ? "確認済み" : "未確認";
            },
          },
          manualConfirmedMemo: {
            type: "textarea",
            label: "メモ",
            displayFn: (value) => (value ? value : "-"),
          },
          manualConfirmedAt: {
            label: "マニュアル確認日時",
            type: "display",
            displayFn: (value) =>
              value ? dateTimeDisplayJpWithSecondFn(value) : "-",
          },
        },
      },
      // payments
      payments: {
        label: "決済実績",
        type: "group",
        readOnly: true,
        fields: {
          // id
          id: {
            label: "決済実績ID",
            type: "display",
          },
          // type
          type: {
            label: "取引の種類",
            type: "display",
            displayFn(value) {
              return getOptionName({
                options: paymentResultTypeLabels,
                id: value as string,
              });
            },
          },
          // methodType
          methodType: {
            label: "決済方法の種別",
            type: "display",
            displayFn: (value) =>
              value
                ? getOptionName({
                    options: paymentMethodTypeOptions,
                    id: value as string,
                  })
                : "-",
          },
          // status
          status: {
            label: "ステータス",
            type: "display",
            displayFn(value) {
              return getOptionName({
                options: paymentStatusOptions,
                id: value as string,
              });
            },
          },
          // price
          price: {
            label: "注文金額",
            type: "display",
            displayFn: (value) => (value ? numberDisplayFn(value) : "-"),
          },
          // valueBalance
          valueBalance: {
            label: "取引後の金額残高",
            type: "display",
            displayFn: (value) => (value ? numberDisplayFn(value) : "-"),
          },
          // pointBalance
          pointBalance: {
            label: "取引後のポイント残高",
            type: "display",
            displayFn: (value) => (value ? numberDisplayFn(value) : "-"),
          },
          // providerTerminalId
          providerTerminalId: {
            label: "自治体端末ID",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
          // merchantStoreTerminalId
          merchantStoreTerminalId: {
            label: "店舗端末ID",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
          // referencePaymentId
          referencePaymentId: {
            label: "取消対象決済実績ID",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
          // tranAt
          tranAt: {
            label: "取引日時",
            type: "display",
            displayFn: (value) =>
              value ? dateTimeDisplayJpWithSecondFn(value) : "-",
          },
          // createdAt
          createdAt: {
            label: "作成日時",
            type: "display",
            displayFn: (value) =>
              value ? dateTimeDisplayJpWithSecondFn(value) : "-",
          },
          // updatedAt
          updatedAt: {
            label: "更新日時",
            type: "display",
            displayFn: (value) =>
              value ? dateTimeDisplayJpWithSecondFn(value) : "-",
          },
        },
      },
      // merchant
      merchant: {
        type: "group",
        label: "加盟店",
        readOnly: true,
        fields: {
          customId: {
            label: "加盟店ID",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
          name: {
            label: "加盟店名",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
        },
      },
      // merhcnatStore
      merchantStore: {
        type: "group",
        readOnly: true,
        label: "店舗",
        fields: {
          name: {
            label: "店舗名",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
          terminalId: {
            label: "端末ID",
            type: "display",
            displayFn: (value) => (value ? value : "-"),
          },
        },
      },
      // userAccount
      userAccount: {
        type: "group",
        readOnly: true,
        label: "ユーザー",
        fields: {
          id: {
            label: "ユーザーID",
            type: "display",
          },
          name: {
            label: "ユーザー名",
            type: "display",
          },
        },
      },
    },
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 取引情報、マニュアル確認 */}
      <DataDisplay
        action={setManualConfirmAction}
        defaultValues={props.data}
        model={SetManualConfirmModel}
        objectDef={objectDef}
        updateKeys={{
          id: props.data.id,
        }}
        baseUrl="/provider/monitoring"
      />
      <div>
        <TypographyH2>取引詳細</TypographyH2>
        {/* 取引詳細 */}
        <Accordion type="single" collapsible>
          {props.data.paymentTransactions.map((transaction) => (
            <DisplayTransaction key={transaction.id} data={transaction} />
          ))}
        </Accordion>
      </div>
    </div>
  );
}

// 取引詳細を表示する
function DisplayTransaction(props: {
  data: GetTransactionDetailType["paymentTransactions"][0];
}) {
  return (
    <AccordionItem value="item-1">
      <AccordionTrigger>
        {`${props.data.orderNo} / ${getOptionName({
          options: paymentTransactionTypeOptions,
          id: props.data.type,
        })} / ${getOptionName({
          options: paymentStatusOptions,
          id: props.data.status,
        })}`}
      </AccordionTrigger>
      <AccordionContent className="flex flex-col gap-2">
        {/* props.dataの全てのフィールドの名前と値を表示する */}
        <DisplayWithLabel name="ID" label="ID">
          {props.data.id}
        </DisplayWithLabel>
        <DisplayWithLabel label="取引種別" name="取引種別">
          {getOptionName({
            options: paymentTransactionTypeOptions,
            id: props.data.type,
          })}
        </DisplayWithLabel>
        <DisplayWithLabel label="ステータス" name="ステータス">
          {getOptionName({
            options: paymentStatusOptions,
            id: props.data.status,
          })}
        </DisplayWithLabel>
        <DisplayWithLabel label="操作種別" name="操作種別">
          {props.data.operationType
            ? getOptionName({
                options: paymentTransactionOperationTypeOptions,
                id: props.data.operationType,
              })
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="注文番号" name="注文番号">
          {props.data.orderNo}
        </DisplayWithLabel>
        <DisplayWithLabel label="要求番号" name="要求番号">
          {props.data.reqNo ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="カード番号" name="カード番号">
          {props.data.cardNo ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="取引量" name="取引量">
          {props.data.volume ? numberDisplayFn(props.data.volume) : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="取引量種別" name="取引量種別">
          {props.data.volumeType
            ? getOptionName({
                options: paymentTransactionMethodTypeLabels,
                id: props.data.volumeType,
              })
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="利用バリュー" name="利用バリュー">
          {props.data.valueUsed ? numberDisplayFn(props.data.valueUsed) : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="チャージバリュー" name="チャージバリュー">
          {props.data.valueCharged
            ? numberDisplayFn(props.data.valueCharged)
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="バリュー残高" name="バリュー残高">
          {props.data.valueBalance
            ? numberDisplayFn(props.data.valueBalance)
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel
          label="インセンティブバリュー"
          name="インセンティブバリュー"
        >
          {props.data.valueIncentive
            ? numberDisplayFn(props.data.valueIncentive)
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="利用ポイント" name="利用ポイント">
          {props.data.pointUsed ? numberDisplayFn(props.data.pointUsed) : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="チャージポイント" name="チャージポイント">
          {props.data.pointCharged
            ? numberDisplayFn(props.data.pointCharged)
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="ポイント残高" name="ポイント残高">
          {props.data.pointBalance
            ? numberDisplayFn(props.data.pointBalance)
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel
          label="インセンティブポイント"
          name="インセンティブポイント"
        >
          {props.data.pointIncentive
            ? numberDisplayFn(props.data.pointIncentive)
            : "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="取引番号" name="取引番号">
          {props.data.tranNo ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="取引番号2" name="取引番号2">
          {props.data.tranNo2 ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="エラーコード" name="エラーコード">
          {props.data.originalErrorCode ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="エラーメッセージ" name="エラーメッセージ">
          {props.data.originalErrorMessage ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="参照取引ID" name="参照取引ID">
          {props.data.referencePaymentTransactionId ?? "-"}
        </DisplayWithLabel>
        <DisplayWithLabel label="取引日時" name="取引日時">
          {dateTimeDisplayJpWithSecondFn(props.data.tranAt) ?? "-"}
        </DisplayWithLabel>
      </AccordionContent>
    </AccordionItem>
  );
}

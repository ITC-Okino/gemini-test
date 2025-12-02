import { Tag } from "@/core/components/ui/tag";
import type { SelectOption } from "@/core/types/fields";
import {
  PointEventApplicationStatusEnum,
  PointEventStatusEnum,
  PointRewardDisplayStatusEnum,
  PointRewardStatusEnum,
} from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";

export const statusOptions: SelectOption[] = [
  {
    id: ActiveStatusEnum.ACTIVE,
    name: "公開中",
  },
  {
    id: ActiveStatusEnum.INACTIVE,
    name: "公開停止中",
  },
];

export const statusOptionsWithNode: SelectOption[] = [
  {
    id: ActiveStatusEnum.ACTIVE,
    name: "アクティブ",
    node: <Tag variant="default">公開中</Tag>,
  },
  {
    id: ActiveStatusEnum.INACTIVE,
    name: "インアクティブ",
    node: <Tag variant="secondary">公開停止中</Tag>,
  },
];

export const activeOptionsWithNode: SelectOption[] = [
  {
    id: ActiveStatusEnum.ACTIVE,
    name: "アクティブ",
    node: <Tag variant="default">有効</Tag>,
  },
  {
    id: ActiveStatusEnum.INACTIVE,
    name: "インアクティブ",
    node: <Tag variant="secondary">無効</Tag>,
  },
];

export const userActiveOptionsWithNode: SelectOption[] = [
  {
    id: ActiveStatusEnum.ACTIVE,
    name: "アクティブ",
    node: <Tag variant="default">利用中</Tag>,
  },
  {
    id: ActiveStatusEnum.INACTIVE,
    name: "インアクティブ",
    node: <Tag variant="secondary">利用停止中</Tag>,
  },
];

export const suspendOptionsWithNode: SelectOption[] = [
  {
    id: ActiveStatusEnum.ACTIVE,
    name: "アクティブ",
    node: <Tag variant="default">アクティブ</Tag>,
  },
  {
    id: ActiveStatusEnum.INACTIVE,
    name: "インアクティブ",
    node: <Tag variant="secondary">停止中</Tag>,
  },
];

export const processStatusOptions: SelectOption[] = [
  {
    id: "PENDING",
    name: "未処理",
  },
  {
    id: "PROCESSING",
    name: "処理中",
  },
  {
    id: "FAILED",
    name: "エラー",
  },
  {
    id: "CANCELED",
    name: "キャンセル",
  },
  {
    id: "SUCCESS",
    name: "成功",
  },
];

export const taskStatusOptions: SelectOption[] = [
  {
    id: "PENDING",
    name: "未着手",
  },
  {
    id: "PROCESSING",
    name: "対応中",
  },
  {
    id: "CANCELED",
    name: "取り下げ",
  },
  {
    id: "SUCCESS",
    name: "完了",
  },
];

export const mailSendOptions: SelectOption[] = [
  {
    id: "PENDING",
    name: "未送付",
    node: <Tag variant="secondary">未送付</Tag>,
  },
  {
    id: "PROCESSING",
    name: "処理中",
    node: <Tag variant="secondary">処理中</Tag>,
  },
  {
    id: "FAILED",
    name: "エラー",
    node: <Tag variant="destructive">エラー</Tag>,
  },
  {
    id: "CANCELED",
    name: "キャンセル",
    node: <Tag variant="secondary">キャンセル</Tag>,
  },
  {
    id: "SUCCESS",
    name: "成功",
    node: <Tag variant="default">送信済</Tag>,
  },
];

export const processStatusOptionsWithNode: SelectOption[] = [
  {
    id: "SUCCESS",
    name: "成功",
    node: (
      <Tag variant="default" className="bg-[#DCFCE7] text-[#15803D]">
        成功
      </Tag>
    ),
  },
  {
    id: "FAILED",
    name: "エラー",
    node: <Tag variant="destructive">エラー</Tag>,
  },
];

// 取引種別（取引履歴一覧表示項目）
export const paymentHistoryStatusOptions: SelectOption[] = [
  {
    id: "USE",
    name: "売上",
    node: <Tag variant="default">売上</Tag>,
  },
  {
    id: "RETURN",
    name: "返金",
    node: <Tag variant="default">返金</Tag>,
  },
  {
    id: "USE_CANCEL",
    name: "返金",
    node: <Tag variant="default">返金</Tag>,
  },
  {
    id: "CHARGE",
    name: "チャージ",
    node: <Tag variant="default">チャージ</Tag>,
  },
  {
    id: "CHARGE_CANCEL",
    name: "チャージ取消",
    node: <Tag variant="default">チャージ取消</Tag>,
  },
  {
    id: "MERCHANT_COUPON_USE",
    name: "クーポン割引",
    node: <Tag variant="default">クーポン割引</Tag>,
  },
];

// 利用者のバリュー取引種別（取引履歴一覧表示項目）
export const userPaymentHistoryStatusOptions: SelectOption[] = [
  {
    id: "USE",
    name: "支払い",
    node: <Tag variant="default">支払い</Tag>,
  },
  {
    id: "RETURN",
    name: "返金",
    node: <Tag variant="default">返金</Tag>,
  },
  {
    id: "CHARGE",
    name: "チャージ",
    node: <Tag variant="default">チャージ</Tag>,
  },
  {
    id: "CHARGE_CANCEL",
    name: "チャージ取消",
    node: <Tag variant="default">チャージ取消</Tag>,
  },
];

// 利用者のポイント取引種別（取引履歴一覧表示項目）
export const userPaymentHistoryPointStatusOptions: SelectOption[] = [
  {
    id: "POINT_EVENT",
    name: "獲得",
    node: <Tag variant="default">獲得</Tag>,
  },
  {
    id: "USE",
    name: "利用",
    node: <Tag variant="default">利用</Tag>,
  },
  {
    id: "POINT_REWARD",
    name: "交換",
    node: <Tag variant="default">交換</Tag>,
  },
];

// 加盟店店舗公開ステータス
export const merchantStorePublishStatusOptions: SelectOption[] = [
  {
    id: "true",
    name: "公開",
    node: <Tag variant="default">公開</Tag>,
  },
  {
    id: "false",
    name: "非公開",
    node: <Tag variant="secondary">非公開</Tag>,
  },
];

// ポイントイベントステータス（自治体）
export const providerPointEventStatusOptions: SelectOption[] = [
  {
    id: PointEventApplicationStatusEnum.PENDING,
    name: "承認待ち",
    node: <Tag variant="secondary">承認待ち</Tag>,
  },
  {
    id: PointEventStatusEnum.INACTIVE,
    name: "非公開",
    node: (
      <Tag variant="secondary" size="sm">
        開催前
      </Tag>
    ),
  },
  {
    id: PointEventStatusEnum.ACTIVE,
    name: "開催中",
    node: (
      <Tag variant="default" size="sm">
        開催中
      </Tag>
    ),
  },
  {
    id: PointEventApplicationStatusEnum.REJECTED,
    name: "却下",
    node: <Tag variant="destructive">却下</Tag>,
  },
  {
    id: PointEventStatusEnum.EXPIRED,
    name: "開催終了",
    node: (
      <Tag variant="destructive" size="sm">
        開催終了
      </Tag>
    ),
  },
];

// ポイントイベントステータス（加盟店）
export const merchantPointEventStatusOptions: SelectOption[] = [
  {
    id: PointEventApplicationStatusEnum.DRAFT,
    name: "下書き",
    node: <Tag variant="secondary">下書き</Tag>,
  },
  {
    id: PointEventApplicationStatusEnum.PENDING,
    name: "承認待ち",
    node: <Tag variant="secondary">承認待ち</Tag>,
  },
  {
    id: PointEventApplicationStatusEnum.REJECTED,
    name: "却下",
    node: <Tag variant="destructive">却下</Tag>,
  },
  {
    id: PointEventStatusEnum.INACTIVE,
    name: "非公開",
    node: (
      <Tag variant="secondary" size="sm">
        開催前
      </Tag>
    ),
  },
  {
    id: PointEventStatusEnum.ACTIVE,
    name: "開催中",
    node: (
      <Tag variant="default" size="sm">
        開催中
      </Tag>
    ),
  },
  {
    id: PointEventStatusEnum.EXPIRED,
    name: "開催終了",
    node: (
      <Tag variant="destructive" size="sm">
        開催終了
      </Tag>
    ),
  },
];

// ポイント交換商品ステータス（自治体）
export const providerPointRewardStatusOptions: SelectOption[] = [
  {
    id: PointEventApplicationStatusEnum.PENDING,
    name: "承認待ち",
    node: <Tag variant="secondary">承認待ち</Tag>,
  },
  {
    id: PointRewardStatusEnum.ACTIVE,
    name: "公開中",
    node: <Tag variant="default">公開中</Tag>,
  },
  {
    id: PointRewardStatusEnum.INACTIVE,
    name: "非公開",
    node: <Tag variant="secondary">非公開</Tag>,
  },
  {
    id: PointEventApplicationStatusEnum.REJECTED,
    name: "却下",
    node: <Tag variant="destructive">却下</Tag>,
  },
  {
    id: PointRewardDisplayStatusEnum.EXPIRED,
    name: "公開終了",
    node: <Tag variant="destructive">公開終了</Tag>,
  },
];

// ポイント交換商品ステータス（加盟店）
export const merchantPointRewardStatusOptions: SelectOption[] = [
  {
    id: PointEventApplicationStatusEnum.DRAFT,
    name: "下書き",
    node: <Tag variant="secondary">下書き</Tag>,
  },
  {
    id: PointEventApplicationStatusEnum.PENDING,
    name: "承認待ち",
    node: <Tag variant="secondary">承認待ち</Tag>,
  },
  {
    id: PointRewardStatusEnum.ACTIVE,
    name: "公開中",
    node: <Tag variant="default">公開中</Tag>,
  },
  {
    id: PointEventApplicationStatusEnum.REJECTED,
    name: "却下",
    node: <Tag variant="destructive">却下</Tag>,
  },
  {
    id: PointRewardStatusEnum.INACTIVE,
    name: "非公開",
    node: <Tag variant="secondary">非公開</Tag>,
  },
  {
    id: PointRewardDisplayStatusEnum.EXPIRED,
    name: "公開終了",
    node: <Tag variant="destructive">公開終了</Tag>,
  },
];

// 精算ステータス
export const settlementStatusOptions: SelectOption[] = [
  {
    id: "SUCCESS",
    name: "成功",
    node: <Tag variant="default">成功</Tag>,
  },
  {
    id: "FAILED",
    name: "エラー",
    node: <Tag variant="destructive">失敗</Tag>,
  },
  {
    id: "PROCESSING",
    name: "作成中",
    node: <Tag variant="secondary">作成中</Tag>,
  },
];

// 精算区分
export const settlementTypeOptions: SelectOption[] = [
  {
    id: "PAYMENT",
    name: "支払い",
    node: <Tag variant="secondary">支払い</Tag>,
  },
  {
    id: "BILLING",
    name: "請求",
    node: <Tag variant="secondary">請求</Tag>,
  },
];

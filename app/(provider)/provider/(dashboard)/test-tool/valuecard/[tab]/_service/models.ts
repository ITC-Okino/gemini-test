import { intSchema } from "@/core/lib/valibot/schemas/primitive";
import {
  cardNoSchema,
  pinCodeSchema,
} from "@/core/lib/valibot/schemas/settlement";
import { type InferOutput, object, picklist, string } from "valibot";

/**
 * バリューカードの残高照会のモデル
 */
export const GetBalanceModel = object({
  cardNo: cardNoSchema,
  pinCode: pinCodeSchema,
});
export type GetBalanceModelType = InferOutput<typeof GetBalanceModel>;

/**
 * バリューカードのActivateのモデル
 */
export const ActivateModel = object({
  ...GetBalanceModel.entries,
  pinCode: string(),
});
export type ActivateModelType = InferOutput<typeof ActivateModel>;

/**
 * バリューカードのChargeのモデル
 */
export const ChargeModel = object({
  ...GetBalanceModel.entries,
  type: picklist(["POINT", "VALUE"]),
  volume: intSchema,
});
export type ChargeModelType = InferOutput<typeof ChargeModel>;

/**
 * バリューカードのチャージ取り消しのモデル
 */
export const ChargeCancelModel = object({
  ...GetBalanceModel.entries,
  type: picklist(["POINT", "VALUE"]),
  volume: intSchema,
  tranNo: string(),
  referenceTransactionId: string(),
  referencePaymentId: string(),
});
export type ChargeCancelModelType = InferOutput<typeof ChargeCancelModel>;

/**
 * ポイント利用のモデル
 */
export const UseModel = object({
  ...GetBalanceModel.entries,
  type: picklist(["POINT", "VALUE"]),
  volume: intSchema,
});
export type UseModelType = InferOutput<typeof UseModel>;

/**
 * バリューカードの返品のモデル
 */
export const ReturnModel = object({
  ...GetBalanceModel.entries,
  type: picklist(["VALUE"]),
  volume: intSchema,
  tranNo: string(),
  referenceTransactionId: string(),
  referencePaymentId: string(),
});
export type ReturnModelType = InferOutput<typeof ReturnModel>;

/**
 * カードトークンによる残高照会のモデル
 */
export const GetBalanceByTokenModel = object({
  token: string(),
});
export type GetBalanceByTokenModelType = InferOutput<
  typeof GetBalanceByTokenModel
>;

/**
 * カードトークン発行のモデル
 */
export const IssueTokenModel = object({
  cardNo: cardNoSchema,
});
export type IssueTokenModelType = InferOutput<typeof IssueTokenModel>;

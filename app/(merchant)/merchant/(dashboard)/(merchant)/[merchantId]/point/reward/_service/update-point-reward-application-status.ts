"use server";

import { siteConfig } from "@/app/_config/site-config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { sendMail } from "@/core/lib/mail/send-mail";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ActiveStatusEnum, db, providerMembers } from "@/db";
import { ProviderMemberRoleEnum } from "@/db/enum";
import { merchants } from "@/db/schema/merchant";
import { pointRewards } from "@/db/schema/point";
import { PointRewardApplicationStatusEnum } from "@/db/schema/point.enum";
import UserAppliedPointRewardToProviderEmail from "@/emails/user/user-applied-point-reward-to-provider-email";
import { waitUntil } from "@vercel/functions";
import { and, eq, or } from "drizzle-orm";
import { parse } from "valibot";
import { ApplyPointRewardModel } from "./models";

const actionName = "updatePointRewardToApplicationStatusAction";

/**
 * ポイント交換商品の申請ステータスを申請に更新する
 * @param params - パラメータ
 * @param params.pointRewardId - ポイント交換商品ID
 * @returns 更新結果
 */
export async function updatePointRewardToApplicationStatusAction(props: {
  merchantId: string;
  pointRewardId: string;
}) {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（加盟店管理者のみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId: props.merchantId,
      user,
    });
    if (user.providerMember) {
      throw new Error(
        "自治体メンバーはポイント交換商品の申請ステータスを更新できません。",
      );
    }

    logServerAction({
      actionName,
      params: props,
      user,
    });

    const parsed = parse(ApplyPointRewardModel, { id: props.pointRewardId });

    // ポイント交換商品の申請ステータスを更新
    const results = await db
      .update(pointRewards)
      .set({
        applicationStatus: PointRewardApplicationStatusEnum.PENDING,
      })
      .where(
        and(
          eq(pointRewards.id, parsed.id),

          // 下書きまたは却下された場合のみ
          or(
            eq(
              pointRewards.applicationStatus,
              PointRewardApplicationStatusEnum.REJECTED,
            ),
            eq(
              pointRewards.applicationStatus,
              PointRewardApplicationStatusEnum.DRAFT,
            ),
          ),
          // 申請者が自分の加盟店の場合のみ
          eq(pointRewards.createdByMerchantId, props.merchantId),
        ),
      )
      .returning({
        id: pointRewards.id,
        name: pointRewards.name,
        createdByMerchantId: pointRewards.createdByMerchantId,
      });

    if (results.length === 0) {
      return {
        ok: false,
        cause: {
          title: "ポイント交換商品が見つかりません",
          description: errorMessages.NotFoundError,
        },
      };
    }

    const result = results[0];

    // 申請した加盟店の情報を取得
    const merchant = result.createdByMerchantId
      ? await db
          .select({
            name: merchants.name,
          })
          .from(merchants)
          .where(eq(merchants.id, result.createdByMerchantId))
          .limit(1)
          .get()
      : null;

    if (!merchant) {
      throw new Error("申請した加盟店の情報が取得できませんでした。");
    }

    // 自治体管理者にメール送信
    waitUntil(
      db.query.providerMembers
        .findMany({
          columns: { id: true },
          with: { user: { columns: { email: true } } },
          where: and(
            eq(providerMembers.status, ActiveStatusEnum.ACTIVE),
            eq(providerMembers.role, ProviderMemberRoleEnum.ADMIN),
          ),
        })
        .then((admins) => admins.map((admin) => admin.user.email))
        .then((adminEmails) => adminEmails.filter((email) => email !== null))
        .then((adminEmails) => {
          if (adminEmails.length === 0) return;
          return sendMail({
            sendTo: adminEmails,
            subject: `【${siteConfig.name}】ポイント交換商品の申し込みがありました`,
            type: "react",
            react: UserAppliedPointRewardToProviderEmail({
              detailsUrl: `${process.env.NEXT_PUBLIC_APP_URL}/provider/point/reward/${result.id}`,
              merchantName: merchant.name,
              pointRewardName: result.name,
            }),
          });
        }),
    );

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {
        id: result.id,
        applicationStatus: PointRewardApplicationStatusEnum.PENDING,
      },
    });

    return {
      ok: true as const,
      data: {
        id: result.id,
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      logServerActionError({
        actionName,
        error: error,
      });
      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw error;
  }
}

"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/core/components/ui/alert-dialog";
import { Tag } from "@/core/components/ui/tag";
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { defineMagicLinkQuery } from "@/core/lib/auth/plugins/magic-link-client";
import { useSignOut } from "@/core/lib/auth/utils/sign-out";
import { roleDisplayFn } from "@/core/lib/display-fn";
import { providerMemberRoleOptions } from "@/core/lib/options/provider-member-role-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { ActiveStatusEnum } from "@/db/schema";
import React, { useMemo } from "react";
import { createProviderMemberAction } from "../_service/create-provider-member-action";
import type { GetProviderMemberReturnType } from "../_service/get-provider-member";
import {
  CreateProviderMemberModel,
  type CreateProviderMemberModelType,
  UpdateProviderMemberModel,
} from "../_service/models";
import { updateProviderMemberAction } from "../_service/update-provider-member-action";

type Props = {
  mode: FormMode;
  data?: GetProviderMemberReturnType;
  self: boolean; // 自分自身の情報かどうか
  readOnly?: boolean;
  isSuperUser?: boolean;
  creatorName?: string | null;
};

/**
 * [概要]
 * メンバー登録、更新フォーム
 */
export default function ProviderMemberForm(props: Props) {
  // アラートダイアログの開閉
  const [open, setOpen] = React.useState(false);
  const { toast } = useToast();

  // サインアウト
  const { execute: signOut, isExecuting: isSignOuting } = useSignOut();

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "自治体メンバー",
      fields: {
        id: {
          type: "hidden",
        },
        providerId: {
          type: "hidden",
        },
        // 氏名
        name: {
          label: "氏名",
          required: true,
          type: "text",
          placeholder: placeholders.name,
        },
        // ふりがな
        nameKana: {
          label: "ふりがな",
          required: true,
          type: "text",
          placeholder: placeholders.nameKana,
        },
        // メールアドレス
        "user.email": {
          label: "メールアドレス",
          required: true,
          type: "email",
          placeholder: placeholders.email,
          onSaveSuccess: props.self
            ? () => {
                // 自身のメールアドレス変更時は、ログアウトのアラートダイアログを表示する。
                setOpen(true);
              }
            : undefined,
        },
        // 権限
        role: {
          type: "radio",
          label: "権限",
          required: true,
          options: providerMemberRoleOptions,
          valueType: "string",
          displayFn: roleDisplayFn,
          // 自分自身の権限変更は不可（スーパーユーザーを除く）
          readOnly: props.self && !props.isSuperUser,
        },
      },
    }),
    [props.self, props.isSuperUser],
  );

  /**
   * メンバー登録し、招待メールを送信する関数。
   */
  async function creteProviderMember(entry: {
    data: CreateProviderMemberModelType;
  }) {
    const result = await createProviderMemberAction(entry);

    if (result.ok) {
      // 招待メールを送信
      const invitationResult = await authClient.signIn.magicLink(
        {
          email: result.data.email,
          callbackURL: "/provider",
        },
        {
          query: defineMagicLinkQuery({
            type: "invitation:provider",
            inviteesName: props.creatorName || "管理者",
          }),
        },
      );

      // 招待メールの送信に失敗した場合は、エラーを表示する。
      if (invitationResult.error) {
        toast({ title: "招待メールの送信に失敗しました。" });
      }
    }

    return result;
  }

  return (
    <div className="">
      {props.mode === "create" ? (
        <DataForm
          action={creteProviderMember}
          baseUrl="./"
          model={CreateProviderMemberModel}
          objectDef={objectDef}
          defaultValues={{
            role: providerMemberRoleOptions[0].id,
          }}
        />
      ) : props.data ? (
        <div>
          {props.data?.status === ActiveStatusEnum.INACTIVE && (
            <Tag variant="secondary" className="mb-4">
              無効アカウント
            </Tag>
          )}
          <DataDisplay
            action={updateProviderMemberAction}
            defaultValues={props.data}
            model={UpdateProviderMemberModel}
            objectDef={objectDef}
            updateKeys={{
              id: props.data.id,
            }}
            readOnly={props.readOnly}
          />
        </div>
      ) : null}
      {/* 自分自身のメールアドレス変更時のアラート表示 */}
      {props.self && (
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                メールアドレスを変更しました。
              </AlertDialogTitle>
              <AlertDialogDescription>
                自分自身のメールアドレスを変更しました。続けるには再度ログインしてください。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction disabled={isSignOuting} onClick={signOut}>
                再ログイン
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

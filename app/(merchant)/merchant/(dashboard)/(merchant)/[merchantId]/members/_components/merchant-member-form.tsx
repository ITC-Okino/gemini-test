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
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { defineMagicLinkQuery } from "@/core/lib/auth/plugins/magic-link-client";
import { useSignOut } from "@/core/lib/auth/utils/sign-out";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import React from "react";
import { createMerchantMemberAction } from "../_service/create-merchant-member-action";
import {
  CreateMerchantMemberModel,
  type CreateMerchantMemberModelType,
  UpdateMerchantMemberModel,
} from "../_service/models";
import { updateMerchantMemberAction } from "../_service/update-merchant-member-action";

type Props = {
  mode: FormMode;
  merchantId: string;
  data?: {
    id: string;
    name: string;
    nameKana: string;
    user: {
      email: string | null;
    };
  };
  isSelf?: boolean; // 自分自身の情報かどうか
  readonly?: boolean; // 読み取り専用かどうか
  creatorName?: string | null;
};

/**
 * [概要]
 * 加盟店メンバー新規登録フォーム
 */
export default function MerchantMemberForm({
  mode,
  merchantId,
  data,
  isSelf,
  readonly,
  creatorName,
}: Props) {
  // トースト
  const { toast } = useToast();

  // アラートダイアログの開閉
  const [open, setOpen] = React.useState(false);

  // サインアウト
  const { execute: signOut, isExecuting: isSignOuting } = useSignOut();

  // フォームの定義
  const objectDef: ObjectDef = {
    title: "加盟店メンバー",
    fields: {
      name: {
        label: "氏名",
        required: true,
        type: "text",
        placeholder: placeholders.name,
      },
      nameKana: {
        label: "ふりがな",
        required: true,
        type: "text",
        placeholder: placeholders.nameKana,
      },
      "user.email": {
        label: "メールアドレス",
        required: true,
        type: "email",
        placeholder: placeholders.email,
        onSaveSuccess: isSelf
          ? () => {
              // 自身のメールアドレス変更時は、ログアウトのアラートダイアログを表示する。
              setOpen(true);
            }
          : undefined,
      },
    },
  };

  async function createMerchantMember(entry: {
    data: CreateMerchantMemberModelType;
  }) {
    const result = await createMerchantMemberAction(entry);

    if (result.ok) {
      // 招待メールを送信
      const invitationResult = await authClient.signIn.magicLink(
        {
          email: result.data.email,
          callbackURL: "/merchant/select",
        },
        {
          query: defineMagicLinkQuery({
            type: "invitation:merchant",
            inviteesName: creatorName || "管理者",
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
    <div>
      {mode === "create" ? (
        <DataForm
          action={createMerchantMember}
          baseUrl={`/merchant/${merchantId}/members`}
          defaultValues={{
            merchantId,
            status: "ACTIVE",
          }}
          model={CreateMerchantMemberModel}
          objectDef={objectDef}
        />
      ) : data ? (
        <DataDisplay
          action={updateMerchantMemberAction}
          defaultValues={data}
          model={UpdateMerchantMemberModel}
          objectDef={objectDef}
          updateKeys={{
            id: data?.id,
            merchantId,
          }}
          readOnly={readonly}
        />
      ) : null}

      {/* 自分自身のメールアドレス変更時のアラート表示 */}
      {isSelf && (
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

"use client";

import { useRouter } from "next/navigation";
import React from "react";
import type { SubmitHandler } from "react-hook-form";
import { FormProvider, useForm } from "react-hook-form";

import FormCheckBox from "@/core/components/data-form/forms/form-checkbox";
import { Button } from "@/core/components/ui/button";
import ButtonLink from "@/core/components/ui/button-link";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { type InferOutput, literal, object } from "valibot";
import { deleteUserAccountAction } from "../../../_service/account/delete-user-account-action";

type Inputs = {
  agreeToCancel: boolean;
};

// 規約同意フォーム
const CancelMembershipModel = object({
  // 利用規約とプライバシーポリシーへの同意
  agreeToCancel: literal(true, "条件を確認の上、チェックを入れてください"),
});

type FormData = InferOutput<typeof CancelMembershipModel>;

/**
 * [概要]
 * 退会条件の確認フォーム
 */
export default function CancelMembershipForm() {
  const { toast } = useToast();
  const [isFetching, setIsFetching] = React.useState<boolean>(false);
  const router = useRouter();

  const methods = useForm<FormData>({
    resolver: valibotResolver(CancelMembershipModel),
  });

  const onSubmit: SubmitHandler<Inputs> = async () => {
    setIsFetching(true);

    // 削除する
    const result = await deleteUserAccountAction();
    if (result.ok === true) {
      // 削除が成功したときは、完了画面に遷移する
      router.push("./cancel/complete");
    } else {
      toast({
        variant: "destructive",
        title: result.cause.title,
        description: result.cause.description,
      });
      setIsFetching(false);
    }
  };

  const checked = methods.watch("agreeToCancel");

  return (
    <>
      <FormProvider {...methods}>
        <form
          className="flex flex-col gap-6"
          onSubmit={methods.handleSubmit(onSubmit)}
        >
          {/* 退会に関する条件 */}
          <FormCheckBox
            mode={"edit"}
            name={"agreeToCancel"}
            property={{
              label: "", // ラベルなし
              type: "checkbox",
              required: false,
              checkboxLabel: "上記事項に同意の上、退会手続きを行います。",
            }}
          />

          {/* 退会の実行ボタン */}
          <Button
            className="w-full"
            disabled={isFetching || !checked}
            size="lg"
            type="submit"
            variant="destructive"
          >
            <ButtonLoader loading={isFetching} />
            退会する
          </Button>

          {/* 退会しないボタン */}
          <ButtonLink back size="lg" variant="secondary">
            退会しない
          </ButtonLink>
        </form>
      </FormProvider>
    </>
  );
}

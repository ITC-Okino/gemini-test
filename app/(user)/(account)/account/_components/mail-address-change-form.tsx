"use client";

import Link from "next/link";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";

type Props = {
  email?: string | undefined | null;
  readOnly?: boolean;
};

/**
 * [概要]
 * メールアドレス変更ボタン
 */
export default function MailAddressChangeForm(props: Props) {
  return (
    <div className="w-full p-1">
      <DisplayWithLabel
        action={
          !props.readOnly ? (
            <Link
              className={cn(buttonVariants({ size: "sm" }), "w-fit")}
              href={"/account/change-email"}
              prefetch={false}
            >
              変更
            </Link>
          ) : null
        }
        label="メールアドレス"
        name="email"
      >
        <div className="flex w-full flex-row items-center justify-between">
          <span>{props.email}</span>
        </div>
      </DisplayWithLabel>
    </div>
  );
}

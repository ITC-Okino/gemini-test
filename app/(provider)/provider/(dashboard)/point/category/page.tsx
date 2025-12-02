// Change the dynamic behavior of a layout or page to fully static or fully dynamic.

import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { buttonVariants } from "@/core/components/ui/button";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { ArrowUpDown } from "lucide-react";
import Link from "next/link";
import PointCategoryList from "./_components/point-category-list";
import { listPointCategories } from "./_service/list-point-categories";

/**
 * [概要]
 * ポイント種別一覧ページ
 */
export default async function PointCategoryListPage() {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // ユーザーの編集権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  const canMutate = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  const pointCategoryList = await listPointCategories();
  const isMaxCategory = pointCategoryList.length >= 7;

  return (
    <DashboardShell>
      <DashboardHeader heading="ポイント種別" />
      <div className="flex items-center justify-end gap-2">
        {canMutate ? (
          <>
            {/* 並び替えボタン */}
            <Link
              className={buttonVariants({ variant: "outline" })}
              href={"./category/sort"}
              prefetch={false}
            >
              <ArrowUpDown className="mr-2 size-4" /> 並び替え
            </Link>

            {/* 新規登録 既に7個以上ある場合無効化する */}
            <Link
              className={buttonVariants({
                variant: "default",
                className: isMaxCategory
                  ? "pointer-events-none opacity-50"
                  : "",
              })}
              href={isMaxCategory ? "#" : "./category/new"}
              prefetch={false}
              aria-disabled={isMaxCategory}
            >
              新規登録
            </Link>
          </>
        ) : null}
      </div>
      {/* ポイント種別一覧の表示 */}
      <PointCategoryList data={pointCategoryList} readonly={!canMutate} />
    </DashboardShell>
  );
}

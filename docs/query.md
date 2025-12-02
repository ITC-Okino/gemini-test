# データ取得のガイドライン

- prismaを利用してデータを取得する
- 一覧データでは、ページングとソートが必要

参考）`apps/example/app/(todo)/groups/(group)/[groupId]/tasks/_service/list-tasks.ts`

コード解説

```tsx
import { maxPageSize, type PageSizeEnum } from "@/core/types/data-table";
import type { Prisma, SampleTaskPriorityEnum } from "@prisma/client";
import { ProcessStatusEnum } from "@prisma/client";
import { checkGroupAccess } from "app/(todo)/groups/_service/check-group-access";

import { checkCurrentUser } from "@/core/lib/auth/session";
import { db } from "@/core/lib/db";
import { ForbiddenError } from "@/core/lib/exceptions";

/**
 * グループ内のタスクを一覧で返す
 */
export async function listTasks({
  groupId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  groupId: string;
  page?: number;
  pageSize?: PageSizeEnum;
  filter?: {
    search?: string;
    status?: ProcessStatusEnum[];
    priority?: SampleTaskPriorityEnum[];
    tags?: string[];
    from?: Date; // 期限のfrom
    to?: Date; // 期限のto
    open?: boolean; // 未完了
  };
}) {
  // サーバー側で必ずアクセス権をチェックする。
  const user = await checkCurrentUser();
  // グループへのアクセス権をチェック
  await checkGroupAccess({ groupId, userId: user.id });

  // ページサイズの最大値をチェックする。
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  // filter.status
  const filterStatus =
    filter?.status && filter.status.length > 0 && filter.open
      ? {
          // openが指定されている場合は、SUCCESSを除外
          in: filter.status.filter(
            (each) => each !== ProcessStatusEnum.SUCCESS,
          ),
        }
      : filter.status && filter.status.length > 0
        ? { in: filter.status }
        : filter.open
          ? {
              // openだけ指定されている場合は、SUCCESSを除外
              not: ProcessStatusEnum.SUCCESS,
            }
          : undefined;

  // ページングしてのデータ取得と、全体件数取得で同じ条件を利用するので、where条件のみ先に定義
  const whereClause: Prisma.SampleTaskWhereInput = {
    sampleGroupId: groupId,
    deleted: false,
    OR: filter.search
      ? [
          {
            name: {
              contains: filter.search,
            },
          },
          {
            description: {
              contains: filter.search,
            },
          },
        ]
      : undefined,
    status: filterStatus,
    priority:
      filter?.priority && filter.priority.length > 0
        ? { in: filter.priority }
        : undefined,
    dueDate:
      filter?.from && filter?.to
        ? { gte: filter.from, lte: filter.to }
        : undefined,
  };

  // 一覧データの取得
  const result = await db.sampleTask.findMany({
    where: whereClause,
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      priority: true,
      dueDate: true,
      createdAt: true,
      updatedAt: true,
      CreatedBy: {
        select: {
          id: true,
          name: true,
        },
      },
      AssignedTo: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    // ページングのための条件
    skip: page * pageSize,
    take: pageSize,
    orderBy: {
      // ソート条件
      updatedAt: "desc",
    },
  });

  // ページングで最大ページを表示するために全体の件数を取得して返す
  const count = await db.sampleTask.count({
    where: whereClause,
  });

  return { data: result, count };
}

// 戻り値の型を各所で利用するので型定義しておく
export type ListTasksType = Awaited<ReturnType<typeof listTasks>>;
```

"use client";

import type { DragEndEvent } from "@dnd-kit/core";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useRouter } from "next/navigation";
import React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { cn } from "@/core/lib/utils";
import type { ListPointCategoriesType } from "../_service/list-point-categories";
import { reorderPointCategoryAction } from "../_service/reorder-point-category-action";

type Props = {
  data: ListPointCategoriesType;
};

/**
 * [概要]
 * ポイント種別をソートして保存する画面
 * 参考：https://tech-blog.talentio.co.jp/entry/2023/03/28/143944
 */
export default function PointCategorySort(props: Props) {
  const router = useRouter();
  const { toast } = useToast();

  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [isPending, startTransition] = React.useTransition();

  const isMutating = isFetching || isPending;
  // ソート用のアイテムを保持
  const [items, setItems] = React.useState<ListPointCategoriesType>([]);

  // 起動時にリセット
  React.useEffect(() => {
    setItems(props.data);
  }, [props.data]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // ドロップ時にインデックスを置き換える。
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      return;
    }
    if (active.id !== over.id) {
      const oldIndex = items.findIndex((v) => v.id === active.id);
      const newIndex = items.findIndex((v) => v.id === over.id);
      setItems(arrayMove(items, oldIndex, newIndex));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* ボタン */}
      <div className="flex justify-end gap-3">
        {/* 前の画面に戻るボタン */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">キャンセル</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                編集内容を破棄してよろしいですか？
              </AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>キャンセル</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  router.back();
                }}
              >
                破棄
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {/* 更新を確定させるボタン */}
        <Button
          disabled={isMutating}
          onClick={async () => {
            setIsFetching(true);
            // 並び替え処理を呼び出し。
            const result = await reorderPointCategoryAction({
              pointCategoryIds: items.map((each) => each.id),
            });
            if (result.ok) {
              toast({
                title: "並び替えを適用しました",
              });
              // 前の画面に戻る
              startTransition(() => {
                router.push("./");
                router.refresh();
              });
            } else {
              // 送信に失敗したらエラーメッセージを表示する
              toast({
                variant: "destructive",
                title: result.cause.title,
                description: result.cause.description,
              });
            }
            setIsFetching(false);
          }}
        >
          <ButtonLoader loading={isMutating} />
          並び替えを保存
        </Button>
      </div>
      {/* 並び替え可能なリスト */}
      <div className="flex flex-col rounded-lg border">
        <DndContext
          collisionDetection={closestCenter}
          sensors={sensors}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-10 items-center border-b px-4 text-color-table-header-foreground text-sm">
            寄付金の使い道
          </div>
          <SortableContext items={items} strategy={verticalListSortingStrategy}>
            {items.map((item, index) => (
              <SortableItem
                item={item}
                key={item.id}
                last={index === items.length - 1}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}

/**
 * ソート可能なテーブルの各行
 * @param param0
 * @returns
 */
function SortableItem({
  item,
  last,
}: {
  item: ListPointCategoriesType[0];
  last: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      className={cn(
        "flex min-h-12 items-center break-all px-4 text-sm hover:bg-muted/50",
        !last && "border-b",
      )}
      key={item.id}
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      {item.name}
    </div>
  );
}

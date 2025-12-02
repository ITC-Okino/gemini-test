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
import type { ListContentsProcessCategoriesType } from "../_service/list-contents-process-categories";
import { reorderContentsProcessCategoryAction } from "../_service/reorder-contents-process-category-action";

type Props = {
  data: ListContentsProcessCategoriesType;
};

/**
 * [概要]
 * 手続きカテゴリの並び替えフォーム
 */
export default function ContentsProcessCategorySort(props: Props) {
  const router = useRouter();
  const { toast } = useToast();

  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [isPending, startTransition] = React.useTransition();

  const isMutating = isFetching || isPending;
  const [items, setItems] = React.useState<ListContentsProcessCategoriesType>(
    [],
  );

  React.useEffect(() => {
    setItems(props.data);
  }, [props.data]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = items.findIndex((v) => v.id === active.id);
      const newIndex = items.findIndex((v) => v.id === over.id);
      setItems(arrayMove(items, oldIndex, newIndex));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end gap-3">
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
        <Button
          disabled={isMutating}
          onClick={async () => {
            setIsFetching(true);
            const result = await reorderContentsProcessCategoryAction({
              categoryIds: items.map((each) => each.id),
            });
            if (result.ok) {
              toast({
                title: "並び替えを適用しました",
              });
              startTransition(() => {
                router.push("./");
                router.refresh();
              });
            } else {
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
      <div className="flex flex-col rounded-lg border">
        <DndContext
          collisionDetection={closestCenter}
          sensors={sensors}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-10 items-center border-b px-4 text-color-table-header-foreground text-sm">
            手続きカテゴリ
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

function SortableItem({
  item,
  last,
}: {
  item: ListContentsProcessCategoriesType[0];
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
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      {item.name}
    </div>
  );
}

"use client";

import type { DataTableRowActionsType } from "@/core/types/data-table";
import type { Row } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  // DropdownMenuRadioGroup,
  // DropdownMenuRadioItem,
  // DropdownMenuSeparator,
  // DropdownMenuShortcut,
  // DropdownMenuSub,
  // DropdownMenuSubContent,
  // DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import { cn } from "@/core/lib/utils";

// import { labels } from "../data/data"
// import { taskSchema } from "../data/schema"

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
  items: DataTableRowActionsType<TData>;
}

export function DataTableRowActions<TData>({
  row,
  items,
}: DataTableRowActionsProps<TData>) {
  // const task = taskSchema.parse(row.original)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="flex size-8 p-0 data-[state=open]:bg-muted"
          variant="ghost"
        >
          <MoreHorizontal className="size-4" />
          <span className="sr-only">メニューを開く</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {items.map((item) => (
          <DropdownMenuItem
            className={cn(
              "flex cursor-pointer items-center justify-between",
              item.className,
            )}
            key={item.title}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              item.onClick(row);
            }}
          >
            {item.title}
            {item.icon}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

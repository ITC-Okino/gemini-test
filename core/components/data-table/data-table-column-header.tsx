import type { Column } from "@tanstack/react-table";

// import { ChevronsUpDown, EyeOff, SortAsc, SortDesc } from "lucide-react";

import { cn } from "@/core/lib/utils";

// import { Button } from "@/core/components/ui/button";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/core/components/ui/dropdown-menu";

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
}

/**
 * いったんソート機能は使わないので、コメントアウトしている。
 */
export function DataTableColumnHeader<TData, TValue>({
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  return <div className={cn(className)}>{title}</div>;

  // if (!column.getCanSort()) {
  //   return <div className={cn(className)}>{title}</div>;
  // }

  // return (
  //   <div className={cn("flex items-center space-x-2", className)}>
  //     <DropdownMenu>
  //       <DropdownMenuTrigger asChild>
  //         <Button
  //           className="data-[state=open]:bg-accent -ml-3 h-8"
  //           size="sm"
  //           variant="ghost"
  //         >
  //           <span>{title}</span>
  //           {column.getIsSorted() === "desc" ? (
  //             <SortDesc className="ml-2 h-4 w-4" />
  //           ) : column.getIsSorted() === "asc" ? (
  //             <SortAsc className="ml-2 h-4 w-4" />
  //           ) : (
  //             <ChevronsUpDown className="ml-2 h-4 w-4" />
  //           )}
  //         </Button>
  //       </DropdownMenuTrigger>
  //       <DropdownMenuContent align="start">
  //         <DropdownMenuItem
  //           onClick={() => {
  //             column.toggleSorting(false);
  //           }}
  //         >
  //           <SortAsc className="text-muted-foreground mr-2 h-3.5 w-3.5" />
  //           昇順
  //         </DropdownMenuItem>
  //         <DropdownMenuItem
  //           onClick={() => {
  //             column.toggleSorting(true);
  //           }}
  //         >
  //           <SortDesc className="text-muted-foreground mr-2 h-3.5 w-3.5" />
  //           降順
  //         </DropdownMenuItem>
  //         <DropdownMenuSeparator />
  //         <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
  //           <EyeOff className="text-muted-foreground mr-2 h-3.5 w-3.5" />
  //           隠す
  //         </DropdownMenuItem>
  //       </DropdownMenuContent>
  //     </DropdownMenu>
  //   </div>
  // );
}

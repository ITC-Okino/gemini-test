import type { DataTableSelectedRowAction } from "@/core/types/data-table";
import type { RowSelectionState, Table } from "@tanstack/react-table";

import { Checkbox } from "../ui/checkbox";

interface DataTableSelectedActionsProps<TData> {
  table: Table<TData>;
  rowSelection: RowSelectionState;
  selectedRowActions: DataTableSelectedRowAction<TData>[];
}

/**
 * データテーブルの選択された行に対するアクション
 * @param props
 */
export function DataTableSelectedActions<TData>(
  props: DataTableSelectedActionsProps<TData>,
) {
  const { table } = props;
  const selectedRowModel = table.getSelectedRowModel();
  const selectedRows = selectedRowModel.rows;

  return (
    <div className="flex w-fit flex-col items-start gap-2 rounded-lg border border-border bg-background px-4 py-2 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2">
        <Checkbox
          checked={Object.keys(props.rowSelection ?? {}).length > 0}
          onCheckedChange={(checked) => {
            if (checked === "indeterminate") return;
            table.toggleAllRowsSelected(checked);
          }}
        />
        <span className="text-muted-foreground text-sm">{`${selectedRows.length}件 選択中`}</span>
      </div>
      {props.selectedRowActions.map((action, index) => (
        <div key={index}>
          {action({
            rows: selectedRows.map((each) => each.original),
            onClearSelection() {
              table.toggleAllRowsSelected(false);
            },
          })}
        </div>
      ))}
    </div>
  );
}

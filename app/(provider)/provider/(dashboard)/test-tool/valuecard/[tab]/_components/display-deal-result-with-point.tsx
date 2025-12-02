import { Card, CardContent } from "@/core/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/core/components/ui/table";
import { dateTimeDisplayFn } from "@/core/lib/display-fn";

/**
 * [概要]
 * valuecardの実行結果を表示するコンポーネント
 */
export default function DisplayDealResultWithPoint(props: {
  data: Record<string, string | number | boolean | null | undefined | Date>;
}) {
  // props.dataがObject型なので、Object.keys()でキーを取得し、それを元にカラムを作成する
  const columns = Object.keys(props.data).map((key) => ({
    Header: key,
    accessor: key,
  }));
  return (
    <Card className="w-full max-w-2xl pt-6">
      <CardContent className="flex flex-col gap-2">
        <div className="text-large">実行結果</div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>項目</TableHead>
              <TableHead>値</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {columns.map((column) => (
              <TableRow key={column.accessor}>
                <TableCell className="w-40">{column.Header}</TableCell>
                <TableCell className="break-all">
                  {/* Date型なら日付表示にする */}
                  {props.data[column.accessor] instanceof Date
                    ? dateTimeDisplayFn(props.data[column.accessor] as Date)
                    : props.data[column.accessor]?.toString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

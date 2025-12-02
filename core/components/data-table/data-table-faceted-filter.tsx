import type { SelectOption } from "@/core/types/fields";
import type { Column } from "@tanstack/react-table";
import { Check, ChevronDown, Filter } from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/core/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import { useMobileFirst } from "@/core/lib/hooks/use-mobile-first";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { cn } from "@/core/lib/utils";
import { Badge } from "../ui/badge";

interface DataTableFacetedFilter<TData, TValue> {
  column?: Column<TData, TValue> | string[];
  title?: string;
  options: SelectOption[];
  disabled?: boolean;
  singleSelect?: boolean; // 単一選択かどうか
  onChangeValue: (values: string[]) => void;
}

export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  options,
  disabled,
  singleSelect,
  onChangeValue,
}: DataTableFacetedFilter<TData, TValue>) {
  // const facets = column?.getFacetedUniqueValues();
  const selectedValues = new Set(
    Array.isArray(column) ? column : (column?.getFilterValue() as string[]),
  );

  const isSlim = useMobileFirst();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className={cn("h-8 space-x-2", isSlim && "h-10")}
          size="sm"
          variant="outline"
        >
          <Filter className="size-4 text-accent-foreground" />

          {/* スリム表示時、選択値がある場合はタイトルを非表示 */}
          {(!isSlim || !selectedValues?.size) && (
            <span className="text-accent-foreground">{title}</span>
          )}

          {selectedValues?.size > 0 && (
            <div>
              {!isSlim && (
                <Badge variant="secondary" size="sm" className="lg:hidden">
                  {selectedValues.size} 選択中
                </Badge>
              )}

              <div className={cn("space-x-1", !isSlim && "hidden lg:flex")}>
                {selectedValues.size > 1 ? (
                  <Badge variant="secondary" size="sm">
                    {selectedValues.size}
                    {!isSlim && " 選択中"}
                  </Badge>
                ) : (
                  options
                    .filter((option) => selectedValues.has(option.id))
                    .map(
                      (option) =>
                        option.node || (
                          <Badge variant="secondary" size="sm" key={option.id}>
                            {option.name.length > 30
                              ? `${option.name.substring(0, 30)}...`
                              : option.name}
                          </Badge>
                        ),
                    )
                )}
              </div>
            </div>
          )}

          <ChevronDown className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-fit min-w-[200px] p-0">
        <Command
          filter={(value, search) => {
            const displayName = getOptionName({ options, id: value });
            if (displayName?.includes(search)) return 1;
            return 0;
          }}
        >
          <CommandInput disabled={disabled} placeholder={title} />
          <CommandList>
            <CommandEmpty>見つかりませんでした</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selectedValues.has(option.id);
                return (
                  <CommandItem
                    key={option.id}
                    value={option.id}
                    onSelect={() => {
                      if (singleSelect) {
                        selectedValues.clear();
                        selectedValues.add(option.id);
                      } else if (isSelected) {
                        selectedValues.delete(option.id);
                      } else {
                        selectedValues.add(option.id);
                      }
                      const filterValues = Array.from(selectedValues);
                      if (column && !Array.isArray(column)) {
                        column.setFilterValue(
                          filterValues.length ? filterValues : undefined,
                        );
                      }
                      // フィルター変更を反映
                      onChangeValue(filterValues);
                    }}
                  >
                    <div
                      className={cn(
                        // "mr-2 flex size-4 items-center justify-center rounded-sm border-2 border-foreground bg-background",
                        "mr-2 flex size-4 items-center justify-center rounded-sm border-2 border-primary bg-background",
                        isSelected
                          ? // ? "bg-foreground text-background"
                            "bg-primary text-primary-foreground"
                          : "[&_svg]:invisible",
                      )}
                    >
                      <Check className={cn("size-3")} />
                    </div>
                    {option.icon && (
                      <option.icon className="mr-2 size-4 text-muted-foreground" />
                    )}
                    {option.node ? option.node : <span>{option.name}</span>}
                    {/* オプションの数。全体を取得しないのでこれは表示しない。 */}
                    {/* {facets?.get(option.id) && (
                      <span className="ml-auto flex h-4 w-4 items-center justify-center font-mono text-xs">
                        {facets.get(option.id)}
                      </span>
                    )} */}
                  </CommandItem>
                );
              })}
            </CommandGroup>
            {selectedValues.size > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    className="justify-center text-center font-semibold"
                    onSelect={() => {
                      if (column && !Array.isArray(column)) {
                        column.setFilterValue(undefined);
                      }
                      onChangeValue([]);
                    }}
                  >
                    フィルターをクリア
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

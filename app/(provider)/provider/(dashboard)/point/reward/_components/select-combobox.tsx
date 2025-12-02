"use client";

import { Button } from "@/core/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/core/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import { cn } from "@/core/lib/utils";
import type { FieldComboboxProperty } from "@/core/types/fields";
import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";

/**
 * 加盟店や店舗の選択に利用するコンボボックスコンポーネント
 */
export function SelectCombobox({
  options,
  value,
  defaultName,
  onChangeValue,
  name,
  emptyText,
}: Parameters<FieldComboboxProperty["combobox"]>[number] & {
  emptyText: string;
}) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedOption = options?.find((option) => option.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          name={name}
          id={name}
          // biome-ignore lint/a11y/useSemanticElements: <explanation>
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          {selectedOption?.name ?? defaultName ?? "選択してください"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput
            placeholder="検索..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandEmpty>{emptyText}</CommandEmpty>
          <CommandGroup className="max-h-60 overflow-auto">
            {options
              ?.filter((option) =>
                option.name.toLowerCase().includes(searchQuery.toLowerCase()),
              )
              .map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.name}
                  onSelect={() => {
                    onChangeValue(option.id);
                    setSearchQuery(""); // 検索クエリをクリア
                    setOpen(false); // ポップオーバーを閉じる
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {option.name}
                </CommandItem>
              ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

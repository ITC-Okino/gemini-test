"use client";

import { ChevronDown } from "lucide-react";
import React from "react";

import { Button } from "@/core/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/core/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";

type Props = {
  disabled?: boolean;
  csvUploadButton?: React.ReactNode;
  csvDownloadButton?: React.ReactNode;
};
/**
 * [概要]
 * CSVアップロード、ダウンロードのドロップダウンメニューを表示する
 */
export default function CsvMenu(props: Props) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          aria-expanded={open}
          className="justify-between"
          disabled={props.disabled}
          // biome-ignore lint/a11y/useSemanticElements: <explanation>
          role="combobox"
          variant="outline"
        >
          CSV
          <ChevronDown className="ml-2 size-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command>
          {/* <CommandInput placeholder="Search framework..." /> */}
          {/* <CommandEmpty>No framework found.</CommandEmpty> */}
          <CommandList>
            <CommandGroup>
              {props.csvUploadButton && (
                <CommandItem
                  key="csv-upload"
                  onSelect={() => {
                    // メニューをクローズしてしまうと、このメニューを軸に起動しているSheetが閉じてしまうため、
                    // ここではクローズしない。
                    // setOpen(false);
                  }}
                >
                  {props.csvUploadButton}
                </CommandItem>
              )}
              {props.csvDownloadButton && (
                <CommandItem
                  key="csv-download"
                  onSelect={() => {
                    setOpen(false);
                  }}
                >
                  {props.csvDownloadButton}
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

"use client";

import type { FieldProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { Check, ChevronsUpDown, PlusIcon } from "lucide-react";
import React from "react";
import { useFormContext } from "react-hook-form";
import type { Bank, ZenginCode } from "zengin-code";

import { Button } from "@/core/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/core/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/core/components/ui/popover";
import { cn } from "@/core/lib/utils";
import { placeholders } from "@/core/lib/utils/placeholders";
import FormField from "../../form-field";

type Props = {
  mode: FormMode;
  name: string;
  property: FieldProperty;
  zenginCode: ZenginCode;
};

/**
 * [概要]
 * 銀行コード検索コンボボックス
 */
export default function BankCodeCombobox({
  name,
  mode,
  property,
  zenginCode,
}: Props) {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();
  const banks = React.useMemo(() => Object.values(zenginCode), [zenginCode]);

  const value = watch(name);
  const bankName = zenginCode[value]?.name ?? "該当なし";
  const [open, setOpen] = React.useState(false);

  const [search, setSearch] = React.useState("");
  const [options, setOptions] = React.useState<Bank[]>([]);
  // 追加する銀行コード
  const [addNew, setAddNew] = React.useState<string>();
  const error = errors && get(errors, name);

  // キーワード変更でフィルタリング
  React.useEffect(() => {
    if (search && search.length > 0) {
      const filtered =
        banks?.filter(
          (option) =>
            option.name.includes(search) ||
            option.kana.includes(search) ||
            option.code.includes(search),
        ) ?? [];
      setOptions(filtered);
      if (filtered.length === 0) {
        if (Number.isInteger(Number(search))) {
          setAddNew(search);
        }
      }
    } else {
      setOptions([]);
      setAddNew(undefined);
    }
  }, [banks, search]);

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      {mode === "display" ? (
        <div>{`${bankName} (${value})`}</div>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              // aria-expanded={open}
              className="w-[300px] justify-between text-start"
              data-testid={`${name}-trigger`}
              id={name}
              name={name}
              // biome-ignore lint/a11y/useSemanticElements: <explanation>
              role="combobox"
              variant="outline"
            >
              {value ? (
                <span className="line-clamp-1 font-normal">{`${bankName} (${value})`}</span>
              ) : (
                <span className="line-clamp-1 font-normal text-muted-foreground">
                  銀行を検索...
                </span>
              )}
              <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[300px] p-0">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder={placeholders.bankCodeOrName}
                value={search}
                onValueChange={setSearch}
              />
              <CommandList>
                <CommandEmpty>登録されていません</CommandEmpty>
                {options.map((option) => (
                  <CommandItem
                    key={option.code}
                    value={option.code}
                    onSelect={(currentValue) => {
                      setValue(name, currentValue);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 size-4",
                        value === option.code ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {option.name} ({option.code})
                  </CommandItem>
                ))}
              </CommandList>
              {addNew && (
                <Button
                  className="justify-start rounded-none"
                  size="default"
                  variant="ghost"
                  onClick={(e) => {
                    setValue(name, addNew);
                    e.preventDefault();
                  }}
                >
                  <PlusIcon className="mr-2 size-4" />
                  該当なし ({addNew})
                </Button>
              )}
            </Command>
          </PopoverContent>
        </Popover>
      )}
    </FormField>
  );
}

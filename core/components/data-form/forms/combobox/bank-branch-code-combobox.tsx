"use client";

import type { FieldProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import { Check, ChevronsUpDown, PlusIcon } from "lucide-react";
import React from "react";
import { useFormContext } from "react-hook-form";
import type { ZenginCode } from "zengin-code";
import type { Branch } from "zengin-code";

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
  bankCodeName: string; // 銀行コードのformの名前
  branchCodeName: string; // 銀行支店コードのformの名前
  property: FieldProperty;
  zenginCode: ZenginCode;
};

/**
 * [概要]
 * 銀行支店コード検索コンボボックス
 */
export default function BankBranchCodeCombobox({
  bankCodeName,
  branchCodeName,
  mode,
  property,
  zenginCode,
}: Props) {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();
  const bankCode = watch(bankCodeName);
  const branchCode = watch(branchCodeName);
  const [open, setOpen] = React.useState(false);
  const branchOptions = React.useMemo(
    () =>
      bankCode
        ? (Object.values(zenginCode[bankCode]?.branches ?? {}) ?? [])
        : [],
    [bankCode, zenginCode],
  );
  const branchDisplay = React.useMemo(
    () =>
      `${zenginCode[bankCode]?.branches[branchCode]?.name ?? "該当なし"} (${
        branchCode ?? ""
      })`,
    [bankCode, branchCode, zenginCode],
  );

  const [search, setSearch] = React.useState("");
  const [options, setOptions] = React.useState<Branch[]>([]);
  // 追加する銀行支店コード
  const [addNew, setAddNew] = React.useState<string>();
  const error = errors && get(errors, branchCodeName);

  // キーワード変更でフィルタリング
  React.useEffect(() => {
    if (search && search.length > 0) {
      const filtered =
        branchOptions?.filter(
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
  }, [search, branchOptions]);

  return (
    <FormField
      data-testid={`${branchCodeName}-trigger`}
      error={error?.message?.toString()}
      mode={mode}
      name={branchCodeName}
      property={property}
    >
      {mode === "display" ? (
        <div>{branchDisplay}</div>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              // aria-expanded={open}
              className="w-[300px] justify-between text-start"
              data-testid={`${branchCodeName}-trigger`}
              disabled={!bankCode} // 先に銀行コードを入力する必要がある。
              id={branchCodeName}
              name={branchCodeName}
              // biome-ignore lint/a11y/useSemanticElements: <explanation>
              role="combobox"
              variant="outline"
            >
              {branchCode ? (
                <span className="line-clamp-1 font-normal">{`${branchDisplay}`}</span>
              ) : (
                <span className="line-clamp-1 font-normal text-muted-foreground">
                  支店を検索...
                </span>
              )}
              <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[300px] p-0">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder={placeholders.branchCodeOrName}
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
                      setValue(branchCodeName, currentValue);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 size-4",
                        branchCode === option.code
                          ? "opacity-100"
                          : "opacity-0",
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
                    setValue(branchCodeName, addNew);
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

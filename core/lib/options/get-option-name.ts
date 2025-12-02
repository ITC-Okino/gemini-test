import type { SelectOption } from "@/core/types/fields";

/**
 * オプションのIDから名前を引く
 */
export function getOptionName(props: { options: SelectOption[]; id: string }) {
  return props.options.find((each) => each.id === props.id)?.name;
}

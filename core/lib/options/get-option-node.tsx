import type { SelectOption } from "@/core/types/fields";

/**
 * オプションのIDから表示用のNodeを引く
 */
export function getOptionNode(props: { options: SelectOption[]; id: string }) {
  return props.options.find((each) => each.id === props.id)?.node;
}

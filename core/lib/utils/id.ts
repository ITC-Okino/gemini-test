import { DateTime } from "@/core/lib/date/date";
import { createId, init } from "@paralleldrive/cuid2";

// get unique id
export function getId() {
  return createId();
}

// デフォルトは5文字。長さを指定することもできる
export function getShortId(length?: number) {
  const cuid = init({ length: length ?? 5 });
  return cuid();
}

export function getShortIdWithDate(length?: number) {
  return `${DateTime.now().toFormat("yyyyMMdd")}-${getShortId(length)}`;
}

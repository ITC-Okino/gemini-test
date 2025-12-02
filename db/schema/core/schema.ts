import { getId } from "@/core/lib/utils/id";
import { integer, text } from "drizzle-orm/sqlite-core";

export const commonSchemaWithoutId = {
  /** 作成日時 */
  createdAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),

  /** 更新日時 */
  updatedAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
};

export const commonSchema = {
  id: text()
    .primaryKey()
    .$defaultFn(() => getId()),
  ...commonSchemaWithoutId,
};

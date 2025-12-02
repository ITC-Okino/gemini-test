import { type SafeParseResult, flatten } from "valibot";

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export function convertCsvErrorMessage(result: SafeParseResult<any>) {
  if (!result.success) {
    const flatErrors = flatten(result.issues);
    const nested = flatErrors.nested;

    if (nested) {
      const keys = Object.keys(nested);
      const messages = keys.map((key) => {
        //@ts-ignore
        return `${key}: ${nested[key].join(", ")}`;
      });
      return messages;
    }
  }
}

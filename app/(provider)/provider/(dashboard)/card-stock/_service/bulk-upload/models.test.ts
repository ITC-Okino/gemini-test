import { safeParse } from "valibot";
import { expect, it } from "vitest";
import {
  ProviderCardStockBulkUploadModel,
  type ProviderCardStockBulkUploadModelType,
} from "./models";

it("Basic Test", async () => {
  // 成功
  const data: ProviderCardStockBulkUploadModelType = [
    {
      cardNo: "8000000000000000",
      pinCode: "123456",
    },
    {
      cardNo: "8888888888888888",
      pinCode: "123456",
    },
  ];
  const parsed = safeParse(ProviderCardStockBulkUploadModel, data);
  expect(parsed.success).toBe(true);

  // 8始まりではない
  const data2: ProviderCardStockBulkUploadModelType = [
    {
      cardNo: "800000000000000",
      pinCode: "123456",
    },
    {
      cardNo: "9888888888888888",
      pinCode: "123456",
    },
  ];
  const parsed2 = safeParse(ProviderCardStockBulkUploadModel, data2);
  expect(parsed2.success).toBe(false);
});

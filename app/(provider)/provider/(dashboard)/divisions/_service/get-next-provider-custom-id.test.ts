import { db, providerDivisions } from "@/db";
import { count } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getNextProviderDivisionCustomId } from "./get-next-provider-custom-id";

describe("getNextMerchantCustomId", () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("部門が存在する場合、次の連番のIDを返すこと", async () => {
    const [countResult] = await db
      .select({
        totalCount: count(),
      })
      .from(providerDivisions);

    const result = await getNextProviderDivisionCustomId();
    expect(result).toBe(
      `div_${(countResult.totalCount + 1).toString().padStart(10, "0")}`,
    );
  });

  it("DBエラー時、nullを返すこと", async () => {
    // DBのselectメソッドをモックしてエラーを発生させる
    vi.spyOn(db, "select").mockImplementationOnce(() => {
      throw new Error("DB error");
    });

    const result = await getNextProviderDivisionCustomId();
    expect(result).toBeNull();
  });
});

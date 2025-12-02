import { db, merchants } from "@/db";
import { count } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getNextMerchantCustomId } from "./get-next-merchant-custom-id";

describe("getNextMerchantCustomId", () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店が存在する場合、次の連番のIDを返すこと", async () => {
    const [countResult] = await db
      .select({
        totalCount: count(),
      })
      .from(merchants);

    const result = await getNextMerchantCustomId();
    expect(result).toBe(
      `cus_${(countResult.totalCount + 1).toString().padStart(10, "0")}`,
    );
  });

  it("DBエラー時、nullを返すこと", async () => {
    // DBのselectメソッドをモックしてエラーを発生させる
    vi.spyOn(db, "select").mockImplementationOnce(() => {
      throw new Error("DB error");
    });

    const result = await getNextMerchantCustomId();
    expect(result).toBeNull();
  });
});

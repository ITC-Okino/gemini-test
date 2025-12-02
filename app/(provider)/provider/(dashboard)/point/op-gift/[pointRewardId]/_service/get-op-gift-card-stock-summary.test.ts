import { generateTestOPGiftCardStocks } from "@/tests/generators/generate-test-op-gift-card-stock";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { describe, expect, it } from "vitest";
import { getOPGiftCardStockSummary } from "./get-op-gift-card-stock-summary";

describe("getOPGiftCardStockSummary", { sequential: true }, async () => {
  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  it("正常に在庫サマリーが取得できる", async () => {
    // テスト用の在庫を作成（5枚中2枚がactivated）
    await generateTestOPGiftCardStocks(3, (index) => ({
      pointRewardId: testReward.id,
      giftCode: `SUM1${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));
    await generateTestOPGiftCardStocks(2, (index) => ({
      pointRewardId: testReward.id,
      giftCode: `SUM2${index.toString().padStart(4, "0")}`,
      activated: true,
      deleted: false,
    }));

    const result = await getOPGiftCardStockSummary(testReward.id);

    expect(result.total).toBe(5);
    expect(result.available).toBe(3);
    expect(result.used).toBe(2);
  });

  it("deletedされた在庫はカウントされない", async () => {
    const rewardForDeleted = await generateTestPointReward({
      category: "OP_GIFT",
    });

    // 削除された在庫を作成
    await generateTestOPGiftCardStocks(3, (index) => ({
      pointRewardId: rewardForDeleted.id,
      giftCode: `DSUM${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: true,
    }));
    // 有効な在庫を作成
    await generateTestOPGiftCardStocks(2, (index) => ({
      pointRewardId: rewardForDeleted.id,
      giftCode: `VSUM${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));

    const result = await getOPGiftCardStockSummary(rewardForDeleted.id);

    expect(result.total).toBe(2);
    expect(result.available).toBe(2);
    expect(result.used).toBe(0);
  });

  it("在庫がない場合、全て0が返る", async () => {
    const emptyReward = await generateTestPointReward({
      category: "OP_GIFT",
    });

    const result = await getOPGiftCardStockSummary(emptyReward.id);

    expect(result.total).toBe(0);
    expect(result.available).toBe(0);
    expect(result.used).toBe(0);
  });

  it("全て使用済みの場合、availableが0になる", async () => {
    const allUsedReward = await generateTestPointReward({
      category: "OP_GIFT",
    });

    await generateTestOPGiftCardStocks(5, (index) => ({
      pointRewardId: allUsedReward.id,
      giftCode: `USED${index.toString().padStart(4, "0")}`,
      activated: true,
      deleted: false,
    }));

    const result = await getOPGiftCardStockSummary(allUsedReward.id);

    expect(result.total).toBe(5);
    expect(result.available).toBe(0);
    expect(result.used).toBe(5);
  });
});

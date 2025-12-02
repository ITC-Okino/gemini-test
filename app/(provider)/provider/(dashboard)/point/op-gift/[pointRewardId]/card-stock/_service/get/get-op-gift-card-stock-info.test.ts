import { opGiftConfig } from "@/app/_config/op-gift/config";
import { db, pointRewardOPGiftAlerts } from "@/db";
import { generateTestOPGiftCardStocks } from "@/tests/generators/generate-test-op-gift-card-stock";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getOPGiftCardStockInfo } from "./get-op-gift-card-stock-info";

describe("getOPGiftCardStockInfo", { sequential: true }, async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に在庫情報が取得できる", async () => {
    mockCheckCurrentUser(testUser);

    // テスト用の在庫を作成（5枚中2枚がactivated）
    await generateTestOPGiftCardStocks(3, (index) => ({
      pointRewardId: testReward.id,
      giftCode: `INFO${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));
    await generateTestOPGiftCardStocks(2, (index) => ({
      pointRewardId: testReward.id,
      giftCode: `ACTV${index.toString().padStart(4, "0")}`,
      activated: true,
      deleted: false,
    }));

    const result = await getOPGiftCardStockInfo(testReward.id);

    expect(result.total).toBe(5);
    expect(result.activated).toBe(2);
    expect(result.stock).toBe(3);
    expect(result.alert).toBe(opGiftConfig.defaultStockAlertThreshold);
  });

  it("deletedされた在庫はカウントされない", async () => {
    mockCheckCurrentUser(testUser);

    const rewardForDeleted = await generateTestPointReward({
      category: "OP_GIFT",
    });

    // 削除された在庫を作成
    await generateTestOPGiftCardStocks(3, (index) => ({
      pointRewardId: rewardForDeleted.id,
      giftCode: `DEL${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: true,
    }));
    // 有効な在庫を作成
    await generateTestOPGiftCardStocks(2, (index) => ({
      pointRewardId: rewardForDeleted.id,
      giftCode: `VAL${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));

    const result = await getOPGiftCardStockInfo(rewardForDeleted.id);

    expect(result.total).toBe(2); // deletedは除外
    expect(result.stock).toBe(2);
  });

  it("カスタムアラート閾値が設定されている場合、その値が返る", async () => {
    mockCheckCurrentUser(testUser);

    const rewardWithAlert = await generateTestPointReward({
      category: "OP_GIFT",
    });

    // カスタムアラート設定を作成
    await db.insert(pointRewardOPGiftAlerts).values({
      pointRewardId: rewardWithAlert.id,
      alertThreshold: 500,
    });

    const result = await getOPGiftCardStockInfo(rewardWithAlert.id);

    expect(result.alert).toBe(500);
  });

  it("在庫がない場合、全て0が返る", async () => {
    mockCheckCurrentUser(testUser);

    const emptyReward = await generateTestPointReward({
      category: "OP_GIFT",
    });

    const result = await getOPGiftCardStockInfo(emptyReward.id);

    expect(result.total).toBe(0);
    expect(result.activated).toBe(0);
    expect(result.stock).toBe(0);
  });
});

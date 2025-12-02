import { db, pointRewardOPGiftAlerts } from "@/db";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { setOPGiftCardStockAlertAction } from "./set-card-stock-alert-action";

describe("setOPGiftCardStockAlertAction", { sequential: true }, async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にアラート設定が新規作成される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await setOPGiftCardStockAlertAction({
      data: {
        pointRewardId: testReward.id,
        alertThreshold: 500,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // DBに保存されたことを確認
    const alert = await db
      .select()
      .from(pointRewardOPGiftAlerts)
      .where(eq(pointRewardOPGiftAlerts.pointRewardId, testReward.id))
      .get();

    expect(alert).toBeDefined();
    expect(alert?.alertThreshold).toBe(500);
  });

  it("正常にアラート設定が更新される", async () => {
    mockCheckCurrentUser(testUser);

    // 既存のアラート設定を使用（前のテストで作成済み）
    const result = await setOPGiftCardStockAlertAction({
      data: {
        pointRewardId: testReward.id,
        alertThreshold: 1000,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // DBが更新されたことを確認
    const alert = await db
      .select()
      .from(pointRewardOPGiftAlerts)
      .where(eq(pointRewardOPGiftAlerts.pointRewardId, testReward.id))
      .get();

    expect(alert).toBeDefined();
    expect(alert?.alertThreshold).toBe(1000);
  });

  it("成功時に固定の名前が返される", async () => {
    mockCheckCurrentUser(testUser);

    const newReward = await generateTestPointReward({
      category: "OP_GIFT",
    });

    const result = await setOPGiftCardStockAlertAction({
      data: {
        pointRewardId: newReward.id,
        alertThreshold: 200,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(result.data.name).toBe("残りギフトコード数のアラート設定");
  });
});

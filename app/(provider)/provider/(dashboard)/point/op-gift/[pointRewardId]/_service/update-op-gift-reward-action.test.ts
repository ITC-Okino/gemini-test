import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateOPGiftRewardModelType } from "../../new/_service/create-op-gift-reward-models";
import { updateOPGiftRewardAction } from "./update-op-gift-reward-action";

describe("updateOPGiftRewardAction", { sequential: true }, async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にOPギフト商品が更新される（画像指定なしで既存の画像が保持される）", async () => {
    mockCheckCurrentUser(testUser);

    // 更新前の画像を取得
    const [beforeReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);
    const originalImage = beforeReward.image;

    const newName = `更新OPギフト100${getId()}`;
    const newRequiredPoint = 150;
    const newRewardEndAt = new Date("2026-12-31");

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      name: newName,
      requiredPoint: newRequiredPoint,
      rewardEndAt: newRewardEndAt,
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.name).toBe(newName);
    expect(updatedReward.image).toBe(originalImage); // 既存の画像が保持される
    expect(updatedReward.requiredPoint).toBe(newRequiredPoint);
    expect(updatedReward.rewardEndAt).toStrictEqual(newRewardEndAt);
    expect(updatedReward.updatedAt.getTime()).toBeGreaterThan(
      testReward.updatedAt.getTime(),
    );
  });

  it("正常にOPギフト商品が更新される（画像を変更）", async () => {
    mockCheckCurrentUser(testUser);

    const customImageUrl = "https://example.com/updated-op-gift.png";

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      image: customImageUrl,
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.image).toBe(customImageUrl); // カスタム画像に更新
  });

  it("加盟店ユーザーはOPギフト商品を更新できない", async () => {
    const testMerchant = await generateTestMerchant();
    const merchantUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(merchantUser);

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      name: `更新商品${getId()}`,
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
  });

  it("正常にOPギフト商品が更新される（部分更新）", async () => {
    mockCheckCurrentUser(testUser);

    // 更新前の画像を取得
    const [beforeReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);
    const originalImage = beforeReward.image;

    const newName = `更新OPギフト${getId()}`;
    const newPoint = 200;

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      name: newName,
      requiredPoint: newPoint,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }

    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.name).toBe(newName);
    expect(updatedReward.requiredPoint).toBe(newPoint);
    expect(updatedReward.image).toBe(originalImage); // 既存の画像が保持される
  });

  it("商品名が100文字を超える場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      //@ts-ignore
      name: "a".repeat(101),
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });

  it("必須ポイント数が0以下の場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      //@ts-ignore
      name: "更新商品",
      requiredPoint: 0,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });

  it("交換終了日が過去の日付でも更新される", async () => {
    mockCheckCurrentUser(testUser);

    const testData: UpdateOPGiftRewardModelType = {
      id: testReward.id,
      name: "過去の日付で更新",
      requiredPoint: 100,
      rewardEndAt: new Date("2020-01-01"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }

    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.name).toBe(testData.name);
    expect(updatedReward.rewardEndAt).toStrictEqual(testData.rewardEndAt);
  });

  it("存在しないIDで更新しようとした場合、エラーが返ること", async () => {
    mockCheckCurrentUser(testUser);

    const testData: UpdateOPGiftRewardModelType = {
      id: "存在しないID",
      name: "更新商品",
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("OP_GIFT以外のカテゴリの商品を更新しようとした場合、エラーが返ること", async () => {
    mockCheckCurrentUser(testUser);

    // PRODUCTカテゴリの商品を作成
    const productReward = await generateTestPointReward({
      category: "PRODUCT",
    });

    const testData: UpdateOPGiftRewardModelType = {
      id: productReward.id,
      name: "更新商品",
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await updateOPGiftRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

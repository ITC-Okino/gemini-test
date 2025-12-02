import { db, pointRewards } from "@/db";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { toggleOPGiftRewardPublishAction } from "./toggle-op-gift-reward-publish-action";

describe("toggleOPGiftRewardPublishAction", { sequential: true }, async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
    status: "INACTIVE",
  });

  const nonOPGiftReward = await generateTestPointReward({
    category: "PRODUCT",
    status: "INACTIVE",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にOPギフト商品が公開される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await toggleOPGiftRewardPublishAction({
      data: {
        id: testReward.id,
        published: true,
      },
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
    expect(updatedReward.status).toBe("ACTIVE");
  });

  it("正常にOPギフト商品が非公開にされる", async () => {
    mockCheckCurrentUser(testUser);

    // 別のテスト報酬を作成
    const testRewardForUnpublish = await generateTestPointReward({
      category: "OP_GIFT",
      status: "ACTIVE",
    });

    const result = await toggleOPGiftRewardPublishAction({
      data: {
        id: testRewardForUnpublish.id,
        published: false,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testRewardForUnpublish.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.status).toBe("INACTIVE");
  });

  it("OP_GIFT以外のカテゴリの商品はエラーになる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await toggleOPGiftRewardPublishAction({
      data: {
        id: nonOPGiftReward.id,
        published: true,
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
  });

  it("存在しないIDの場合はエラーになる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await toggleOPGiftRewardPublishAction({
      data: {
        id: "non-existent-id",
        published: true,
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
  });

  it("商品名が返される", async () => {
    mockCheckCurrentUser(testUser);

    const testRewardWithName = await generateTestPointReward({
      category: "OP_GIFT",
      name: "テスト商品名",
      status: "INACTIVE",
    });

    const result = await toggleOPGiftRewardPublishAction({
      data: {
        id: testRewardWithName.id,
        published: true,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(result.data?.name).toBe("テスト商品名");
  });
});

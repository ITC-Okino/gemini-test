import { opGiftConfig } from "@/app/_config/op-gift/config";
import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createOPGiftRewardAction } from "./create-op-gift-reward-action";
import type { CreateOPGiftRewardModelType } from "./create-op-gift-reward-models";

describe("createOPGiftRewardAction", { sequential: true }, async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にOPギフト商品が作成される（画像未指定でデフォルト画像が使用される）", async () => {
    mockCheckCurrentUser(testUser);

    const testData: CreateOPGiftRewardModelType = {
      name: `OPギフト100ポイント${getId()}`,
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await createOPGiftRewardAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    const [savedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, result.data!.id))
      .limit(1);

    expect(savedReward).toBeDefined();
    expect(savedReward.name).toBe(testData.name);
    expect(savedReward.image).toBe(opGiftConfig.defaultImage); // デフォルト画像
    expect(savedReward.requiredPoint).toBe(testData.requiredPoint);
    expect(savedReward.category).toBe("OP_GIFT");
    expect(savedReward.status).toBe("INACTIVE");
    expect(savedReward.description).toBe("");
    expect(savedReward.rewardEndAt).toStrictEqual(testData.rewardEndAt);
  });

  it("正常にOPギフト商品が作成される（カスタム画像を指定）", async () => {
    mockCheckCurrentUser(testUser);

    const customImageUrl = "https://example.com/custom-op-gift.png";
    const testData: CreateOPGiftRewardModelType = {
      name: `OPギフトカスタム画像${getId()}`,
      image: customImageUrl,
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await createOPGiftRewardAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    const [savedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, result.data!.id))
      .limit(1);

    expect(savedReward).toBeDefined();
    expect(savedReward.image).toBe(customImageUrl); // カスタム画像
  });

  it("初期ステータスがINACTIVEであることを確認", async () => {
    mockCheckCurrentUser(testUser);

    const testData: CreateOPGiftRewardModelType = {
      name: `OPギフト500ポイント${getId()}`,
      requiredPoint: 500,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await createOPGiftRewardAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    const [savedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, result.data!.id))
      .limit(1);

    expect(savedReward.status).toBe("INACTIVE");
  });

  it("加盟店ユーザーはOPギフト商品を作成できない", async () => {
    const testMerchant = await generateTestMerchant();
    const merchantUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(merchantUser);

    const testData: CreateOPGiftRewardModelType = {
      name: `OPギフト商品${getId()}`,
      requiredPoint: 100,
      rewardEndAt: new Date("2025-12-31"),
    };

    const result = await createOPGiftRewardAction({ data: testData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("商品名が空の場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await createOPGiftRewardAction({
      data: {
        //@ts-ignore
        name: "",
        requiredPoint: 100,
        rewardEndAt: new Date("2025-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause.title).toBeDefined();
  });

  it("商品名が100文字を超える場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await createOPGiftRewardAction({
      data: {
        //@ts-ignore
        name: "a".repeat(101),
        requiredPoint: 100,
        rewardEndAt: new Date("2025-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });

  it("必須ポイント数が0以下の場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await createOPGiftRewardAction({
      data: {
        //@ts-ignore
        name: "OPギフト商品",
        requiredPoint: 0,
        rewardEndAt: new Date("2025-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });

  // TODO: Valibot スキーマで小数値のバリデーション追加時に有効化
  it.skip("必須ポイント数が小数の場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await createOPGiftRewardAction({
      data: {
        //@ts-ignore
        name: "OPギフト商品",
        requiredPoint: 100.5,
        rewardEndAt: new Date("2025-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });

  // TODO: 交換終了日のバリデーション実装時に有効化
  // 現在は過去の日付でも作成可能（更新時のステータス計算で EXPIRED となる）
  it.skip("交換終了日が過去の日付の場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await createOPGiftRewardAction({
      data: {
        //@ts-ignore
        name: "OPギフト商品",
        requiredPoint: 100,
        rewardEndAt: new Date("2020-01-01"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await createOPGiftRewardAction({
      //@ts-ignore
      data: {
        name: "OPギフト商品",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
  });
});

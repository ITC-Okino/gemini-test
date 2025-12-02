import { opGiftConfig } from "@/app/_config/op-gift/config";
import { db, pointRewardOPGift, pointRewardOPGiftCardStocks } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listOPGiftRewards } from "./list-op-gift-rewards";

describe("listOPGiftRewards", { sequential: true }, async () => {
  // テストユーザーを生成
  const testUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用加盟店を生成
  const testMerchant = await generateTestMerchant();

  // INACTIVE 状態のテスト報酬
  const testRewardInactive = await generateTestPointReward({
    name: "OPギフト100",
    category: "OP_GIFT",
    status: "INACTIVE",
  });

  // ACTIVE 状態で在庫あり
  const testRewardActiveWithStock = await generateTestPointReward({
    name: "OPギフト500",
    category: "OP_GIFT",
    status: "ACTIVE",
  });

  // ACTIVE 状態で在庫なし
  const testRewardActiveNoStock = await generateTestPointReward({
    name: "OPギフト1000",
    category: "OP_GIFT",
    status: "ACTIVE",
  });

  // 別のカテゴリ
  const testRewardCoupon = await generateTestPointReward({
    name: "別の交換商品",
    category: "COUPON",
    merchantId: testMerchant.id,
  });

  // testRewardActiveWithStock に在庫を追加
  await db.insert(pointRewardOPGiftCardStocks).values([
    {
      pointRewardId: testRewardActiveWithStock.id,
      giftCode: "STOCK0001",
      activated: false,
      deleted: false,
    },
    {
      pointRewardId: testRewardActiveWithStock.id,
      giftCode: "STOCK0002",
      activated: false,
      deleted: false,
    },
  ]);

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にOPギフト商品一覧が取得できる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    expect(result.opGiftRewards).toBeDefined();
    expect(result.count).toBeGreaterThanOrEqual(3);
    const foundInactive = result.opGiftRewards.find(
      (r) => r.id === testRewardInactive.id,
    );
    const foundActive = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(foundInactive).toBeDefined();
    expect(foundActive).toBeDefined();
  });

  it("searchでフィルタリングできる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
      filter: {
        search: "100",
      },
    });

    expect(result.opGiftRewards).toBeDefined();
    const filtered = result.opGiftRewards.find(
      (r) => r.id === testRewardInactive.id,
    );
    expect(filtered).toBeDefined();
    expect(filtered?.name).toContain("100");

    const notFound = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(notFound).toBeUndefined();
  });

  it("status=INACTIVEでフィルタリングできる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
      filter: {
        status: ["INACTIVE"],
      },
    });

    expect(result.opGiftRewards).toBeDefined();
    expect(result.opGiftRewards.every((r) => r.status === "INACTIVE")).toBe(
      true,
    );
    const found = result.opGiftRewards.find(
      (r) => r.id === testRewardInactive.id,
    );
    expect(found).toBeDefined();
  });

  it("status=ACTIVEでフィルタリングすると在庫がある商品のみ取得される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
      filter: {
        status: ["ACTIVE"],
      },
    });

    expect(result.opGiftRewards).toBeDefined();
    // 在庫がある場合のみ取得
    const withStock = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(withStock).toBeDefined();

    // 在庫がない場合は取得されない
    const noStock = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveNoStock.id,
    );
    expect(noStock).toBeUndefined();
  });

  it("複数のstatusでフィルタリングできる（OR条件）", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
      filter: {
        status: ["ACTIVE", "INACTIVE"],
      },
    });

    expect(result.opGiftRewards).toBeDefined();

    // ACTIVE の商品が含まれる
    const activeReward = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(activeReward).toBeDefined();
    expect(activeReward?.status).toBe("ACTIVE");

    // INACTIVE の商品が含まれる
    const inactiveReward = result.opGiftRewards.find(
      (r) => r.id === testRewardInactive.id,
    );
    expect(inactiveReward).toBeDefined();
    expect(inactiveReward?.status).toBe("INACTIVE");

    // 全ての結果が ACTIVE または INACTIVE
    expect(
      result.opGiftRewards.every((r) =>
        ["ACTIVE", "INACTIVE"].includes(r.status),
      ),
    ).toBe(true);
  });

  it("ページネーションが正しく動作する", async () => {
    mockCheckCurrentUser(testUser);

    const resultPage1 = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    mockCheckCurrentUser(testUser);

    const resultPage2 = await listOPGiftRewards({
      page: 1,
      pageSize: 10,
    });

    expect(resultPage1.opGiftRewards.length).toBeLessThanOrEqual(10);
    expect(resultPage2.opGiftRewards.length).toBeLessThanOrEqual(10);
    if (
      resultPage1.opGiftRewards.length > 0 &&
      resultPage2.opGiftRewards.length > 0
    ) {
      expect(resultPage1.opGiftRewards[0].id).not.toBe(
        resultPage2.opGiftRewards[0].id,
      );
    }
  });

  it("コード残数が正しく集計される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    const reward = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(reward).toBeDefined();
    expect(reward?.availableGiftCodeCount).toBe(2);
  });

  it("申込件数が正しく集計される", async () => {
    mockCheckCurrentUser(testUser);

    await db.insert(pointRewardOPGift).values([
      {
        pointRewardId: testRewardActiveWithStock.id,
        giftCode: "APPLIED0001",
        expiresAt: new Date("2025-12-31"),
        expirationLabel: opGiftConfig.expirationLabel,
      },
      {
        pointRewardId: testRewardActiveWithStock.id,
        giftCode: "APPLIED0002",
        expiresAt: new Date("2025-12-31"),
        expirationLabel: opGiftConfig.expirationLabel,
      },
    ]);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    const reward = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(reward).toBeDefined();
    expect(reward?.applicationCount).toBe(2);
  });

  it("statusが正しく計算される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    const rewardInactive = result.opGiftRewards.find(
      (r) => r.id === testRewardInactive.id,
    );
    expect(rewardInactive).toBeDefined();
    expect(rewardInactive?.status).toBe("INACTIVE");

    const rewardActive = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(rewardActive).toBeDefined();
    expect(rewardActive?.status).toBe("ACTIVE");
  });

  it("コード在庫が0件の場合はstatusがINACTIVEになる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    const reward = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveNoStock.id,
    );
    expect(reward).toBeDefined();
    expect(reward?.availableGiftCodeCount).toBe(0);
    expect(reward?.status).toBe("INACTIVE");
  });

  it("交換終了日が過去の場合はstatusがEXPIREDになる", async () => {
    mockCheckCurrentUser(testUser);

    const pastDate = new Date("2020-01-01");
    const testRewardExpired = await generateTestPointReward({
      category: "OP_GIFT",
      status: "ACTIVE",
      rewardEndAt: pastDate,
    });

    await db.insert(pointRewardOPGiftCardStocks).values({
      pointRewardId: testRewardExpired.id,
      giftCode: "EXPIRED0001",
      activated: false,
      deleted: false,
    });

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    const reward = result.opGiftRewards.find(
      (r) => r.id === testRewardExpired.id,
    );
    expect(reward).toBeDefined();
    expect(reward?.status).toBe("EXPIRED");
  });

  it("status=EXPIREDでフィルタリングできる", async () => {
    mockCheckCurrentUser(testUser);

    const pastDate = new Date("2020-01-01");
    const testRewardExpired = await generateTestPointReward({
      category: "OP_GIFT",
      status: "ACTIVE",
      rewardEndAt: pastDate,
    });

    await db.insert(pointRewardOPGiftCardStocks).values({
      pointRewardId: testRewardExpired.id,
      giftCode: "EXPIRED0002",
      activated: false,
      deleted: false,
    });

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
      filter: {
        status: ["EXPIRED"],
      },
    });

    expect(result.opGiftRewards).toBeDefined();

    // EXPIRED の商品が含まれる
    const expiredReward = result.opGiftRewards.find(
      (r) => r.id === testRewardExpired.id,
    );
    expect(expiredReward).toBeDefined();
    expect(expiredReward?.status).toBe("EXPIRED");

    // 全ての結果が EXPIRED
    expect(result.opGiftRewards.every((r) => r.status === "EXPIRED")).toBe(
      true,
    );

    // ACTIVE の商品は含まれない
    const activeReward = result.opGiftRewards.find(
      (r) => r.id === testRewardActiveWithStock.id,
    );
    expect(activeReward).toBeUndefined();
  });

  it("OP_GIFTカテゴリ以外の商品は含まれない", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftRewards({
      page: 0,
      pageSize: 10,
    });

    const couponFound = result.opGiftRewards.find(
      (r) => r.id === testRewardCoupon.id,
    );
    expect(couponFound).toBeUndefined();
  });
});

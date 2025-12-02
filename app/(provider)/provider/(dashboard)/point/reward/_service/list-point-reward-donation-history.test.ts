import { db, payments, pointRewardDonation } from "@/db";
import { PaymentTypeEnum } from "@/db/enum";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointRewardDonationHistory } from "./list-point-reward-donation-history";

describe("listPointRewardDonationHistory", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に寄付履歴一覧が取得できる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.DONATION,
    });

    // テスト用の寄付データを作成
    const [testDonation] = await db
      .insert(pointRewardDonation)
      .values({
        name: "テストユーザー",
      })
      .returning();

    // テスト用の支払いデータを作成
    await db.insert(payments).values({
      userAccountId: testUser.userAccount?.id,
      price: 100,
      type: "POINT_REWARD",
      pointRewardId: testReward.id,
      pointRewardDonationId: testDonation.id,
      status: ProcessStatusEnum.SUCCESS,
      tranAt: new Date(),
    });

    const result = await listPointRewardDonationHistory({
      pointRewardId: testReward.id,
      pageSize: 10,
    });

    expect(result.history.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.history[0]).toMatchObject({
      name: "テストユーザー",
    });
  });

  it("検索条件で寄付履歴が絞り込める", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.DONATION,
    });

    // テスト用の寄付データを作成（検索にヒットするデータ）
    const [testDonation1] = await db
      .insert(pointRewardDonation)
      .values({
        name: "検索テストユーザー",
      })
      .returning();

    // テスト用の寄付データを作成（検索にヒットしないデータ）
    const [testDonation2] = await db
      .insert(pointRewardDonation)
      .values({
        name: "別のユーザー",
      })
      .returning();

    // テスト用の支払いデータを作成
    await db.insert(payments).values([
      {
        userAccountId: testUser.userAccount?.id,
        price: 100,
        type: "POINT_REWARD",
        pointRewardId: testReward.id,
        pointRewardDonationId: testDonation1.id,
        status: ProcessStatusEnum.SUCCESS,
        tranAt: new Date(),
      },
      {
        userAccountId: testUser.userAccount?.id,
        price: 100,
        type: "POINT_REWARD",
        pointRewardId: testReward.id,
        pointRewardDonationId: testDonation2.id,
        status: ProcessStatusEnum.SUCCESS,
        tranAt: new Date(),
      },
    ]);

    const result = await listPointRewardDonationHistory({
      pointRewardId: testReward.id,
      pageSize: 10,
      filter: {
        search: "検索テスト",
      },
    });

    expect(result.history.length).toBe(1);
    expect(result.count).toBe(1);
    expect(result.history[0]).toMatchObject({
      name: "検索テストユーザー",
    });
  });

  it("ページネーションが正しく動作する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.DONATION,
    });

    // テスト用の寄付データを作成（11件）
    const testDonations = await Promise.all(
      Array.from({ length: 11 }, async (_, i) => {
        const [donation] = await db
          .insert(pointRewardDonation)
          .values({
            name: `テストユーザー${i + 1}`,
          })
          .returning();
        return donation;
      }),
    );

    // テスト用の支払いデータを作成
    await db.insert(payments).values(
      testDonations.map((donation) => ({
        userAccountId: testUser.userAccount?.id,
        price: 100,
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: testReward.id,
        pointRewardDonationId: donation.id,
        status: ProcessStatusEnum.SUCCESS,
        tranAt: new Date(),
      })),
    );

    // 1ページ目を取得（10件）
    const result1 = await listPointRewardDonationHistory({
      pointRewardId: testReward.id,
      pageSize: 10,
      page: 0,
    });

    expect(result1.history.length).toBe(10);
    expect(result1.count).toBe(11);

    // 2ページ目を取得（1件）
    const result2 = await listPointRewardDonationHistory({
      pointRewardId: testReward.id,
      pageSize: 10,
      page: 1,
    });

    expect(result2.history.length).toBe(1);
    expect(result2.count).toBe(11);
  });
});

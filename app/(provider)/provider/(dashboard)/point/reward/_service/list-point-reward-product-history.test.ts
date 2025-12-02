import { db, payments, pointRewardShipments, userAccounts } from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointRewardProductHistory } from "./list-point-reward-product-history";

describe("listPointRewardProductHistory", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に商品交換履歴一覧が取得できる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.PRODUCT,
    });

    // テスト用のユーザーアカウントを作成
    const [testUserAccount] = await db
      .insert(userAccounts)
      .values({
        name: "テストユーザー",
        kana: "てすとゆーざー",
        zip: "100-0001",
        prefecture: "東京都",
        city: "千代田区",
        address1: "1-1-1",
        tel: "0120-000-000",
      })
      .returning();

    // テスト用の発送データを作成
    const [testShipment] = await db
      .insert(pointRewardShipments)
      .values({
        name: "テストユーザー",
        zip: "100-0001",
        prefecture: "東京都",
        city: "千代田区",
        address1: "1-1-1",
        shipped: false,
        count: 1,
      })
      .returning();

    // テスト用の支払いデータを作成
    await db.insert(payments).values({
      userAccountId: testUserAccount.id,
      price: 100,
      type: "POINT_REWARD",
      pointRewardId: testReward.id,
      pointRewardShipmentId: testShipment.id,
      status: ProcessStatusEnum.SUCCESS,
      tranAt: new Date(),
    });

    const result = await listPointRewardProductHistory({
      pointRewardId: testReward.id,
      pageSize: 10,
    });

    expect(result.history.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.history[0]).toMatchObject({
      name: "テストユーザー",
      prefecture: "東京都",
      shipped: false,
    });
  });

  it("検索条件で絞り込みができる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await listPointRewardProductHistory({
      pointRewardId: "test-id",
      pageSize: 10,
      filter: {
        search: "存在しない名前",
      },
    });

    expect(result.history.length).toBe(0);
    expect(result.count).toBe(0);
  });

  it("ページサイズが上限を超える場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    await expect(
      listPointRewardProductHistory({
        pointRewardId: "test-id",
        //@ts-ignore
        pageSize: 1000,
      }),
    ).rejects.toThrow("ページサイズが大きすぎます");
  });
});

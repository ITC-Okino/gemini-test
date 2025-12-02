import { getId } from "@/core/lib/utils/id";
import {
  db,
  paymentOrders,
  payments,
  pointCategories,
  userAccounts,
} from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointEventHistory } from "./list-point-event-history";

describe("listPointEventHistory", { sequential: true }, () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にポイントイベント履歴一覧が取得できる", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイントカテゴリを作成
    const [testCategory] = await db
      .insert(pointCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        description: "テスト用のカテゴリです",
        displayOrder: 0,
      })
      .returning();

    // テスト用のポイントイベントを作成
    const testEvent = await generateTestPointEvent({
      pointCategoryId: testCategory.id,
      rewardPoint: 100,
      limitPoint: 1000,
    });

    // テスト用のユーザーアカウントを作成
    const [testUserAccount] = await db
      .insert(userAccounts)
      .values({
        name: `テストユーザー${getId()}`,
        kana: "てすとゆーざー",
        zip: "1000001",
        prefecture: "東京都",
        city: "千代田区",
        address1: "千代田1-1-1",
        tel: "0312345678",
      })
      .returning();

    const [testPaymentOrder] = await db
      .insert(paymentOrders)
      .values({
        userAccountId: testUserAccount.id,
      })
      .returning();

    // テスト用の支払い履歴を作成
    await db.insert(payments).values({
      type: "POINT_EVENT",
      status: ProcessStatusEnum.SUCCESS,
      price: 100,
      pointEventId: testEvent.id,
      userAccountId: testUserAccount.id,
      paymentOrderId: testPaymentOrder.id,
    });

    const result = await listPointEventHistory({
      pointEventId: testEvent.id,
      page: 0,
      pageSize: 10,
    });

    expect(result.history.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.history[0]).toMatchObject({
      userId: testUserAccount.id,
      userName: testUserAccount.name,
      orderId: testPaymentOrder.id,
      hasLocation: null,
    });
    const [testPaymentOrder2] = await db
      .insert(paymentOrders)
      .values({
        userAccountId: testUserAccount.id,
      })
      .returning();
    // 位置情報なしのケースも追加でテスト
    await db.insert(payments).values({
      type: "POINT_EVENT",
      status: ProcessStatusEnum.SUCCESS,
      price: 100,
      pointEventId: testEvent.id,
      userAccountId: testUserAccount.id,
      paymentOrderId: testPaymentOrder2.id,
      // merchantStoreIdは設定しない
    });

    const result2 = await listPointEventHistory({
      pointEventId: testEvent.id,
      page: 0,
      pageSize: 10,
    });

    // 位置情報なしのレコードが含まれていることを確認
    expect(result2.history.some((h) => h.hasLocation === null)).toBe(true);
  });

  it("存在しないポイントイベントIDの場合は空配列が返される", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await listPointEventHistory({
      pointEventId: "non-existent-id",
      page: 0,
      pageSize: 10,
    });

    expect(result.history.length).toBe(0);
    expect(result.count).toBe(0);
  });

  it("ページサイズが上限を超える場合はエラーが発生する", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    await expect(
      listPointEventHistory({
        pointEventId: "test-id",
        //@ts-ignore
        pageSize: 1000,
      }),
    ).rejects.toThrow("ページサイズが大きすぎます");
  });
});

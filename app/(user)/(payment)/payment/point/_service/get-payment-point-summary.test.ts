import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import {
  db,
  paymentTransactions,
  payments,
  pointCategories,
  pointEvents,
} from "@/db";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { describe, expect, it } from "vitest";
import { getPaymentPointSummary } from "./get-payment-point-summary";

describe("getPaymentPointSummary", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();

  const paymentCategoryName = siteConfig.provider.settings.fixedPointType.find(
    (v) => v.isPayment,
  )?.name;
  if (!paymentCategoryName) {
    throw new Error("決済カテゴリーが設定されていません");
  }

  // カテゴリーの作成
  const [pointCategory1, pointCategory2] = await db
    .insert(pointCategories)
    .values([
      {
        name: paymentCategoryName,
        description: "説明1",
        displayOrder: 1,
      },
      {
        name: "getPaymentPointSummary 2",
        description: "説明2",
        displayOrder: 2,
      },
    ])
    .onConflictDoUpdate({
      target: pointCategories.name,
      set: { updatedAt: new Date() },
    })
    .returning();

  // ポイントイベントの作成
  const [pointEvent1, pointEvent2, pointEvent3] = await db
    .insert(pointEvents)
    .values([
      {
        name: `ポイントイベント1 ${getId()}`,
        description: "説明1",
        pointCategoryId: pointCategory1.id,
        rewardPoint: 100,
        pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
        limitPoint: 1000,
        validFrom: DateTime.now().toJSDate(),
        validTo: DateTime.now().plus({ days: 30 }).toJSDate(),
        latitude: 35.6895,
        longitude: 139.6917,
      },
      {
        name: `ポイントイベント2 ${getId()}`,
        description: "説明2",
        rewardPoint: 200,
        pointCondition: PointEventPointConditionEnum.ONCE_PER_PERIOD,
        pointCategoryId: pointCategory2.id,
        limitPoint: 2000,
        validFrom: DateTime.now().toJSDate(),
        validTo: DateTime.now().plus({ days: 30 }).toJSDate(),
        latitude: 35.6895,
        longitude: 139.6917,
      },
      {
        name: `ポイントイベント3 ${getId()}`,
        description: "説明3",
        rewardPoint: 300,
        pointCondition: PointEventPointConditionEnum.ONCE_PER_PERIOD,
        pointCategoryId: pointCategory2.id,
        limitPoint: 3000,
        validFrom: DateTime.now().toJSDate(),
        validTo: DateTime.now().plus({ days: 30 }).toJSDate(),
        latitude: 35.6895,
        longitude: 139.6917,
      },
    ])
    .returning();

  // ポイントイベント用の決済データの作成
  const [pointEventPayment1, pointEventPayment2, pointEventPayment3] = await db
    .insert(payments)
    .values([
      {
        type: "POINT_EVENT",
        pointEventId: pointEvent1.id,
        price: 1000,
        status: "SUCCESS",
        methodType: "MPM",
        userAccountId: testUserWithAccount.userAccount.id,
        tranAt: DateTime.fromISO("2023-01-01").toJSDate(),
      },
      {
        type: "POINT_EVENT",
        pointEventId: pointEvent2.id,
        price: 2000,
        status: "SUCCESS",
        methodType: "MPM",
        userAccountId: testUserWithAccount.userAccount.id,
        tranAt: DateTime.fromISO("2024-01-01").toJSDate(),
      },
      {
        type: "POINT_EVENT",
        pointEventId: pointEvent3.id,
        price: 3000,
        status: "SUCCESS",
        methodType: "MPM",
        userAccountId: testUserWithAccount.userAccount.id,
        tranAt: DateTime.fromISO("2024-01-01").toJSDate(),
      },
    ])
    .returning();

  // インセンティブ用の決済データの作成
  const [
    pointIncentivePayment1,
    pointIncentivePayment2,
    pointIncentivePayment3,
  ] = await db
    .insert(payments)
    .values([
      {
        type: "CHARGE",
        methodType: "MPM",
        status: "SUCCESS",
        price: 1000,
        userAccountId: testUserWithAccount.userAccount.id,
        tranAt: new Date("2023-01-01"),
      },
      {
        type: "USE",
        methodType: "MPM",
        status: "SUCCESS",
        price: 2000,
        userAccountId: testUserWithAccount.userAccount.id,
        tranAt: new Date("2024-01-01"),
      },
      {
        type: "CHARGE",
        methodType: "MPM",
        status: "SUCCESS",
        price: 3000,
        userAccountId: testUserWithAccount.userAccount.id,
        tranAt: new Date("2024-01-01"),
      },
    ])
    .returning();

  // ポイントイベント用の決済トランザクションデータの作成
  await db.insert(paymentTransactions).values([
    {
      paymentId: pointEventPayment1.id,
      type: "POINT",
      status: "SUCCESS",
      pointCharged: 1000,
      orderNo: "order-4",
      reqNo: "req-4",
      tranAt: pointEventPayment1.tranAt,
    },
    {
      paymentId: pointEventPayment2.id,
      type: "POINT",
      status: "SUCCESS",
      pointCharged: 2000,
      orderNo: "order-5",
      reqNo: "req-5",
      tranAt: pointEventPayment2.tranAt,
    },
    {
      paymentId: pointEventPayment3.id,
      type: "POINT",
      status: "SUCCESS",
      pointCharged: 3000,
      orderNo: "order-6",
      reqNo: "req-6",
      tranAt: pointEventPayment3.tranAt,
    },
  ]);

  // インセンティブ用の決済トランザクションデータの作成
  await db.insert(paymentTransactions).values([
    {
      paymentId: pointIncentivePayment1.id,
      type: "POINT",
      status: "SUCCESS",
      pointIncentive: 100,
      orderNo: "order-1",
      reqNo: "req-1",
      tranAt: pointIncentivePayment1.tranAt,
    },
    {
      paymentId: pointIncentivePayment2.id,
      type: "POINT",
      status: "SUCCESS",
      pointIncentive: 200,
      orderNo: "order-2",
      reqNo: "req-2",
      tranAt: pointIncentivePayment2.tranAt,
    },
    {
      paymentId: pointIncentivePayment3.id,
      type: "POINT",
      status: "SUCCESS",
      pointIncentive: 300,
      orderNo: "order-3",
      reqNo: "req-3",
      tranAt: pointIncentivePayment3.tranAt,
    },
  ]);

  it("全期間のポイントサマリーを正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getPaymentPointSummary();

    expect(result).toMatchObject({
      total: 6600, // 1000 + 2000 + 3000 + 100 + 200 + 300
      categories: expect.arrayContaining([
        {
          id: pointCategory1.id,
          name: pointCategory1.name,
          description: pointCategory1.description,
          color: expect.any(String),
          total: 1600, // 1000 + 100 + 200 + 300
        },
        {
          id: pointCategory2.id,
          name: pointCategory2.name,
          description: pointCategory2.description,
          color: expect.any(String),
          total: 5000, // 2000 + 3000
        },
      ]),
    });
  });

  it("指定年のポイントサマリーを正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getPaymentPointSummary({
      year: 2024,
    });

    expect(result).toMatchObject({
      total: 5500, // 2000 + 3000 + 200 + 300
      categories: expect.arrayContaining([
        {
          id: pointCategory1.id,
          name: pointCategory1.name,
          description: pointCategory1.description,
          color: expect.any(String),
          total: 500, // 200 + 300 (1000 と 100 は期間外なので入らない)
        },
        {
          id: pointCategory2.id,
          name: pointCategory2.name,
          description: pointCategory2.description,
          color: expect.any(String),
          total: 5000, // 2000 + 3000
        },
      ]),
    });
  });
});

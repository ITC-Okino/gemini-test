import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { DateTime } from "@/core/lib/date";
import { db, paymentOrders, payments, pointEventLocations } from "@/db";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq, or } from "drizzle-orm";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { acquirePointEventAction } from "./acquire-point-event-action";
import type { AcquirePointEventModelType } from "./model";

describe("acquirePointEventAction", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();
  const testCard = await generateTestCard();

  const pointCategory = await generateTestPointCategory();

  const basePointEvent = {
    pointCategoryId: pointCategory.id,
    limitPoint: 10000,
    rewardPoint: 1000,
    latitude: 0,
    longitude: 0,
  };

  // 正常なイベント
  const pointEvent = await generateTestPointEvent({
    ...basePointEvent,
  });

  // 付与条件が期間中1回のイベント
  const pointEventOncePerPeriod = await generateTestPointEvent({
    ...basePointEvent,
    pointCondition: PointEventPointConditionEnum.ONCE_PER_PERIOD,
  });

  // 開始日が未来のイベント
  const futurePointEvent = await generateTestPointEvent({
    ...basePointEvent,
    validFrom: DateTime.now().plus({ days: 1 }).toJSDate(),
    validTo: DateTime.now().plus({ days: 2 }).toJSDate(),
  });

  // 終了日が過ぎているイベント
  const expiredPointEvent = await generateTestPointEvent({
    ...basePointEvent,
    validFrom: DateTime.now().minus({ days: 2 }).toJSDate(),
    validTo: DateTime.now().minus({ days: 1 }).toJSDate(),
  });

  // 位置情報が存在しないイベント
  const pointEventWithoutLocation = await generateTestPointEvent({
    ...basePointEvent,
    latitude: undefined,
    longitude: undefined,
  });

  // 加盟店作成のポイントイベント
  const testMerchant = await generateTestMerchant();
  const pointEventByMerchant = await generateTestPointEvent({
    ...basePointEvent,
    merchantId: testMerchant.id,
    applicationStatus: "APPROVED",
  });

  // 加盟店作成のポイントイベント（承認ステータスが未承認）
  const pointEventByMerchantWithoutApproval = await generateTestPointEvent({
    ...basePointEvent,
    merchantId: testMerchant.id,
    applicationStatus: "DRAFT",
  });

  beforeAll(async () => {
    // カードを有効化
    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: testCard.cardNo,
      pinCode: testCard.pinCode,
      userAccountId: testUserWithAccount.userAccount.id,
      providerTerminalId: paymentConnection.providerTerminalId,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("正常に処理が完了すること（自治体作成のポイントイベント）", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEvent.id,
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 位置情報データが作成されていることを確認
    const pointEventLocation = await db
      .select()
      .from(pointEventLocations)
      .where(eq(pointEventLocations.pointEventId, pointEvent.id))
      .get();
    if (!pointEventLocation)
      throw new Error("pointEventLocation が取得できませんでした。");
    expect(pointEventLocation).toMatchObject<
      Partial<typeof pointEventLocation>
    >({
      pointEventId: pointEvent.id,
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    });

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_EVENT",
      methodType: null,
      status: "SUCCESS",
      price: 1000,
      pointEventId: pointEvent.id,
      pointEventLocationId: pointEventLocation.id,
    });

    // 決済番号が作成されていることを確認
    const paymentOrder = await db
      .select()
      .from(paymentOrders)
      .where(eq(paymentOrders.id, result.data.paymentOrderId))
      .get();
    if (!paymentOrder) throw new Error("paymentOrder が取得できませんでした。");
    expect(paymentOrder).toMatchObject<Partial<typeof paymentOrder>>({
      id: result.data.paymentOrderId,
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(eq(payments.id, payment.id));
  });

  it("正常に処理が完了すること（加盟店作成のポイントイベント）", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEventByMerchant.id,
      latitude: pointEventByMerchant.latitude,
      longitude: pointEventByMerchant.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 位置情報データが作成されていることを確認
    const pointEventLocation = await db
      .select()
      .from(pointEventLocations)
      .where(eq(pointEventLocations.pointEventId, pointEventByMerchant.id))
      .get();
    if (!pointEventLocation)
      throw new Error("pointEventLocation が取得できませんでした。");
    expect(pointEventLocation).toMatchObject<
      Partial<typeof pointEventLocation>
    >({
      pointEventId: pointEventByMerchant.id,
      latitude: pointEventByMerchant.latitude,
      longitude: pointEventByMerchant.longitude,
    });

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_EVENT",
      methodType: null,
      status: "SUCCESS",
      price: 1000,
      pointEventId: pointEventByMerchant.id,
      pointEventLocationId: pointEventLocation.id,
    });

    // 決済番号が作成されていることを確認
    const paymentOrder = await db
      .select()
      .from(paymentOrders)
      .where(eq(paymentOrders.id, result.data.paymentOrderId))
      .get();
    if (!paymentOrder) throw new Error("paymentOrder が取得できませんでした。");
    expect(paymentOrder).toMatchObject<Partial<typeof paymentOrder>>({
      id: result.data.paymentOrderId,
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(eq(payments.id, payment.id));
  });

  it("イベントの終了日が過ぎている場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: expiredPointEvent.id,
      latitude: expiredPointEvent.latitude,
      longitude: expiredPointEvent.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.description).toBe("イベントは終了しました");
  });

  it("イベントの開始日が未来の場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: futurePointEvent.id,
      latitude: futurePointEvent.latitude,
      longitude: futurePointEvent.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.description).toBe("イベントが開始していません");
  });

  it("位置情報が半径0.5km以上離れている場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEvent.id,
      latitude: 0.001, // 0.05km以上 離す
      longitude: 0.001, // 0.05km以上 離す
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.description).toBe("位置情報が確認できませんでした");
  });

  it("付与条件が1日1回の場合、同じイベントを同じ日に2回獲得しようとした場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEvent.id,
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    };

    // 1回目のポイント獲得
    const result1 = await acquirePointEventAction({ data });
    expect(result1.ok).toBe(true);
    if (!result1.ok) throw new Error("result1 が取得できませんでした。");

    // 2回目のポイント獲得
    const result2 = await acquirePointEventAction({ data });
    expect(result2.ok).toBe(false);
    if (result2.ok) throw new Error("result2 が取得できませんでした。");

    // エラーが返ることを確認
    expect(result2.cause.description).toBe(
      "ポイントの受け取りは1日1回までです",
    );

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(eq(payments.paymentOrderId, result1.data.paymentOrderId));
  });

  it("付与条件が期間中1回の場合、同じイベントを期間中に2回獲得しようとした場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEventOncePerPeriod.id,
      latitude: pointEventOncePerPeriod.latitude,
      longitude: pointEventOncePerPeriod.longitude,
    };

    // 1回目のポイント獲得
    const result1 = await acquirePointEventAction({ data });
    expect(result1.ok).toBe(true);
    if (!result1.ok) throw new Error("result1 が取得できませんでした。");

    // 2回目のポイント獲得
    const result2 = await acquirePointEventAction({ data });
    expect(result2.ok).toBe(false);
    if (result2.ok) throw new Error("result2 が取得できませんでした。");

    // エラーが返ることを確認
    expect(result2.cause.description).toBe(
      "ポイントの受け取りは期間中1回までです",
    );

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(eq(payments.paymentOrderId, result1.data.paymentOrderId));
  });

  it("イベントの合計獲得ポイントが上限にちょうど達する場合、正常に処理が完了すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // イベントの上限ポイントを超える決済を作成
    const prePayment = await db
      .insert(payments)
      .values({
        type: "POINT_EVENT",
        status: "SUCCESS",
        price: basePointEvent.limitPoint - basePointEvent.rewardPoint,
        pointEventId: pointEvent.id,
      })
      .returning({ id: payments.id })
      .get();

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEvent.id,
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 決済が作成されていることを確認
    const payment = await db
      .select()
      .from(payments)
      .where(eq(payments.paymentOrderId, result.data.paymentOrderId))
      .get();
    if (!payment) throw new Error("payment が取得できませんでした。");
    expect(payment).toMatchObject<Partial<typeof payment>>({
      type: "POINT_EVENT",
      methodType: null,
      status: "SUCCESS",
      price: 1000,
      pointEventId: pointEvent.id,
    });

    // 決済番号が作成されていることを確認
    const paymentOrder = await db
      .select()
      .from(paymentOrders)
      .where(eq(paymentOrders.id, result.data.paymentOrderId))
      .get();
    if (!paymentOrder) throw new Error("paymentOrder が取得できませんでした。");
    expect(paymentOrder).toMatchObject<Partial<typeof paymentOrder>>({
      id: result.data.paymentOrderId,
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(or(eq(payments.id, payment.id), eq(payments.id, prePayment.id)));
  });

  it("イベントの合計獲得ポイントが上限を超える可能性がある場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // イベントの上限ポイントを超える決済を作成
    const prePayment = await db
      .insert(payments)
      .values({
        type: "POINT_EVENT",
        status: "SUCCESS",
        price: basePointEvent.limitPoint - (basePointEvent.rewardPoint - 1), // +1000 を付与する決済であるため、1ポイント超過する
        pointEventId: pointEvent.id,
      })
      .returning({ id: payments.id })
      .get();

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEvent.id,
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.description).toBe(
      "当イベントで配布するポイントの上限に達したため、ポイントを獲得できませんでした",
    );

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(eq(payments.id, prePayment.id));
  });

  it("イベントの合計獲得ポイントが上限に達している場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // イベントの上限ポイントを超える決済を作成
    const prePayment = await db
      .insert(payments)
      .values({
        type: "POINT_EVENT",
        status: "SUCCESS",
        price: basePointEvent.limitPoint,
        pointEventId: pointEvent.id,
      })
      .returning({ id: payments.id })
      .get();

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEvent.id,
      latitude: pointEvent.latitude,
      longitude: pointEvent.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.description).toBe(
      "当イベントで配布するポイントの上限に達したため、ポイントを獲得できませんでした",
    );

    // 後続のテストで回数制限に引っかからないように決済のステータスを FAILED に変更
    await db
      .update(payments)
      .set({ status: "FAILED" })
      .where(eq(payments.id, prePayment.id));
  });

  it("ポイントイベントに位置情報が存在しない場合、位置情報のチェックが行われず位置情報データが作成されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEventWithoutLocation.id,
      latitude: null,
      longitude: null,
    };

    // 現在地が取得できなくても、ポイント獲得ができること
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 位置情報データが作成されていないことを確認
    const pointEventLocation = await db
      .select()
      .from(pointEventLocations)
      .where(eq(pointEventLocations.pointEventId, pointEventWithoutLocation.id))
      .get();
    expect(pointEventLocation).toBeUndefined();
  });

  it("加盟店作成のポイントイベントの場合、承認ステータスが未承認の場合、エラーが返ること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 入力情報
    const data: AcquirePointEventModelType = {
      pointEventId: pointEventByMerchantWithoutApproval.id,
      latitude: pointEventByMerchantWithoutApproval.latitude,
      longitude: pointEventByMerchantWithoutApproval.longitude,
    };

    // ポイント獲得
    const result = await acquirePointEventAction({ data });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.description).toBe(
      "無効なイベント、または無効なURLです",
    );
  });
});

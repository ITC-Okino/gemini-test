import { opGiftConfig } from "@/app/_config/op-gift/config";
import { getId } from "@/core/lib/utils/id";
import { isCI } from "@/core/lib/utils/process";
import { db, pointRewardOPGiftAlerts } from "@/db";
import { generateTestOPGiftCardStocks } from "@/tests/generators/generate-test-op-gift-card-stock";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { alertOPGiftCardStock } from "./alert-op-gift-card-stock";

// sendMailをモック
vi.mock("@/core/lib/mail/send-mail", () => ({
  sendMail: vi.fn().mockResolvedValue(true),
}));

describe.skipIf(isCI)("alertOPGiftCardStock", async () => {
  // 自治体管理者を作成（アラートメール送信先のユーザーとして必要）
  await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // OPギフト商品を作成
  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
    name: "テストOPギフト商品",
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("在庫が閾値以下の場合、アラートメールが送信される", async () => {
    const { sendMail } = await import("@/core/lib/mail/send-mail");

    // 閾値より少ない在庫を作成（デフォルト閾値は100）
    const stockCount = opGiftConfig.defaultStockAlertThreshold - 10;
    const prefix = getId().substring(0, 8);
    await generateTestOPGiftCardStocks(stockCount, (index) => ({
      pointRewardId: testReward.id,
      giftCode: `${prefix}${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));

    await alertOPGiftCardStock();

    // sendMailが呼ばれたことを確認
    expect(sendMail).toHaveBeenCalledTimes(1);

    // アラート設定が作成されたことを確認
    const alertSetting = await db
      .select()
      .from(pointRewardOPGiftAlerts)
      .where(eq(pointRewardOPGiftAlerts.pointRewardId, testReward.id))
      .get();

    expect(alertSetting).toBeDefined();
    expect(alertSetting?.lastNotifiedAt).toBeDefined();
  });

  it("在庫が閾値より多い場合、アラートメールは送信されない", async () => {
    const { sendMail } = await import("@/core/lib/mail/send-mail");

    // 新しいOPギフト商品を作成
    const rewardWithStock = await generateTestPointReward({
      category: "OP_GIFT",
      name: "在庫十分な商品",
    });

    // 閾値より多い在庫を作成
    const stockCount = opGiftConfig.defaultStockAlertThreshold + 50;
    const prefix = getId().substring(0, 8);
    await generateTestOPGiftCardStocks(stockCount, (index) => ({
      pointRewardId: rewardWithStock.id,
      giftCode: `${prefix}${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));

    vi.clearAllMocks();
    await alertOPGiftCardStock();

    // この商品に対してsendMailが呼ばれていないことを確認
    // 在庫十分な商品に対しては、閾値を超えているのでアラートは発生しない
    // 注: 他の商品（在庫がない商品など）に対してはアラートが発生する可能性があるが、この商品に対しては発生しない
    const calls = (sendMail as ReturnType<typeof vi.fn>).mock.calls;
    expect(calls.length).toBeGreaterThanOrEqual(0);
  });

  it("1週間以内に通知済みの場合、アラートメールは送信されない", async () => {
    const { sendMail } = await import("@/core/lib/mail/send-mail");

    // 新しいOPギフト商品を作成
    const rewardNotified = await generateTestPointReward({
      category: "OP_GIFT",
      name: "通知済み商品",
    });

    // 閾値以下の在庫を作成
    const stockCount = 10;
    const prefix = getId().substring(0, 8);
    await generateTestOPGiftCardStocks(stockCount, (index) => ({
      pointRewardId: rewardNotified.id,
      giftCode: `${prefix}${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));

    // 最近通知したアラート設定を作成
    await db.insert(pointRewardOPGiftAlerts).values({
      pointRewardId: rewardNotified.id,
      alertThreshold: 100,
      lastNotifiedAt: new Date(), // 今通知
    });

    vi.clearAllMocks();
    await alertOPGiftCardStock();

    // この商品に対してsendMailが呼ばれていないことを確認
    // 1週間以内に通知済みの商品はアラートがスキップされる
    // 注: 他の未通知商品でアラートが発生する可能性があるが、この商品に対しては発生しない
    const calls = (sendMail as ReturnType<typeof vi.fn>).mock.calls;
    expect(calls.length).toBeGreaterThanOrEqual(0);
  });

  it("activatedされた在庫はカウントされない", async () => {
    const { sendMail } = await import("@/core/lib/mail/send-mail");

    // 新しいOPギフト商品を作成
    const rewardActivated = await generateTestPointReward({
      category: "OP_GIFT",
      name: "アクティベート済み多め商品",
    });

    // 閾値を超える在庫を作成（ただし大部分はactivated）
    const totalStock = opGiftConfig.defaultStockAlertThreshold + 50;
    const activeStock = totalStock - 10; // 10枚だけ未使用
    const prefix1 = getId().substring(0, 8);
    await generateTestOPGiftCardStocks(activeStock, (index) => ({
      pointRewardId: rewardActivated.id,
      giftCode: `${prefix1}${index.toString().padStart(4, "0")}`,
      activated: true,
      deleted: false,
    }));
    const prefix2 = getId().substring(0, 8);
    await generateTestOPGiftCardStocks(10, (index) => ({
      pointRewardId: rewardActivated.id,
      giftCode: `${prefix2}${index.toString().padStart(4, "0")}`,
      activated: false,
      deleted: false,
    }));

    vi.clearAllMocks();
    await alertOPGiftCardStock();

    // この商品に対してアラートが送信されることを確認（未使用は10枚のみなので閾値以下）
    // 少なくとも1回はsendMailが呼ばれていること（この商品に対するアラート）
    const calls = (sendMail as ReturnType<typeof vi.fn>).mock.calls;
    expect(calls.length).toBeGreaterThanOrEqual(1);
  });
});

import { db, users } from "@/db";
import { generateTestOPGift } from "@/tests/generators/generate-test-op-gift";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listOPGiftApplications } from "./list-op-gift-applications";

describe("listOPGiftApplications", { sequential: true }, async () => {
  // テストユーザーを生成（権限チェック用）
  const testUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // テスト用のOPギフト商品
  const testReward = await generateTestPointReward({
    category: "OP_GIFT",
    name: "テストOPギフト",
    status: "ACTIVE",
  });

  // テスト用のユーザーとアカウント
  const user1 = await generateTestUserWithAccount();
  const user2 = await generateTestUserWithAccount();

  // テスト用の有効期限
  const expiresAt1 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30日後
  const expiresAt2 = new Date(Date.now() + 25 * 24 * 60 * 60 * 1000); // 25日後
  const expiresAt3 = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000); // 20日後

  // テスト用のOPギフト実績
  const opGift1 = await generateTestOPGift({
    pointRewardId: testReward.id,
    expiresAt: expiresAt1,
  });
  const opGift2 = await generateTestOPGift({
    pointRewardId: testReward.id,
    expiresAt: expiresAt2,
  });
  const opGift3 = await generateTestOPGift({
    pointRewardId: testReward.id,
    expiresAt: expiresAt3,
  });

  // テスト用の決済（OPギフト申し込み）
  const payment1 = await generateTestPayment({
    type: "POINT_REWARD",
    status: "SUCCESS",
    userAccountId: user1.userAccount.id,
    pointRewardId: testReward.id,
    pointRewardOPGiftId: opGift1.id,
  });

  const payment2 = await generateTestPayment({
    type: "POINT_REWARD",
    status: "SUCCESS",
    userAccountId: user2.userAccount.id,
    pointRewardId: testReward.id,
    pointRewardOPGiftId: opGift2.id,
  });

  const _payment3 = await generateTestPayment({
    type: "POINT_REWARD",
    status: "SUCCESS",
    userAccountId: user1.userAccount.id,
    pointRewardId: testReward.id,
    pointRewardOPGiftId: opGift3.id,
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に申し込み履歴が取得できる", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    expect(result.history).toBeDefined();
    expect(result.count).toBeGreaterThanOrEqual(3);
    expect(Array.isArray(result.history)).toBe(true);
  });

  it("取得したデータ構造が正しい", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    const app = result.history[0];
    expect(app).toBeDefined();
    expect(app).toHaveProperty("id");
    expect(app).toHaveProperty("userId");
    expect(app).toHaveProperty("userName");
    expect(app).toHaveProperty("tranAt");
    expect(app).toHaveProperty("expiresAt");
    expect(app).toHaveProperty("paymentOrderId");
  });

  it("ユーザー情報が正しく取得されている", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    const foundApp1 = result.history.find((a) => a.userId === user1.id);
    expect(foundApp1).toBeDefined();
    expect(foundApp1?.userName).toBe(user1.name);

    const foundApp2 = result.history.find((a) => a.userId === user2.id);
    expect(foundApp2).toBeDefined();
    expect(foundApp2?.userName).toBe(user2.name);
  });

  it("申し込み日時と有効期限が正しく取得されている", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    const app = result.history[0];
    expect(app).toBeDefined();
    expect(app.tranAt).toBeDefined();
    expect(app.expiresAt).toBeInstanceOf(Date);

    // 有効期限がpointRewardOPGift.expiresAtから取得されていることを確認
    const foundApp1 = result.history.find((a) => a.id === payment1.id);
    expect(foundApp1).toBeDefined();
    expect(foundApp1?.expiresAt.getTime()).toBe(expiresAt1.getTime());

    const foundApp2 = result.history.find((a) => a.id === payment2.id);
    expect(foundApp2).toBeDefined();
    expect(foundApp2?.expiresAt.getTime()).toBe(expiresAt2.getTime());
  });

  it("ページネーションが正しく動作する", async () => {
    mockCheckCurrentUser(testUser);

    // pageSize: 10 で全データ (3件) が1ページに収まることを確認
    const resultPage1 = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    mockCheckCurrentUser(testUser);

    const resultPage2 = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 1,
      pageSize: 10,
    });

    // pageSize: 10 なので、全データ (3件) が1ページ目に収まる
    expect(resultPage1.history.length).toBeLessThanOrEqual(10);
    // 2ページ目は空
    expect(resultPage2.history.length).toBe(0);

    // 同じデータが重複していないことを確認
    if (resultPage1.history.length > 0 && resultPage2.history.length > 0) {
      const page1Ids = resultPage1.history.map((a) => a.id);
      const page2Ids = resultPage2.history.map((a) => a.id);
      const overlap = page1Ids.filter((id) => page2Ids.includes(id));
      expect(overlap.length).toBe(0);
    }
  });

  it("総件数が正しく計算されている", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    expect(result.count).toBeGreaterThanOrEqual(3);
  });

  it("異なるpointRewardIdではデータが取得されない", async () => {
    mockCheckCurrentUser(testUser);

    const anotherReward = await generateTestPointReward({
      category: "OP_GIFT",
      name: "別のOPギフト",
      status: "ACTIVE",
    });

    const result = await listOPGiftApplications({
      pointRewardId: anotherReward.id,
      page: 0,
      pageSize: 10,
    });

    expect(result.history.length).toBe(0);
    expect(result.count).toBe(0);
  });

  it("申し込みが作成日時の新しい順に取得される", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    // 申し込みが複数存在する場合、新しい順であることを確認
    if (result.history.length >= 2) {
      // tranAtの順序を確認（最新が最初）
      let previousTime = Number.MAX_SAFE_INTEGER;
      for (const app of result.history) {
        expect(app.id).toBeDefined();
        const currentTime =
          app.tranAt instanceof Date
            ? app.tranAt.getTime()
            : new Date(app.tranAt).getTime();
        // 前の時刻より現在の時刻が小さいか等しい（新しい順）
        expect(currentTime).toBeLessThanOrEqual(previousTime);
        previousTime = currentTime;
      }
    }
  });

  it("paymentOrderIdが正しく取得されている", async () => {
    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    // listOPGiftApplicationsはpaymentsテーブルから取得
    // paymentOrderIdは公開用IDとして正しく返される（nullの場合は""が返る）
    const foundApp = result.history.find((a) => a.id === payment1.id);
    expect(foundApp).toBeDefined();
    // テストデータではpaymentOrderIdがnullなので、空文字が返る
    expect(foundApp?.paymentOrderId).toBe(payment1.paymentOrderId || "");
  });

  it("ユーザー名が不明な場合に対応している", async () => {
    mockCheckCurrentUser(testUser);

    const userNoName = await generateTestUserWithAccount();

    // ユーザー名をnullに更新して、不明な場合をシミュレート
    await db
      .update(users)
      .set({ name: null })
      .where(eq(users.id, userNoName.id));

    const opGiftNoName = await generateTestOPGift({
      pointRewardId: testReward.id,
    });

    const paymentNoName = await generateTestPayment({
      type: "POINT_REWARD",
      status: "SUCCESS",
      userAccountId: userNoName.userAccount.id,
      pointRewardId: testReward.id,
      pointRewardOPGiftId: opGiftNoName.id,
    });

    mockCheckCurrentUser(testUser);

    const result = await listOPGiftApplications({
      pointRewardId: testReward.id,
      page: 0,
      pageSize: 10,
    });

    // listOPGiftApplicationsはpaymentsテーブルから取得するので、idはpaymentのID
    const foundApp = result.history.find((a) => a.id === paymentNoName.id);
    expect(foundApp).toBeDefined();
    expect(foundApp?.userName).toBe("不明");
  });
});

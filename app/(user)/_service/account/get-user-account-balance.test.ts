import * as CouponSystemLib from "@/core/lib/coupon-system/services/card";
import { getId } from "@/core/lib/utils/id";
import { db, userAccountCards } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import mockCheckUserWithAccount from "../provider/mock/mock-check-user-with-account";
import { getUserAccountBalance } from "./get-user-account-balance";

describe("getUserAccountBalance", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();
  const testCardNo = getId();

  // テスト用のカードデータを作成
  await db.insert(userAccountCards).values({
    userAccountId: testUserWithAccount.userAccount!.id,
    cardNo: testCardNo,
    pinCode: "1234",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にバリューカードの残高が取得できる", async () => {
    mockCheckUserWithAccount(testUserWithAccount);
    vi.spyOn(CouponSystemLib, "getCardBalance").mockImplementation(
      async () => ({
        result: {
          id: getId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          type: "CHARGE",
          status: "SUCCESS",
          providerId: "1234567890",
          transactionId: "1234567890",
          orderNo: "1234567890",
          reqNo: "1234567890",
          cardNo: testCardNo,
          cardToken: null,

          // チャージ量
          volume: 0,
          volumeType: "VALUE",

          // 総量
          valueUsed: 0,
          valueCharged: 0,
          valueBalance: 1000,
          valueIncentive: 0,
          pointUsed: 0,
          pointCharged: 0,
          pointBalance: 1000,
          pointIncentive: 0,

          // トランザクション結果
          tranNo: "1234567890",
          tranNo2: "1234567890",
          originalErrorCode: null,
          originalErrorMessage: null,
          timeoutAt: null,
        },
        expired: {
          valueExpire: "2024-12-12",
          pointExpire: "2024-12-12",
        },
      }),
    );

    const result = await getUserAccountBalance({ cardNo: testCardNo });

    expect(result.result.valueBalance).toBe(1000);
    expect(result.result.pointBalance).toBe(1000);
  });

  it("ユーザーアカウントが存在しない場合、エラーが返される", async () => {
    mockCheckUserWithAccount({
      ...testUserWithAccount,
      // @ts-expect-error: 失敗するために使用
      userAccount: null,
    });

    await expect(
      getUserAccountBalance({ cardNo: testCardNo }),
    ).rejects.toThrow();
  });

  it("存在しないカード番号の場合、エラーが返される", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    await expect(
      getUserAccountBalance({ cardNo: "non-existent-card" }),
    ).rejects.toThrow();
  });

  it("残高照会でエラーが発生した場合、エラーが返される", async () => {
    mockCheckUserWithAccount(testUserWithAccount);
    vi.spyOn(CouponSystemLib, "getCardBalance").mockRejectedValue(
      new Error("Balance check error"),
    );

    await expect(
      getUserAccountBalance({ cardNo: testCardNo }),
    ).rejects.toThrow();
  });
});

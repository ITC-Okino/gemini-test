import { activateCard } from "@/core/lib/coupon-system/services/card/activate";
import { tokenization } from "@/core/lib/coupon-system/services/merchant/tokenization";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getUserAccountCardBalance } from "./get-user-account-card-balance";

describe("getUserAccountCardBalance", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗担当者を作成
  const testUserWithMerchantStore = await generateTestUserWithMerchantStore({
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用の利用者アカウントを作成
  const testUserAccount = await generateTestUserWithAccount();

  // テスト用のカードを作成
  const testUserAccountCard = await generateTestCard();

  beforeAll(async () => {
    // カードを有効化
    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: testUserAccountCard.cardNo,
      pinCode: testUserAccountCard.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: testUserAccount.userAccount.id,
    });
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("カード残高を正常に取得できること", async () => {
    mockGetCurrentUser(testUserWithMerchantStore);

    const token = await tokenization({
      type: "valuegateway-token",
      cardNo: testUserAccountCard.cardNo,
    });

    const balance = await getUserAccountCardBalance({
      cardToken: token.result.token,
    });

    expect(balance.result.valueBalance).toBeTypeOf("number");
    expect(balance.result.pointBalance).toBeTypeOf("number");
  });
});

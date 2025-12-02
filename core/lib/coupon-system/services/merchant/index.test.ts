import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { activateCard } from "../card/activate";
import { paymentConnection } from "../utils/connection";
import { chargeMerchant } from "./charge";
import { getMerchantBalance } from "./index";
import { tokenization } from "./tokenization";

describe("useMerchant", async () => {
  const merchant = await generateTestMerchant();
  const merchantStore = await generateTestMerchantStore({
    merchantId: merchant.id,
  });

  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

  // カードを生成
  const card = await generateTestCard();

  let cardToken: string;

  beforeAll(async () => {
    // カードを有効化
    await activateCard({
      type: "valuecard",
      methodType: null,
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      providerTerminalId: paymentConnection.providerTerminalId,
      userAccountId: userAccount.id,
    });

    // 有効化したカードのトークン化
    const tokenizationResult = await tokenization({
      type: "valuegateway-token",
      cardNo: card.cardNo,
    });

    cardToken = tokenizationResult.result.token;

    // テスト用の残高をチャージ
    await chargeMerchant({
      type: "valuegateway",
      methodType: "MPM",
      cardToken,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
      point: 1000,
    });
  });

  test("カードの残高を取得できる", async () => {
    const balance = await getMerchantBalance({
      type: "valuegateway",
      cardToken,
    });

    expect(balance.result.pointBalance).toBe(1000);
    expect(balance.result.valueBalance).toBe(1000);
  });
});

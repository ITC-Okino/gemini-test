import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { paymentConnection } from "../utils/connection";
import { activateCard } from "./activate";
import { chargeCard } from "./charge";
import { getCardBalance } from "./index";

describe("getCardBalance", async () => {
  const merchant = await generateTestMerchant();
  const merchantStore = await generateTestMerchantStore({
    merchantId: merchant.id,
  });

  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

  // カードを生成
  const card = await generateTestCard();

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

    // カードにチャージ
    await chargeCard({
      type: "valuecard",
      methodType: "MPM",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
      merchantId: merchant.id,
      merchantStoreId: merchantStore.id,
      merchantStoreTerminalId: merchantStore.terminalId,
      userAccountId: userAccount.id,
      value: 1000,
      point: 1000,
    });
  });

  test("カードの残高を取得できる", async () => {
    const balance = await getCardBalance({
      type: "valuecard",
      cardNo: card.cardNo,
      pinCode: card.pinCode,
    });

    expect(balance.result.pointBalance).toBe(1000);
    expect(balance.result.valueBalance).toBe(1000);
  });
});

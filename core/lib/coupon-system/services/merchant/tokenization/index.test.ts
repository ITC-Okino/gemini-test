import { generateTestCard } from "@/tests/generators/generate-test-card";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { beforeAll, describe, expect, test } from "vitest";
import { activateCard } from "../../card/activate";
import { paymentConnection } from "../../utils/connection";
import { tokenization } from "./index";

describe("tokenization", async () => {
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
  });

  test("カード番号をトークン化できる", async () => {
    const tokenizationResult = await tokenization({
      type: "valuegateway-token",
      cardNo: card.cardNo,
      validTime: 10,
    });

    expect(tokenizationResult).toEqual({
      result: {
        status: "SUCCESS",
        token: expect.stringMatching(/^[A-Za-z0-9]{24}$/), // 24桁の数字とアルファベットを許可
        expirationDate: expect.stringMatching(
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}.*$/,
        ),
      },
    });
  });
});

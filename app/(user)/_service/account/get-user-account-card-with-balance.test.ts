import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  type TestUserWithAccountAndCard,
  generateTestUserWithAccountAndCard,
} from "../../_test/generate-test-user-with-account-and-card";
import { getUserAccountCardWithBalance } from "./get-user-account-card-with-balance";

describe("getUserAccountCardWithBalance", async () => {
  // カード情報付き利用者テストアカウントを作成
  let testUserAccount: TestUserWithAccountAndCard;

  beforeAll(async () => {
    // カード情報付き利用者テストアカウントを作成（Mock API を使用するため BeforeAll で初期化)
    testUserAccount = await generateTestUserWithAccountAndCard();
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("カード情報と残高を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserAccount);

    const result = await getUserAccountCardWithBalance();
    expect(result.cardNo).toBeTypeOf("string");
    expect(result.pinCode).toBeTypeOf("string");
    expect(result.balance.result.valueBalance).toBeTypeOf("number");
  });

  it("カード情報が存在しない場合、エラーがスローされること", async () => {
    const testUser = await generateTestUserWithAccount();
    mockCheckUserWithAccount(testUser);

    await expect(getUserAccountCardWithBalance()).rejects.toThrow();
  });
});

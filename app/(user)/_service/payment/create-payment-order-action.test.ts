import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { db, paymentOrders } from "@/db";
import {
  generateTestUserWithAccount,
  getTestAccountFromUser,
} from "@/tests/generators/generate-test-user-with-account";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createPaymentOrderAction } from "./create-payment-order-action";

describe("createPaymentOrderAction", async () => {
  const testUser = await generateTestUserWithAccount();
  const testUserAccount = await getTestAccountFromUser(testUser);

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常に支払い注文が作成される", async () => {
    mockCheckUserWithAccount(testUser);

    const result = await createPaymentOrderAction();

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("想定外のエラーが発生しました");

    expect(result.data).toBeDefined();
    expect(result.data.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedOrder] = await db
      .select()
      .from(paymentOrders)
      .where(eq(paymentOrders.id, result.data.id));

    expect(savedOrder).toBeDefined();
    expect(savedOrder?.userAccountId).toBe(testUserAccount.id);
  });

  it("ユーザーアカウントが見つからない場合、エラーが返される", async () => {
    mockCheckCurrentUser(testUser);
    mockCheckUserWithAccount(testUser).mockRejectedValue(
      new Error("ユーザーアカウントが見つかりません"),
    );

    const result = await createPaymentOrderAction();

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("想定外のエラーが発生しました");

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

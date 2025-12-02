import { upsertProviderAlert } from "@/core/lib/alert/upsert-provider-alert";
import { getId } from "@/core/lib/utils/id";
import { db, providerCardStocks } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultProviderCardStockAlert } from "../update/config";
import { getProviderCardStockInfo } from "./get-provider-card-stock-info";

describe.skip("getProviderCardStockInfo", async () => {
  const testOtherUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testOtherUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  beforeEach(async () => {
    // テスト用のカードデータを作成
    await db.insert(providerCardStocks).values([
      {
        cardNo: getId(),
        pinCode: "1234",
        activated: false,
        invalid: false,
        deleted: false,
      },
      {
        cardNo: getId(),
        pinCode: "1234",
        activated: true,
        invalid: false,
        deleted: false,
      },
      {
        cardNo: getId(),
        pinCode: "1234",
        activated: false,
        invalid: true,
        deleted: false,
      },
    ]);
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("管理者ユーザーが正常にカード在庫情報を取得できること", async () => {
    await mockCheckCurrentUser(testOtherUserWithProviderAdmin);

    const result = await getProviderCardStockInfo();

    expect(result).toMatchObject({
      total: expect.any(Number),
      activated: expect.any(Number),
      invalid: expect.any(Number),
      stock: expect.any(Number),
      alert: defaultProviderCardStockAlert,
    });
  });

  it("アラート設定が存在する場合、その値が返されること", async () => {
    await mockCheckCurrentUser(testOtherUserWithProviderAdmin);

    // Card Stock の値を更新
    const cardStock = 10;
    const alert = await upsertProviderAlert({
      create: { cardStock },
      update: { cardStock },
    });

    // アラート設定が存在する場合、その値が返されること
    const result = await getProviderCardStockInfo();
    expect(result.alert).toBe(alert.cardStock);

    // デフォルトの Card Stock の値に戻す
    await upsertProviderAlert({
      create: { cardStock: defaultProviderCardStockAlert },
      update: { cardStock: defaultProviderCardStockAlert },
    });
  });

  it("自治体管理者以外のユーザーがアクセスするとエラーになること", async () => {
    await mockCheckCurrentUser(testOtherUserWithProviderMember);

    await expect(getProviderCardStockInfo()).rejects.toThrow();
  });
});

import { db, pointRewardShipments } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { shipPointRewardAction } from "./ship-point-reward-actiont";

describe("shipPointRewardAction", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に発送状態が更新される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の発送データを作成
    const [testShipment] = await db
      .insert(pointRewardShipments)
      .values({
        name: "テストユーザー",
        zip: "100-0001",
        prefecture: "東京都",
        city: "千代田区",
        address1: "1-1-1",
        shipped: false,
        count: 1,
      })
      .returning();

    const result = await shipPointRewardAction({
      data: {
        id: testShipment.id,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // データベースが正しく更新されたか確認
    const [updatedShipment] = await db
      .select()
      .from(pointRewardShipments)
      .where(eq(pointRewardShipments.id, testShipment.id))
      .limit(1);

    expect(updatedShipment).toBeDefined();
    expect(updatedShipment.shipped).toBe(true);
    expect(updatedShipment.shippedAt).toBeDefined();
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await shipPointRewardAction({
      data: {
        id: "non-existent-id",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe(
      "出荷対象のポイント交換商品が見つかりません",
    );
  });
});

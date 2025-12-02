import { ActiveStatusEnum } from "@/db/enum";
import {
  type TestMerchant,
  generateTestMerchants,
} from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMerchantsCsvDownloadAction } from "./list-merchants-csv-download-action";

describe("listMerchantsCsvDownloadAction", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  // ソート順検証用に複数のテスト加盟店を作成
  // 時間差を付けて作成することで、createdAtの順序を確実にする
  const testMerchants: TestMerchant[] = [];
  for (let i = 0; i < 3; i++) {
    // 少し時間を空けて作成
    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    const merchants = await generateTestMerchants({
      count: 1,
      name: () => `CSVテスト加盟店${i + 1}`,
      status: () => "ACTIVE",
    });
    testMerchants.push(merchants[0]);
  }

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("CSV出力用の加盟店データを正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    // 加盟店データを取得
    const result = await listMerchantsCsvDownloadAction();

    // 基本的な成功レスポンスの確認
    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThanOrEqual(1);

    // アクティブステータスのデータのみが含まれることを確認
    expect(
      result.data.every(
        (merchant) => merchant.status === ActiveStatusEnum.ACTIVE,
      ),
    ).toBe(true);

    // テストで作成したデータを取得して検証
    const testMerchant = testMerchants[0];
    const foundMerchant = result.data.find(
      (merchant) => merchant.customId === testMerchant.customId,
    );

    // テストで作成したデータが取得できていることを確認
    expect(foundMerchant).toBeDefined();
    if (!foundMerchant) {
      throw new Error("テストで作成した加盟店が見つかりませんでした");
    }

    // データの構造を確認（一覧表示項目のみ）
    expect(foundMerchant).toMatchObject({
      customId: testMerchant.customId,
      name: testMerchant.name,
      address: {
        zip: testMerchant.zip,
        prefecture: testMerchant.prefecture,
        city: testMerchant.city,
        address1: testMerchant.address1,
      },
      tel: testMerchant.tel,
      status: testMerchant.status,
    });

    // ソート順の確認（作成日時の降順）
    // テストで作成した加盟店のIDを取得（作成順）
    const testMerchantIds = testMerchants.map((merchant) => merchant.id);

    // 結果からテスト用の加盟店のみを抽出
    const testResults = result.data.filter((merchant) =>
      testMerchantIds.includes(merchant.customId),
    );

    // テストデータが複数含まれている場合のみソート順を検証
    if (testResults.length >= 2) {
      // 作成順とは逆順（降順）になっているかを確認
      const resultOrderIds = testResults.map((merchant) => merchant.customId);
      const expectedOrderIds = testMerchantIds.reverse();

      // 最初の2つのデータで順序を確認
      const firstExpectedId = expectedOrderIds[0];
      const secondExpectedId = expectedOrderIds[1];
      const firstActualIndex = resultOrderIds.indexOf(firstExpectedId);
      const secondActualIndex = resultOrderIds.indexOf(secondExpectedId);

      // より新しいデータ（後から作成）がより前の位置にあることを確認
      expect(firstActualIndex).toBeLessThan(secondActualIndex);
    }
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    // 下位権限チェック用の加盟店管理者
    const testLowerUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchants[0].id,
    });

    mockCheckCurrentUser(testLowerUserWithMerchantAdmin);

    await expect(listMerchantsCsvDownloadAction()).rejects.toThrow();
  });
});

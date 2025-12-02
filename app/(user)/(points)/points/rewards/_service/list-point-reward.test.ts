import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import {
  generateTestPointReward,
  generateTestPointRewards,
} from "@/tests/generators/generate-test-point-reward";
import { generateTestPointRewardDonation } from "@/tests/generators/generate-test-point-reward-donation";
import { generateTestPointRewardShipment } from "@/tests/generators/generate-test-point-reward-shipment";
import { generateTestPointRewardUsage } from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { type ListPointRewardType, listPointReward } from "./list-point-reward";

describe("listPointReward", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // 部門を作成
  const testProviderDivision = await generateTestProviderDivision();

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("交換可能なポイント特典一覧を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント特典を作成（有効期限は1日後）
    const testPointReward = await generateTestPointReward({
      category: "COUPON",
      rewardEndAt: DateTime.now().plus({ days: 1 }).toJSDate(),
      merchantId: testMerchant.id,
      providerDivisionId: testProviderDivision.id,
    });

    const testPointReward2 = await generateTestPointReward({
      category: "COUPON",
      rewardEndAt: DateTime.now().plus({ days: 1 }).toJSDate(),
      merchantId: testMerchant.id,
      providerDivisionId: testProviderDivision.id,
      createdByMerchantId: testMerchant.id,
    });

    // ポイント特典一覧を取得
    const result = await listPointReward();

    // ポイント特典一覧にテスト用の特典が含まれていることを確認
    expect(result).toContainEqual<ListPointRewardType[number]>({
      id: testPointReward.id,
      name: testPointReward.name,
      image: testPointReward.image,
      category: testPointReward.category,
      requiredPoint: testPointReward.requiredPoint,
      endAt: testPointReward.rewardEndAt,
      providerDivision: {
        name: testProviderDivision.name,
      },
      createdByMerchantId: null,
      merchant: {
        name: testMerchant.name,
      },
      store: null,
    });

    // 2つ目のポイント特典も含まれていることを確認
    expect(result).toContainEqual<ListPointRewardType[number]>({
      id: testPointReward2.id,
      name: testPointReward2.name,
      image: testPointReward2.image,
      category: testPointReward2.category,
      requiredPoint: testPointReward2.requiredPoint,
      endAt: testPointReward2.rewardEndAt,
      providerDivision: {
        name: testProviderDivision.name,
      },
      createdByMerchantId: testPointReward2.createdByMerchantId,
      merchant: {
        name: testMerchant.name,
      },
      store: null,
    });
  });

  it("有効期限切れのポイント特典は取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 有効期限切れのポイント特典を作成（有効期限は1日前）
    const expiredPointReward = await generateTestPointReward({
      category: "COUPON",
      rewardEndAt: DateTime.now().minus({ days: 1 }).toJSDate(),
      merchantId: testMerchant.id,
    });

    // ポイント特典一覧を取得
    const result = await listPointReward();

    // 有効期限切れの特典が含まれていないことを確認
    expect(result.every((reward) => reward.id !== expiredPointReward.id)).toBe(
      true,
    );
  });

  it("ポイント交換商品が作成日時の降順で取得されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 複数のポイント特典を作成（有効期限は1日後）
    const endAt = DateTime.now().plus({ days: 1 });
    const rewards = await generateTestPointRewards(3, (index) => ({
      category: "DONATION",
      createdAt: endAt.plus({ days: index }).toJSDate(),
    }));

    // ポイント特典一覧を取得
    const result = await listPointReward();

    // 作成日時の降順になっていることを確認
    const rewardIds = result
      .filter((reward) => rewards.some((r) => r.id === reward.id))
      .map((reward) => reward.id);
    expect(rewardIds).toEqual([rewards[2].id, rewards[1].id, rewards[0].id]);
  });

  it("キーワード検索で絞り込めること", async () => {
    // テストデータを作成
    await generateTestPointReward({
      category: "COUPON",
      rewardEndAt: DateTime.now().plus({ days: 1 }).toJSDate(),
      merchantId: testMerchant.id,
      providerDivisionId: testProviderDivision.id,
    });

    mockCheckUserWithAccount(testUserWithAccount);

    // 発行元（自治体名+部門名）で検索
    const result = await listPointReward(undefined, {
      search: `${siteConfig.provider.name} ${testProviderDivision.name}`,
    });

    // 結果のポイント交換商品の数が1件以上であること
    expect(result.length).toBeGreaterThan(0);

    // 結果のポイント交換商品は、storeがnullかつcreatedByMerchantIdがnullであるかつ、providerDivisionが一致すること。
    expect(
      result.every(
        (reward) =>
          reward.store === null &&
          reward.createdByMerchantId === null &&
          reward.providerDivision?.name === testProviderDivision.name,
      ),
    ).toBe(true);
  });

  it("交換数が上限に達している場合、交換可能なポイント特典一覧に含まれないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // ポイント特典（クーポン）を作成
    const testPointRewardCoupon = await generateTestPointReward({
      name: "ポイント特典（クーポン）",
      category: "COUPON",
      limitCount: 1,
      merchantId: testMerchant.id,
    });
    // ポイント特典を交換
    const testPointRewardUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointRewardCoupon.id,
    });
    // paymentテーブルにレコードを作成
    await generateTestPayment({
      pointRewardId: testPointRewardCoupon.id,
      pointRewardUsageId: testPointRewardUsage.id,
      type: "POINT_REWARD",
    });

    // ポイント特典（商品）を作成
    const testPointRewardProduct = await generateTestPointReward({
      name: "ポイント特典（商品）",
      category: "PRODUCT",
      limitCount: 2,
    });
    // ポイント特典を交換
    const testPointRewardShipment = await generateTestPointRewardShipment({
      pointRewardId: testPointRewardProduct.id,
      count: 2,
    });
    // paymentテーブルにレコードを作成
    await generateTestPayment({
      pointRewardId: testPointRewardProduct.id,
      pointRewardShipmentId: testPointRewardShipment.id,
      type: "POINT_REWARD",
    });

    // ポイント特典（寄付）を作成
    const testPointRewardDonation = await generateTestPointReward({
      name: "ポイント特典（寄付）",
      category: "DONATION",
      limitCount: 2,
    });
    // ポイント特典を交換
    const testPointRewardDonationUsage = await generateTestPointRewardDonation({
      pointRewardId: testPointRewardDonation.id,
      count: 2,
    });

    // paymentテーブルにレコードを作成
    await generateTestPayment({
      pointRewardId: testPointRewardDonation.id,
      pointRewardDonationId: testPointRewardDonationUsage.id,
      type: "POINT_REWARD",
    });

    // ポイント特典一覧を取得
    const result = await listPointReward();

    // 交換数が上限に達している特典が含まれていないことを確認
    expect(
      result.every((reward) => reward.id !== testPointRewardCoupon.id),
    ).toBe(true);
    expect(
      result.every((reward) => reward.id !== testPointRewardProduct.id),
    ).toBe(true);
    expect(
      result.every((reward) => reward.id !== testPointRewardDonation.id),
    ).toBe(true);
  });
});

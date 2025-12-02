import { PaymentTypeEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestMerchantStoreMember } from "@/tests/generators/generate-test-merchant-store-member";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type GetReferencePaymentReturnType,
  getReferencePayment,
} from "./get-payment-by-reference";

describe("getReferencePayment", async () => {
  // テスト用の店舗担当者を作成
  const testUser = await generateTestUser();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗担当者を作成
  const testMerchantStoreMember = await generateTestMerchantStoreMember({
    userId: testUser.id,
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用の決済データを作成
  const testPayment = await generateTestPayment({
    type: PaymentTypeEnum.USE,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用の返金決済データを作成
  const testReferencePayment = await generateTestPayment({
    type: PaymentTypeEnum.RETURN,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    referencePaymentId: testPayment.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗担当者が自店舗の返金決済情報を正常に取得できること", async () => {
    mockGetCurrentUser({
      ...testUser,
      merchantStoreMembers: [
        {
          id: testMerchantStoreMember.id,
          name: testMerchantStoreMember.name,
          status: testMerchantStoreMember.status,
          merchantStore: testMerchantStore,
        },
      ],
    });

    const result = await getReferencePayment({
      storeId: testMerchantStore.id,
      referencePaymentId: testPayment.id,
    });

    expect(result).toStrictEqual<GetReferencePaymentReturnType>({
      id: testReferencePayment.id,
      type: testReferencePayment.type,
      status: testReferencePayment.status,
      tranAt: testReferencePayment.tranAt,
      paymentOrderId: testReferencePayment.paymentOrderId,
    });
  });

  it("返金決済情報が存在しない場合、nullが返されること", async () => {
    mockGetCurrentUser({
      ...testUser,
      merchantStoreMembers: [
        {
          id: testMerchantStoreMember.id,
          name: testMerchantStoreMember.name,
          status: testMerchantStoreMember.status,
          merchantStore: testMerchantStore,
        },
      ],
    });

    const result = await getReferencePayment({
      storeId: testMerchantStore.id,
      referencePaymentId: "non-existent-payment-id",
    });

    expect(result).toBeNull();
  });

  it("店舗と関連のある加盟店メンバーであれば、返金決済情報を取得できること", async () => {
    const testUser2 = await generateTestUser();
    const testMerchantMember = await generateTestMerchantMember({
      userId: testUser2.id,
      merchantId: testMerchant.id,
    });

    mockGetCurrentUser({
      ...testUser2,
      merchantMember: {
        id: testMerchantMember.id,
        name: testMerchantMember.name,
        status: testMerchantMember.status,
        merchant: testMerchant,
      },
    });

    const result = await getReferencePayment({
      storeId: testMerchantStore.id,
      referencePaymentId: testPayment.id,
    });

    expect(result).toStrictEqual<GetReferencePaymentReturnType>({
      id: testReferencePayment.id,
      type: testReferencePayment.type,
      status: testReferencePayment.status,
      tranAt: testReferencePayment.tranAt,
      paymentOrderId: testReferencePayment.paymentOrderId,
    });
  });

  it("店舗担当者が他店舗の返金決済情報を取得しようとした場合、エラーがスローされること", async () => {
    mockGetCurrentUser({
      ...testUser,
      merchantStoreMembers: [
        {
          id: testMerchantStoreMember.id,
          name: testMerchantStoreMember.name,
          status: testMerchantStoreMember.status,
          merchantStore: testMerchantStore,
        },
      ],
    });

    const anotherMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    await expect(
      getReferencePayment({
        storeId: anotherMerchantStore.id,
        referencePaymentId: testPayment.id,
      }),
    ).rejects.toThrow();
  });
});

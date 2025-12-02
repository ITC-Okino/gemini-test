import { UnexpectedError } from "@/core/lib/exceptions";
import { PaymentTransactionTypeOptions, PaymentTypeEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestMerchantStoreMember } from "@/tests/generators/generate-test-merchant-store-member";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPaymentWithTransactions } from "@/tests/generators/generate-test-payment-with-transaction";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { type GetPaymentReturnType, getPayment } from "./get-payment";

describe("getPayment", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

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

  const paymentOrder = await generateTestPaymentOrder({
    userAccountId: testUserWithAccount.userAccount.id,
  });

  // テスト用の決済データを作成
  const testPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.CHARGE,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    merchantStoreTerminalId: testMerchantStore.terminalId,
    transactionLength: PaymentTransactionTypeOptions.length,
    paymentOrderId: paymentOrder.id,
    transactions: (index) => ({
      type: PaymentTransactionTypeOptions[index],
      valueCharged: 1000,
      valueBalance: 1000,
      pointCharged: 1000,
      pointBalance: 1000,
    }),
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗担当者が自店舗の決済情報を正常に取得できること", async () => {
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

    if (!testPayment.paymentOrderId) {
      throw new UnexpectedError("paymentOrderIdが存在しません");
    }

    const result = await getPayment({
      storeId: testMerchantStore.id,
      paymentOrderId: testPayment.paymentOrderId,
    });

    expect(result).toMatchObject<GetPaymentReturnType>({
      id: testPayment.id,
      type: testPayment.type,
      status: testPayment.status,
      price: testPayment.price,
      tranAt: testPayment.tranAt,
      paymentOrderId: testPayment.paymentOrderId,
      merchantStore: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
      },
      merchant: {
        name: testMerchant.name,
      },
      merchantCoupon: null,
      merchantCouponUsage: null,
    });
  });

  it("決済情報が存在しない場合、エラーがスローされること", async () => {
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

    await expect(
      getPayment({
        storeId: testMerchantStore.id,
        paymentOrderId: "non-existent-payment-order-id",
      }),
    ).rejects.toThrow();
  });

  it("店舗と関連のある加盟店メンバーであれば、決済情報を取得できること", async () => {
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

    if (!testPayment.paymentOrderId) {
      throw new UnexpectedError("paymentOrderIdが存在しません");
    }

    const result = await getPayment({
      storeId: testMerchantStore.id,
      paymentOrderId: testPayment.paymentOrderId,
    });

    expect(result).toMatchObject<GetPaymentReturnType>({
      id: testPayment.id,
      type: testPayment.type,
      status: testPayment.status,
      price: testPayment.price,
      tranAt: testPayment.tranAt,
      paymentOrderId: testPayment.paymentOrderId,
      merchantStore: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
      },
      merchant: {
        name: testMerchant.name,
      },
      merchantCoupon: null,
      merchantCouponUsage: null,
    });
  });

  it("店舗担当者が他店舗の決済情報を取得しようとした場合、エラーがスローされこと", async () => {
    mockGetCurrentUser({
      ...testUserWithAccount,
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

    if (!testPayment.paymentOrderId) {
      throw new UnexpectedError("paymentOrderIdが存在しません");
    }

    await expect(
      getPayment({
        storeId: anotherMerchantStore.id,
        paymentOrderId: testPayment.paymentOrderId,
      }),
    ).rejects.toThrow();
  });
});

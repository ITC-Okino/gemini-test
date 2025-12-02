import { fetchSessionUser } from "@/core/lib/auth/user/session";
import { db, providerCardStocks } from "@/db";
import { generateTestCardNo } from "@/tests/generators/generate-test-card-no";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import type { TestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { createUserAccountAction } from "../_service/account/create-user-account-action";
import type { CreateUserAccountModelType } from "../_service/account/models";

export type TestUserWithAccountAndCard = Awaited<
  ReturnType<typeof generateTestUserWithAccountAndCard>
>;

export async function generateTestUserWithAccountAndCard() {
  // テスト用のユーザーを作成
  const testUser = await generateTestUser();

  // テスト用のカードデータを作成
  await db.insert(providerCardStocks).values([
    {
      invalid: false,
      activated: false,
      cardNo: generateTestCardNo(),
      pinCode: "1234",
    },
    {
      invalid: false,
      activated: false,
      cardNo: generateTestCardNo(),
      pinCode: "1234",
    },
  ]);

  const testData: CreateUserAccountModelType = {
    name: "テスト太郎",
    kana: "てすとたろう",
    address: {
      zip: "1234567",
      prefecture: "01",
      city: "テスト市",
      address1: "テスト町1-1-1",
    },
    tel: "0123456789",
    dateOfBirth: {
      year: 1990,
      month: 1,
      day: 1,
    },
    gender: "MAN",
    agreeToTerms: true,
  };

  mockCheckCurrentUser(testUser);
  const result = await createUserAccountAction({ data: testData });
  const created = await fetchSessionUser({ email: testUser.email });

  if (!result.ok || !created) {
    throw new Error("カード情報付き利用者アカウントの作成に失敗しました。");
  }

  return created as TestUserWithAccount;
}

import { generateTestUser } from "./generate-test-user";
import { generateTestUserWithProvider } from "./generate-test-user-with-provider";
import { generateTestUserWithSuper } from "./generate-test-user-with-super";

/**
 * @deprecated この関数は非推奨です。代わりに以下の関数を使用してください。
 *
 * - `generateTestUser`
 * - `generateTestUserWithSuper`
 * - `generateTestUserWithProvider`
 */
export async function generateTestProviderWithMembers() {
  return {
    /** 役職を持たないユーザー */
    testUser: await generateTestUser(),

    /** スーパーユーザー */
    testAdminUser: await generateTestUserWithSuper(),

    /** 自治体担当者ユーザー */
    testProviderMember: await generateTestUserWithProvider({ role: "MEMBER" }),

    /** 自治体管理者ユーザー */
    testAdminProviderMember: await generateTestUserWithProvider({
      role: "ADMIN",
    }),
  };
}

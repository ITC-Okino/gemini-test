import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getProviderMember } from "./get-provider-member";

describe("getProviderMember", async () => {
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithProviderMember2 = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("指定されたIDの自治体メンバーを正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const providerMember = testUserWithProviderMember.providerMember;

    const result = await getProviderMember({
      providerMemberId: providerMember.id,
    });

    expect(result).toMatchObject({
      id: providerMember.id,
      name: providerMember.name,
      nameKana: providerMember.nameKana,
      role: providerMember.role,
      user: {
        id: testUserWithProviderMember.id,
        email: testUserWithProviderMember.email,
      },
    });
  });

  it("自治体メンバーではない場合、データは取得できないこと", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(
      getProviderMember({
        providerMemberId: testUserWithProviderMember2.providerMember.id,
      }),
    ).rejects.toThrow();
  });

  it("存在しない自治体メンバーIDの場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const nonExistentId = "non-existent-id";
    await expect(
      getProviderMember({
        providerMemberId: nonExistentId,
      }),
    ).rejects.toThrow();
  });
});

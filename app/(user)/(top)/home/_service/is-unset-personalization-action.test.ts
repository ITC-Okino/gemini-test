import { db, userPersonalizations } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import isUnsetPersonalizationAction from "./is-unset-personalization-action";

describe("isUnsetPersonalizationAction", () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("未ログインの場合、false が返却されること", async () => {
    mockGetCurrentUser(null);

    const result = await isUnsetPersonalizationAction();

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toBe(false);
  });

  it("パーソナライズ情報が存在しない場合、true が返却されること", async () => {
    const testUserWithAccount = await generateTestUserWithAccount();
    mockGetCurrentUser(testUserWithAccount);

    const result = await isUnsetPersonalizationAction();

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toBe(true);
  });

  it("パーソナライズ情報が未設定の場合、true が返却されること", async () => {
    const testUserWithAccount = await generateTestUserWithAccount();
    mockGetCurrentUser(testUserWithAccount);

    await db.insert(userPersonalizations).values({
      userAccountId: testUserWithAccount.userAccount.id,
      interestedGenres: "",
      providerArea: "",
      married: null,
      hasChildren: null,
    });

    const result = await isUnsetPersonalizationAction();

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toBe(true);
  });

  it("パーソナライズ情報が設定済みの場合、false が返却されること", async () => {
    const testUserWithAccount = await generateTestUserWithAccount();
    mockGetCurrentUser(testUserWithAccount);

    await db.insert(userPersonalizations).values({
      userAccountId: testUserWithAccount.userAccount.id,
      interestedGenres: "test",
      providerArea: "test",
      married: true,
      hasChildren: false,
    });

    const result = await isUnsetPersonalizationAction();

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("result.ok is not true");

    expect(result.data).toBe(false);
  });
});

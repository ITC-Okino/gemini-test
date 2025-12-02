import { ActiveStatusEnum } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestMerchantStoreMember } from "@/tests/generators/generate-test-merchant-store-member";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import { afterAll, describe, expect, it, vi } from "vitest";
import { isInactiveStoreMemberStatusAction } from "./is-inactive-store-user-action";

describe("isInactiveStoreMemberStatusAction", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  // 1. 加盟店のチェック（店舗担当者でのチェックは後続のチェックで行うため、検証するのは加盟店管理者アカウントのみでOK）

  it("加盟店が非アクティブである場合 true を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testInactiveMerchant.id,
      merchantMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店がアクティブである場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  // 加盟店 + 加盟店管理者の条件チェック

  it("加盟店も加盟店管理者も非アクティブな場合 true を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testInactiveMerchant.id,
      merchantMember: { status: ActiveStatusEnum.INACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店が非アクティブの場合、加盟店管理者がアクティブであっても true を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testInactiveMerchant.id,
      merchantMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店がアクティブであるが、その加盟店管理者が非アクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testActiveMerchant.id,
      merchantMember: { status: ActiveStatusEnum.INACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店も加盟店管理者もアクティブな場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.ACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  // 2. 加盟店 + 店舗の条件チェック（加盟店管理者を含めたチェックは上で担保しているため省く）

  it("加盟店も店舗も非アクティブな場合 true を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用の非アクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });
    await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testInactiveMerchant.id,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店が非アクティブの場合、店舗がアクティブだったとしても true を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testInactiveMerchant.id,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店はアクティブであるが、店舗が非アクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非アクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testActiveMerchant.id,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("加盟店も店舗もアクティブな場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗の作成
    await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });
    await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchant({
      merchantId: testActiveMerchant.id,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  // 3. 店舗のみの条件チェック

  it("店舗が非アクティブである場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非アクティブな店舗の作成
    const testInactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testInactiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("店舗がアクティブである場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  // 4. 店舗 + 店舗担当者の条件チェック（加盟店関連のチェックは上で担保しているため省く）

  it("店舗も店舗担当者も非アクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非アクティブな店舗の作成
    const testInactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testInactiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.INACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("店舗がアクティブであるが、店舗担当者が非アクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.INACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("店舗担当者がアクティブであるが、店舗が非アクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非アクティブな店舗の作成
    const testInactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testInactiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("店舗も店舗担当者もアクティブな場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  // 5. 店舗 + 加盟店の条件チェック

  it("店舗がアクティブであっても、加盟店が非アクティブな場合 true を返すこと", async () => {
    // テスト用の非アクティブな加盟店の作成
    const testInactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のアクティブな店舗の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testInactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  // 6. 複数の店舗チェック

  it("複数の店舗に所属していて、すべての店舗が非アクティブな場合 true を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用の非アクティブな店舗1の作成
    const testInactiveMerchantStore1 = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用の非アクティブな店舗2の作成
    const testInactiveMerchantStore2 = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    // 非アクティブ条件を満たす担当者
    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testInactiveMerchantStore1.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    // 非アクティブ条件を満たす担当者
    await generateTestMerchantStoreMember({
      userId: user.id,
      merchantStoreId: testInactiveMerchantStore2.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(true);
  });

  it("複数の店舗に所属していて、どれか１つでもアクティブ条件が揃っている場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗1の作成
    const testActiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
    });

    // テスト用の非アクティブな店舗2の作成
    const testInactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    // アクティブな担当者
    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    // 非アクティブ条件を満たす担当者
    await generateTestMerchantStoreMember({
      userId: user.id,
      merchantStoreId: testInactiveMerchantStore.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  it("複数の店舗に所属していて、すべての店舗がアクティブな場合 false を返すこと", async () => {
    // テスト用のアクティブな加盟店の作成
    const testActiveMerchant = await generateTestMerchant();

    // テスト用のアクティブな店舗1の作成
    const testActiveMerchantStore1 = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
    });

    // テスト用のアクティブな店舗2の作成
    const testActiveMerchantStore2 = await generateTestMerchantStore({
      merchantId: testActiveMerchant.id,
    });

    // アクティブな担当者
    const user = await generateTestUserWithMerchantStore({
      merchantStoreId: testActiveMerchantStore1.id,
      merchantStoreMember: { status: ActiveStatusEnum.ACTIVE },
    });

    // アクティブな担当者
    await generateTestMerchantStoreMember({
      userId: user.id,
      merchantStoreId: testActiveMerchantStore2.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    const result = await isInactiveStoreMemberStatusAction(user.email!);
    expect(result).toBe(false);
  });

  // 7. その他

  it("ユーザーが存在しない場合 false を返すこと", async () => {
    const result = await isInactiveStoreMemberStatusAction(
      "not-exist@example.com",
    );
    expect(result).toBe(false);
  });
});

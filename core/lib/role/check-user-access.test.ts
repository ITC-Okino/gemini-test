import { ActiveStatusEnum } from "@/db";
import { describe, expect, it } from "vitest";
import type { SessionUser } from "../auth/user/session";
import { checkUserAccess } from "./check-user-access";

/**
 * @see {@link https://www.notion.so/773f6c86dcd0447ebcc047573b9b6e6e} 権限一覧
 * @see {@link https://www.notion.so/11a0a7bae69e806f967cc9ad50883149} 権限の上位権限まとめ
 */
describe("checkUserAccess", () => {
  const simpleUser: SessionUser = {
    id: "user-id",
    name: "Test User",
    email: "test@example.com",
    emailVerified: true,
    image: null,
    userAccount: null,
    providerMember: null,
    merchantMember: null,
    merchantStoreMembers: [],
  };

  // MARK: スーパーユーザーの情報を作成
  const superUser = structuredClone(simpleUser);
  superUser.email = process.env.ADMIN_ROLE_EMAILS?.split(",")?.[0] ?? "";

  // MARK: 自治体のユーザー情報を作成
  const providerAdminUser = structuredClone(simpleUser);
  providerAdminUser.providerMember = {
    id: "provider-user-id",
    name: "Provider Admin",
    nameKana: "プロバイダー アドミン",
    role: "ADMIN",
    status: ActiveStatusEnum.ACTIVE,
  };

  const providerMemberUser = structuredClone(providerAdminUser);
  providerMemberUser.providerMember!.role = "MEMBER";

  // MARK: 加盟店のユーザー情報を作成
  const merchantId = "merchant-id";
  const merchantDiffId = "different-merchant-id";

  const merchantAdminUser = structuredClone(simpleUser);
  merchantAdminUser.merchantMember = {
    id: "merchant-user-id",
    name: "Merchant Admin",
    status: ActiveStatusEnum.ACTIVE,
    merchant: {
      id: merchantId,
      name: "Test Merchant",
      status: ActiveStatusEnum.ACTIVE,
    },
  };

  // MARK: 店舗のユーザー情報を作成
  const merchantStoreId = "store-id";
  const merchantStoreDiffId = "different-store-id";

  const merchantStoreAdminUser = structuredClone(simpleUser);
  merchantStoreAdminUser.merchantStoreMembers = [
    {
      id: "merchant-store-user-id",
      name: "Merchant Store Member",
      status: ActiveStatusEnum.ACTIVE,
      merchantStore: {
        merchantId: merchantId,
        id: merchantStoreId,
        name: "Test Store",
        status: ActiveStatusEnum.ACTIVE,
      },
    },
  ];

  describe("自治体管理者の権限チェック", () => {
    it("スーパーユーザーのアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          user: superUser,
        }),
      ).not.toThrow();
    });
    it("スーパーユーザーの編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          mode: "mutation",
          user: superUser,
        }),
      ).not.toThrow();
    });

    it("自治体管理者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          user: providerAdminUser,
        }),
      ).not.toThrow();
    });
    it("自治体管理者の編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          mode: "mutation",
          user: providerAdminUser,
        }),
      ).not.toThrow();
    });

    it("自治体担当者のアクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          user: providerMemberUser,
        }),
      ).toThrow();
    });
    it("自治体担当者の編集アクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          mode: "mutation",
          user: providerMemberUser,
        }),
      ).toThrow();
    });

    it("加盟店管理者のアクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          user: merchantAdminUser,
        }),
      ).toThrow();
    });
    it("加盟店管理者の編集アクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          mode: "mutation",
          user: merchantAdminUser,
        }),
      ).toThrow();
    });

    it("店舗担当者のアクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          user: merchantStoreAdminUser,
        }),
      ).toThrow();
    });
    it("店舗担当者の編集アクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          mode: "mutation",
          user: merchantStoreAdminUser,
        }),
      ).toThrow();
    });
  });

  describe("自治体担当者の権限チェック", () => {
    it("スーパーユーザーのアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          user: superUser,
        }),
      ).not.toThrow();
    });
    it("スーパーユーザーの編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          mode: "mutation",
          user: superUser,
        }),
      ).not.toThrow();
    });

    it("自治体管理者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          user: providerAdminUser,
        }),
      ).not.toThrow();
    });
    it("自治体管理者の編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "ADMIN",
          mode: "mutation",
          user: providerAdminUser,
        }),
      ).not.toThrow();
    });

    it("自治体担当者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          user: providerMemberUser,
        }),
      ).not.toThrow();
    });
    it("自治体担当者の編集アクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          mode: "mutation",
          user: providerMemberUser,
        }),
      ).toThrow();
    });

    it("加盟店管理者のアクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          user: merchantAdminUser,
        }),
      ).toThrow();
    });
    it("加盟店管理者の編集アクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          mode: "mutation",
          user: merchantAdminUser,
        }),
      ).toThrow();
    });

    it("店舗担当者のアクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          user: merchantStoreAdminUser,
        }),
      ).toThrow();
    });
    it("店舗担当者の編集アクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("provider", {
          role: "MEMBER",
          mode: "mutation",
          user: merchantStoreAdminUser,
        }),
      ).toThrow();
    });
  });

  describe("加盟店管理者の権限チェック", () => {
    it("スーパーユーザーのアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          user: superUser,
          merchantId,
        }),
      ).not.toThrow();
    });
    it("スーパーユーザーの編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          mode: "mutation",
          user: superUser,
          merchantId,
        }),
      ).not.toThrow();
    });

    it("自治体管理者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          user: providerAdminUser,
          merchantId,
        }),
      ).not.toThrow();
    });
    it("自治体管理者の編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          mode: "mutation",
          user: providerAdminUser,
          merchantId,
        }),
      ).not.toThrow();
    });

    it("自治体担当者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          user: providerMemberUser,
          merchantId,
        }),
      ).not.toThrow();
    });
    it("自治体担当者の編集アクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          mode: "mutation",
          user: providerMemberUser,
          merchantId,
        }),
      ).toThrow();
    });

    it("加盟店管理者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          user: merchantAdminUser,
          merchantId,
        }),
      ).not.toThrow();
    });
    it("加盟店管理者の編集アクセスは許可する", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          mode: "mutation",
          user: merchantAdminUser,
          merchantId,
        }),
      ).not.toThrow();
    });

    it("店舗担当者のアクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          user: merchantStoreAdminUser,
          merchantId,
        }),
      ).toThrow();
    });
    it("店舗担当者の編集アクセスは許可しない", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          mode: "mutation",
          user: merchantStoreAdminUser,
          merchantId,
        }),
      ).toThrow();
    });

    it("異なる加盟店のアクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          user: merchantAdminUser,
          merchantId: merchantDiffId,
        }),
      ).toThrow();
    });
    it("異なる加盟店の編集アクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("merchant", {
          role: "ADMIN",
          mode: "mutation",
          user: merchantAdminUser,
          merchantId: merchantDiffId,
        }),
      ).toThrow();
    });
  });

  describe("店舗担当者の権限チェック", () => {
    it("スーパーユーザーのアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          user: superUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });
    it("スーパーユーザーの編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          mode: "mutation",
          user: superUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });

    it("自治体管理者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          user: providerAdminUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });
    it("自治体管理者の編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          mode: "mutation",
          user: providerAdminUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });

    it("自治体担当者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          user: providerMemberUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });
    it("自治体担当者の編集アクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          mode: "mutation",
          user: providerMemberUser,
          merchantId,
          merchantStoreId,
        }),
      ).toThrow();
    });

    it("加盟店管理者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          user: merchantAdminUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });
    it("加盟店管理者の編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          mode: "mutation",
          user: merchantAdminUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });

    it("店舗担当者のアクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          user: merchantStoreAdminUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });
    it("店舗担当者の編集アクセスを許可する", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          mode: "mutation",
          user: merchantStoreAdminUser,
          merchantId,
          merchantStoreId,
        }),
      ).not.toThrow();
    });

    it("異なる店舗のアクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          user: merchantStoreAdminUser,
          merchantId,
          merchantStoreId: merchantStoreDiffId,
        }),
      ).toThrow();
    });
    it("異なる店舗の編集アクセスを許可しない", () => {
      expect(() =>
        checkUserAccess("merchant-store", {
          role: "MEMBER",
          mode: "mutation",
          user: merchantStoreAdminUser,
          merchantId,
          merchantStoreId: merchantStoreDiffId,
        }),
      ).toThrow();
    });
  });
});

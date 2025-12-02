import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./common";
import { commonSchema } from "./core/schema";
import { merchantCouponUsages } from "./coupon";
import { paymentOrders, paymentTransactions, payments } from "./payment";
import {
  ActiveStatusEnum,
  ActiveStatusOptions,
  ChildGenderOptions,
  GenderOptions,
  PointUsagePreferenceEnum,
  PointUsagePreferenceOptions,
} from "./user.enum";

/**
 * 利用者
 */
export const userAccounts = sqliteTable(
  "UserAccount",
  {
    /** ユーザーID */
    userId: text().unique(),
    /** 氏名 */
    name: text().notNull(),
    /** ふりがな */
    kana: text().notNull(),
    /** 郵便番号 */
    zip: text().notNull(),
    /** 都道府県 */
    prefecture: text().notNull(),
    /** 市区町村 */
    city: text().notNull(),
    /** 番地、マンション名 */
    address1: text().notNull(),
    /** 電話番号 */
    tel: text().notNull(),
    /** 生年月日(yyyyMMdd形式で保存する) */
    dateOfBirth: text(),
    /** 性別 */
    gender: text({
      enum: GenderOptions,
    }),
    /** ステータス */
    status: text({
      enum: ActiveStatusOptions,
    })
      .notNull()
      .default(ActiveStatusEnum.ACTIVE),
    /** メールアドレス変更のときの変更確定予定のメールアドレス。変更が確定したときにクリアする */
    changeToEmail: text().unique(),
    /** 退会予定日 */
    cancelScheduledDate: text(),
    /** ポイントの使用設定 */
    pointUsagePreference: text({
      enum: PointUsagePreferenceOptions,
    })
      .notNull()
      .default(PointUsagePreferenceEnum.USE),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (userAccount) => [
    /** ユーザーIDから検索するためのインデックス */
    index("userAccountUserIdIdx").on(userAccount.userId),
    /** 名前から検索するためのインデックス */
    index("userAccountNameIdx").on(userAccount.name),
    /** ふりがなから検索するためのインデックス */
    index("userAccountKanaIdx").on(userAccount.kana),
    /** 退会予定日とステータスから検索するためのインデックス */
    index("userAccountDeleteScheduledDateIdx").on(
      userAccount.cancelScheduledDate,
      userAccount.status,
    ),
  ],
);

/**
 * ユーザーアカウントとのリレーション
 */
export const userAccountRelations = relations(
  userAccounts,
  ({ one, many }) => ({
    /** 支払い */
    payments: many(payments),
    /** 決済詳細 */
    paymentTransactions: many(paymentTransactions),
    /** 支払い注文 */
    paymentOrders: many(paymentOrders),
    /** ユーザー */
    user: one(users, {
      fields: [userAccounts.userId],
      references: [users.id],
    }),
    /** ユーザーアカウントカード */
    userAccountCards: many(userAccountCards),
    /** ユーザー固有 */
    userPersonalization: one(userPersonalizations, {
      fields: [userAccounts.id],
      references: [userPersonalizations.userAccountId],
    }),
    /** クーポン利用履歴 */
    merchantCouponUsages: many(merchantCouponUsages),
  }),
);

/**
 * 利用者のパーソナライズ情報
 */
export const userPersonalizations = sqliteTable(
  "UserPersonalization",
  {
    /** 利用者ID */
    userAccountId: text()
      .unique()
      .notNull()
      .references(() => userAccounts.id),
    /** お住まいのエリア */
    providerArea: text(),
    /** 結婚しているか。未設定は未回答 */
    married: integer({ mode: "boolean" }),
    /** 子供の有無。未設定は未回答 */
    hasChildren: integer({ mode: "boolean" }),
    /** 興味分野。複数の場合はカンマ区切りのテキスト */
    interestedGenres: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (userPersonalization) => [
    /** ユーザーアカウントIDから検索するためのインデックス */
    index("userPersonalizationUserAccountIdIdx").on(
      userPersonalization.userAccountId,
    ),
  ],
);

/**
 * ユーザーパーソナライズとのリレーション
 */
export const userPersonalizationRelations = relations(
  userPersonalizations,
  ({ one, many }) => ({
    /** ユーザーの子供 */
    userChildren: many(userChildren),
    /** ユーザーアカウント */
    userAccount: one(userAccounts, {
      fields: [userPersonalizations.userAccountId],
      references: [userAccounts.id],
    }),
  }),
);

/**
 * 利用者の子供の生年月日の一覧
 */
export const userChildren = sqliteTable(
  "UserChildren",
  {
    /** 利用者のパーソナライズ情報ID */
    userPersonalizationId: text()
      .notNull()
      .references(() => userPersonalizations.id),
    /** 子供の生年月日(yyyyMMdd形式で保存する) */
    dateOfBirth: text().notNull(),
    /** 子供の性別（未設定はnull） */
    gender: text({
      enum: ChildGenderOptions,
    }),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (userChildren) => [
    /** ユーザーパーソナライズ情報IDから検索するためのインデックス */
    index("userChildrenUserPersonalizationIdIdx").on(
      userChildren.userPersonalizationId,
    ),
  ],
);

/**
 * ユーザーの子供とのリレーション
 */
export const userChildRelations = relations(userChildren, ({ one }) => ({
  /** ユーザーパーソナライズ */
  userPersonalization: one(userPersonalizations, {
    fields: [userChildren.userPersonalizationId],
    references: [userPersonalizations.id],
  }),
}));

/**
 * 利用者のカード情報
 */
export const userAccountCards = sqliteTable(
  "UserAccountCard",
  {
    /** 利用者ID */
    userAccountId: text()
      .unique()
      .notNull()
      .references(() => userAccounts.id),
    /** カード番号 */
    cardNo: text().notNull(),
    /** カードをactivateするためのPINコード */
    pinCode: text().notNull(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (userAccountCard) => [
    /** ユーザーアカウントIDから検索するためのインデックス */
    index("userAccountCardUserAccountIdIdx").on(userAccountCard.userAccountId),
  ],
);

/**
 * ユーザーアカウントカードとのリレーション
 */
export const userAccountCardRelations = relations(
  userAccountCards,
  ({ one }) => ({
    /** ユーザーアカウント */
    userAccount: one(userAccounts, {
      fields: [userAccountCards.userAccountId],
      references: [userAccounts.id],
    }),
  }),
);

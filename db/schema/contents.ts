import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { commonSchema } from "../schema";
import {
  ContentsStatusOptions,
  DisplayTargetOptions,
  SearchConditionEnum,
  SearchConditionOptions,
} from "./contents.enum";
import { ChildGenderOptions } from "./user.enum";
/**
 * コンテンツの表示対象属性の設定
 */
const contentsTargetAttributeFields = {
  displayTarget: text({
    enum: DisplayTargetOptions,
  })
    .notNull()
    .default("ALL"),
  /** 会員年齢の下限 */
  memberAgeMin: integer(),
  /** 会員年齢の上限 */
  memberAgeMax: integer(),
  /** 結婚している。未設定は未回答 */
  married: integer({ mode: "boolean" }),
  /** 子供がいる。未設定は未回答 */
  hasChildren: integer({ mode: "boolean" }),
  /** 子供の性別指定 */
  childGender: text({ enum: ChildGenderOptions }),
  /** 子供の年齢下限 */
  childAgeMin: integer(),
  /** 子供の年齢上限 */
  childAgeMax: integer(),
  /** 居住エリア（複数の場合はカンマ区切り） */
  residenceArea: text(),
  /** 興味ジャンル（複数の場合はカンマ区切り） */
  interestedGenres: text(),
};

/**
 * コンテンツの表示範囲の設定
 */
const contentsDisplayTargetFields = {
  ...contentsTargetAttributeFields,
  /** 表示開始日時 */
  displayStartAt: integer({ mode: "timestamp_ms" }),
  /** 表示終了日時 */
  displayEndAt: integer({ mode: "timestamp_ms" }),
};

/**
 * コンテンツ地域情報カテゴリ
 */
export const contentsLocalCategories = sqliteTable(
  "ContentsLocalCategory",
  {
    /** カテゴリ名 */
    name: text().notNull().unique(),
    /** スラッグ */
    slug: text().notNull().unique(),
    /** カテゴリ画像URL */
    image: text().notNull(),
    /** 表示優先度 */
    displayOrder: integer().notNull().default(0),
    /** 説明 */
    description: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsLocalCategory) => [
    /** カテゴリ名から検索するためのインデックス */
    index("contentsLocalCategoryNameIdx").on(contentsLocalCategory.name),
    /** スラッグから検索するためのインデックス */
    index("contentsLocalCategorySlugIdx").on(contentsLocalCategory.slug),
    /** 表示優先度から検索するためのインデックス */
    index("contentsLocalCategoryDisplayOrderIdx").on(
      contentsLocalCategory.displayOrder,
    ),
  ],
);

/**
 * コンテンツ手続きカテゴリ
 */
export const contentsProcessCategories = sqliteTable(
  "ContentsProcessCategory",
  {
    /** カテゴリ名 */
    name: text().notNull().unique(),
    /** 表示優先度 */
    displayOrder: integer().notNull().default(0),
    /** 表示対象の属性設定 */
    ...contentsTargetAttributeFields,
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsProcessCategory) => [
    /** カテゴリ名から検索するためのインデックス */
    index("contentsProcessCategoryNameIdx").on(contentsProcessCategory.name),
    /** 表示優先度から検索するためのインデックス */
    index("contentsProcessCategoryDisplayOrderIdx").on(
      contentsProcessCategory.displayOrder,
    ),
    /** 表示対象から検索するためのインデックス */
    index("contentsProcessCategoryDisplayTargetIdx").on(
      contentsProcessCategory.displayTarget,
    ),
  ],
);

/**
 * お知らせコンテンツ
 * 検索条件は、検索容易性を優先してあえてテーブル分離せず全てのフィールドを設定している。
 * コンテンツのbodyは一覧検索では利用せず、詳細ページでのみの利用となるため、
 * コンテンツの本文は別テーブルとして管理する。
 */
export const contentsInformation = sqliteTable(
  "ContentsInformation",
  {
    /** タイトル */
    title: text().notNull(),
    /** スラッグ */
    slug: text().notNull().unique(),
    /** 本文の頭100文字のテキスト情報 */
    heading: text(),
    /** 公開ステータス　初期値は非公開。手動で公開に設定する。 */
    status: text({
      enum: ContentsStatusOptions,
    })
      .notNull()
      .default("INACTIVE"),
    /** 遷移先URL */
    linkUrl: text(),
    /** 検索条件 */
    searchCondition: text({
      enum: SearchConditionOptions,
    })
      .notNull()
      .default(SearchConditionEnum.AND),
    /** 優先表示期間（日数） */
    priorityPeriod: integer().notNull().default(0),
    /** 優先表示開始日時 */
    priorityStartAt: integer({ mode: "timestamp_ms" }),
    /** 優先表示終了日時 */
    priorityEndAt: integer({ mode: "timestamp_ms" }),
    /** 表示範囲の設定 */
    ...contentsDisplayTargetFields,
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsInformation) => [
    /** タイトルから検索するためのインデックス */
    index("contentsInformationTitleIdx").on(contentsInformation.title),
    /** スラッグから検索するためのインデックス */
    index("contentsInformationSlugIdx").on(contentsInformation.slug),
    /** 居住エリアと作成日時から検索するためのインデックス */
    index("contentsInformationResidenceAreaCreatedAtIdx").on(
      contentsInformation.residenceArea,
      contentsInformation.createdAt,
    ),
    /** 興味ジャンルと作成日時から検索するためのインデックス */
    index("contentsInformationInterestedGenresCreatedAtIdx").on(
      contentsInformation.interestedGenres,
      contentsInformation.createdAt,
    ),
    /** ステータスと作成日時から検索するためのインデックス */
    index("contentsInformationStatusCreatedAtIdx").on(
      contentsInformation.status,
      contentsInformation.createdAt,
    ),
  ],
);

/**
 * お知らせコンテンツの本文
 */
export const contentsInformationBody = sqliteTable(
  "ContentsInformationBody",
  {
    /** お知らせコンテンツID */
    informationId: text()
      .notNull()
      .references(() => contentsInformation.id),
    /** 本文（リッチテキストのコンテンツ） */
    content: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsInformationBody) => [
    /** informationId から検索するためのインデックス */
    index("contentsInformationBodyInformationIdIdx").on(
      contentsInformationBody.informationId,
    ),
  ],
);

/**
 * お知らせコンテンツのリレーション
 */
export const contentsInformationRelations = relations(
  contentsInformation,
  ({ one }) => ({
    /** 本文 */
    body: one(contentsInformationBody, {
      fields: [contentsInformation.id],
      references: [contentsInformationBody.informationId],
    }),
  }),
);

/**
 * お知らせコンテンツ本文のリレーション
 */
export const contentsInformationBodyRelations = relations(
  contentsInformationBody,
  ({ one }) => ({
    /** お知らせコンテンツ */
    information: one(contentsInformation, {
      fields: [contentsInformationBody.informationId],
      references: [contentsInformation.id],
    }),
  }),
);

/**
 * 地域情報コンテンツ
 * 検索条件は、検索容易性を優先してあえてテーブル分離せず全てのフィールドを設定している。
 * コンテンツのbodyは一覧検索では利用せず、詳細ページでのみの利用となるため、
 * コンテンツの本文は別テーブルとして管理する。
 */
export const contentsLocal = sqliteTable(
  "ContentsLocal",
  {
    /** タイトル */
    title: text().notNull(),
    /** 一覧用テキスト */
    description: text().notNull(),
    /** スラッグ */
    slug: text().notNull().unique(),
    /** 本文の頭100文字のテキスト情報 */
    heading: text(),
    /** メイン画像URL */
    imageUrl: text().notNull(),
    /** カテゴリID */
    categoryId: text().references(() => contentsLocalCategories.id),
    /** 公開ステータス　初期値は非公開。手動で公開に設定する。 */
    status: text({
      enum: ContentsStatusOptions,
    })
      .notNull()
      .default("INACTIVE"),
    /** 遷移先URL */
    linkUrl: text(),
    /** 表示範囲の設定 */
    ...contentsDisplayTargetFields,
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsLocal) => [
    /** タイトルから検索するためのインデックス */
    index("contentsLocalTitleIdx").on(contentsLocal.title),
    /** スラッグから検索するためのインデックス */
    index("contentsLocalSlugIdx").on(contentsLocal.slug),
    /** 居住エリアと作成日時から検索するためのインデックス */
    index("contentsLocalResidenceAreaCreatedAtIdx").on(
      contentsLocal.residenceArea,
      contentsLocal.createdAt,
    ),
    /** 興味ジャンルと作成日時から検索するためのインデックス */
    index("contentsLocalInterestedGenresCreatedAtIdx").on(
      contentsLocal.interestedGenres,
      contentsLocal.createdAt,
    ),
    /** ステータスと作成日時から検索するためのインデックス */
    index("contentsLocalStatusCreatedAtIdx").on(
      contentsLocal.status,
      contentsLocal.createdAt,
    ),
    /** カテゴリIDから検索するためのインデックス */
    index("contentsLocalCategoryIdIdx").on(contentsLocal.categoryId),
  ],
);

/**
 * 地域情報の本文
 */
export const contentsLocalBody = sqliteTable(
  "ContentsLocalBody",
  {
    /** 地域情報ID */
    localId: text()
      .notNull()
      .references(() => contentsLocal.id),
    /** 本文（リッチテキストのコンテンツ） */
    content: text(),
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsLocalBody) => [
    /** localId から検索するためのインデックス */
    index("contentsLocalBodyLocalIdIdx").on(contentsLocalBody.localId),
  ],
);

/**
 * 地域情報のリレーション
 */
export const contentsLocalRelations = relations(contentsLocal, ({ one }) => ({
  /** 本文 */
  body: one(contentsLocalBody, {
    fields: [contentsLocal.id],
    references: [contentsLocalBody.localId],
  }),
  /** カテゴリ */
  category: one(contentsLocalCategories, {
    fields: [contentsLocal.categoryId],
    references: [contentsLocalCategories.id],
  }),
}));

/**
 * 地域情報本文のリレーション
 */
export const contentsLocalBodyRelations = relations(
  contentsLocalBody,
  ({ one }) => ({
    /** 地域情報 */
    local: one(contentsLocal, {
      fields: [contentsLocalBody.localId],
      references: [contentsLocal.id],
    }),
  }),
);

/**
 * 地域情報カテゴリのリレーション
 */
export const contentsLocalCategoriesRelations = relations(
  contentsLocalCategories,
  ({ many }) => ({
    /** 地域情報コンテンツ */
    locals: many(contentsLocal),
  }),
);

/**
 * 手続きコンテンツ
 * 検索条件は、検索容易性を優先してあえてテーブル分離せず全てのフィールドを設定している。
 * コンテンツのbodyは一覧検索では利用せず、詳細ページでのみの利用となるため、
 * コンテンツの本文は別テーブルとして管理する。
 */
export const contentsProcess = sqliteTable(
  "ContentsProcess",
  {
    /** 手続き名 */
    title: text().notNull(),
    /** 遷移先URL */
    linkUrl: text(),
    /** よく利用される手続きフラグ */
    frequentlyUsed: integer({ mode: "boolean" }),
    /** アイコン画像URL */
    iconUrl: text(),
    /** カテゴリID */
    categoryId: text().references(() => contentsProcessCategories.id),
    /** 公開ステータス　初期値は非公開。手動で公開に設定する。 */
    status: text({
      enum: ContentsStatusOptions,
    })
      .notNull()
      .default("INACTIVE"),
    /** 表示順位 */
    displayOrder: integer(),
    /** 表示範囲の設定 */
    ...contentsDisplayTargetFields,
    /** 共通スキーマ */
    ...commonSchema,
  },
  (contentsProcess) => [
    /** タイトルから検索するためのインデックス */
    index("contentsProcessTitleIdx").on(contentsProcess.title),
    /** 表示順位と作成日次の並び替え用インデックス */
    index("contentsProcessDisplayOrderCreatedAtIdx").on(
      contentsProcess.displayOrder,
      contentsProcess.createdAt,
    ),
    /** ステータスと作成日時から検索するためのインデックス */
    index("contentsProcessStatusCreatedAtIdx").on(contentsProcess.status),
    /** カテゴリIDから検索するためのインデックス */
    index("contentsProcessCategoryIdIdx").on(contentsProcess.categoryId),
  ],
);

/**
 * 手続きコンテンツのリレーション
 */
export const contentsProcessRelations = relations(
  contentsProcess,
  ({ one }) => ({
    /** カテゴリ */
    category: one(contentsProcessCategories, {
      fields: [contentsProcess.categoryId],
      references: [contentsProcessCategories.id],
    }),
  }),
);

/**
 * 手続きカテゴリのリレーション
 */
export const contentsProcessCategoriesRelations = relations(
  contentsProcessCategories,
  ({ many }) => ({
    /** 手続きコンテンツ */
    processes: many(contentsProcess),
  }),
);

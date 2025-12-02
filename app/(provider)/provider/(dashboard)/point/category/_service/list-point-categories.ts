import { siteConfig } from "@/app/_config/site-config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointCategories } from "@/db";
import { asc } from "drizzle-orm";

// 取得するカラムの型定義
type PointCategory = {
  id: string;
  name: string;
  fixed: boolean;
  displayOrder: number;
  description: string;
  createdAt: Date;
};

/**
 * ポイントカテゴリの取得クエリを実行
 */
async function fetchPointCategories(): Promise<PointCategory[]> {
  return db
    .select({
      id: pointCategories.id,
      name: pointCategories.name,
      fixed: pointCategories.fixed,
      displayOrder: pointCategories.displayOrder,
      description: pointCategories.description,
      createdAt: pointCategories.createdAt,
    })
    .from(pointCategories)
    .orderBy(asc(pointCategories.displayOrder), asc(pointCategories.name));
}

/**
 * 初期固定データの作成
 */
async function createInitialCategories(): Promise<void> {
  await db.insert(pointCategories).values(
    siteConfig.provider.settings.fixedPointType.map((type, index) => ({
      name: type.name,
      fixed: true,
      displayOrder: index,
      description: type.description,
    })),
  );
}

/**
 * ポイントカテゴリ一覧を返す
 */
export async function listPointCategories(): Promise<PointCategory[]> {
  // 認証チェック
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  let pointCategoryList = await fetchPointCategories();

  // データが存在しない場合は初期データを作成
  if (pointCategoryList.length === 0) {
    await createInitialCategories();
    pointCategoryList = await fetchPointCategories();
  }

  return pointCategoryList;
}

// 戻り値の型
export type ListPointCategoriesType = PointCategory[];

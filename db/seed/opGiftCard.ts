import { getId } from "@/core/lib/utils/id";
import { eq } from "drizzle-orm";
import {
  db,
  pointRewardOPGiftCardStockUploads,
  pointRewardOPGiftCardStocks,
  pointRewards,
  providerMembers,
} from "..";
import {
  OPGiftCardStockUploadOperationEnum,
  OPGiftCardStockUploadStatusEnum,
  PointRewardCategoryEnum,
} from "../schema/point.enum";
import { ActiveStatusEnum } from "../schema/user.enum";

/**
 * OPギフトコード在庫のシードデータを生成する
 *
 * [詳細]
 * - 開発・テスト用のOPギフトコードデータを投入
 * - 未使用カード: 100件
 * - 使用済みカード: 20件
 * - 削除済みカード: 5件
 */
export async function seedOPGiftCardStock() {
  // OP_GIFTカテゴリのpointRewardをすべて取得
  const opGiftRewards = await db
    .select({ id: pointRewards.id })
    .from(pointRewards)
    .where(eq(pointRewards.category, PointRewardCategoryEnum.OP_GIFT));

  if (opGiftRewards.length === 0) {
    return {
      unusedCards: [],
      activatedCards: [],
      deletedCards: [],
    };
  }

  // 各pointRewardに対してギフトコードを作成
  type GiftCardReturnType = {
    id: string;
    giftCode: string;
  };
  const allUnusedCards: GiftCardReturnType[] = [];
  const allActivatedCards: GiftCardReturnType[] = [];
  const allDeletedCards: GiftCardReturnType[] = [];

  for (const opGiftReward of opGiftRewards) {
    // 各pointRewardごとに独立したランダム4桁を生成
    const random4Digits = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");

    // 未使用カード (100件)
    const unusedCards = await db
      .insert(pointRewardOPGiftCardStocks)
      .values(
        Array.from({ length: 100 }, (_, i) => ({
          giftCode: `OPGIFT${random4Digits}${i.toString().padStart(6, "0")}`,
          pointRewardId: opGiftReward.id,
          activated: false,
          deleted: false,
        })),
      )
      .returning({
        id: pointRewardOPGiftCardStocks.id,
        giftCode: pointRewardOPGiftCardStocks.giftCode,
      });

    // 使用済みカード (20件)
    const activatedCards = await db
      .insert(pointRewardOPGiftCardStocks)
      .values(
        Array.from({ length: 20 }, (_, i) => ({
          giftCode: `OPGIFT${random4Digits}${(i + 100).toString().padStart(6, "0")}`,
          pointRewardId: opGiftReward.id,
          activated: true,
          activatedAt: new Date(
            Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
          ), // 過去30日以内にランダムで使用
          deleted: false,
        })),
      )
      .returning({
        id: pointRewardOPGiftCardStocks.id,
        giftCode: pointRewardOPGiftCardStocks.giftCode,
      });

    // 削除済みカード (5件)
    const deletedCards = await db
      .insert(pointRewardOPGiftCardStocks)
      .values(
        Array.from({ length: 5 }, (_, i) => ({
          giftCode: `OPGIFT${random4Digits}${(i + 120).toString().padStart(6, "0")}`,
          pointRewardId: opGiftReward.id,
          activated: false,
          deleted: true,
        })),
      )
      .returning({
        id: pointRewardOPGiftCardStocks.id,
        giftCode: pointRewardOPGiftCardStocks.giftCode,
      });

    allUnusedCards.push(...unusedCards);
    allActivatedCards.push(...activatedCards);
    allDeletedCards.push(...deletedCards);
  }

  return {
    unusedCards: allUnusedCards,
    activatedCards: allActivatedCards,
    deletedCards: allDeletedCards,
  };
}

/**
 * OPギフトコードアップロード履歴のシードデータを生成する
 *
 * [詳細]
 * - seedOPGiftCardStockで作成したカードに対応するアップロード履歴を作成
 * - 未使用カード100件 → 一括登録履歴（成功）
 * - 使用済みカード20件 → 一括登録履歴（成功）
 * - 削除済みカード5件 → 一括登録後に一括削除履歴（両方成功）
 */
export async function seedOPGiftCardStockUploads() {
  // OP_GIFTカテゴリのpointRewardをすべて取得
  const opGiftRewards = await db
    .select({ id: pointRewards.id })
    .from(pointRewards)
    .where(eq(pointRewards.category, PointRewardCategoryEnum.OP_GIFT));

  if (opGiftRewards.length === 0) {
    return;
  }

  // アップロードしたユーザー（自治体管理者）を取得
  const adminUser = await db
    .select({ userId: providerMembers.userId })
    .from(providerMembers)
    .where(eq(providerMembers.status, ActiveStatusEnum.ACTIVE))
    .limit(1)
    .get();

  if (!adminUser) {
    console.warn(
      "⚠️ 自治体管理者が見つかりませんでした。アップロード履歴をスキップします。",
    );
    return;
  }

  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  for (const opGiftReward of opGiftRewards) {
    // このpointRewardに紐づくギフトコードを取得
    const giftCards = await db
      .select({
        giftCode: pointRewardOPGiftCardStocks.giftCode,
        activated: pointRewardOPGiftCardStocks.activated,
        deleted: pointRewardOPGiftCardStocks.deleted,
      })
      .from(pointRewardOPGiftCardStocks)
      .where(eq(pointRewardOPGiftCardStocks.pointRewardId, opGiftReward.id))
      .orderBy(pointRewardOPGiftCardStocks.giftCode);

    // 未使用カード（activated=false, deleted=false）
    const unusedCards = giftCards.filter((c) => !c.activated && !c.deleted);
    // 使用済みカード（activated=true, deleted=false）
    const activatedCards = giftCards.filter((c) => c.activated && !c.deleted);
    // 削除済みカード（deleted=true）
    const deletedCards = giftCards.filter((c) => c.deleted);

    const uploadRecords: (typeof pointRewardOPGiftCardStockUploads.$inferInsert)[] =
      [];

    // 1. 未使用カード100件の一括登録履歴（1週間前、成功）
    if (unusedCards.length > 0) {
      uploadRecords.push({
        operationId: getId(),
        pointRewardId: opGiftReward.id,
        operation: OPGiftCardStockUploadOperationEnum.ADD,
        status: OPGiftCardStockUploadStatusEnum.SUCCESS,
        startCardNo: unusedCards[0].giftCode,
        endCardNo: unusedCards[unusedCards.length - 1].giftCode,
        recordCount: unusedCards.length,
        processed: unusedCards.length,
        uploadedAt: oneWeekAgo,
        uploadedById: adminUser.userId,
        createdAt: oneWeekAgo,
      });
    }

    // 2. 使用済みカード20件の一括登録履歴（2日前、成功）
    if (activatedCards.length > 0) {
      uploadRecords.push({
        operationId: getId(),
        pointRewardId: opGiftReward.id,
        operation: OPGiftCardStockUploadOperationEnum.ADD,
        status: OPGiftCardStockUploadStatusEnum.SUCCESS,
        startCardNo: activatedCards[0].giftCode,
        endCardNo: activatedCards[activatedCards.length - 1].giftCode,
        recordCount: activatedCards.length,
        processed: activatedCards.length,
        uploadedAt: twoDaysAgo,
        uploadedById: adminUser.userId,
        createdAt: twoDaysAgo,
      });
    }

    // 3. 削除済みカードの一括登録履歴（1週間前、成功）+ 一括削除履歴（1時間前、成功）
    if (deletedCards.length > 0) {
      const addOperationId = getId();
      const deleteOperationId = getId();

      // 一括登録（1週間前）
      uploadRecords.push({
        operationId: addOperationId,
        pointRewardId: opGiftReward.id,
        operation: OPGiftCardStockUploadOperationEnum.ADD,
        status: OPGiftCardStockUploadStatusEnum.SUCCESS,
        startCardNo: deletedCards[0].giftCode,
        endCardNo: deletedCards[deletedCards.length - 1].giftCode,
        recordCount: deletedCards.length,
        processed: deletedCards.length,
        uploadedAt: oneWeekAgo,
        uploadedById: adminUser.userId,
        createdAt: oneWeekAgo,
      });

      // 一括削除（1時間前）
      uploadRecords.push({
        operationId: deleteOperationId,
        pointRewardId: opGiftReward.id,
        operation: OPGiftCardStockUploadOperationEnum.DELETE,
        status: OPGiftCardStockUploadStatusEnum.SUCCESS,
        startCardNo: deletedCards[0].giftCode,
        endCardNo: deletedCards[deletedCards.length - 1].giftCode,
        recordCount: deletedCards.length,
        processed: deletedCards.length,
        uploadedAt: oneHourAgo,
        uploadedById: adminUser.userId,
        createdAt: oneHourAgo,
      });
    }

    // アップロード履歴を挿入
    if (uploadRecords.length > 0) {
      await db.insert(pointRewardOPGiftCardStockUploads).values(uploadRecords);
    }
  }
}

/**
 * OPギフトコード関連のシードデータを生成する
 */
export async function seedOPGiftCardRelatedData() {
  await seedOPGiftCardStock();
  await seedOPGiftCardStockUploads();
}

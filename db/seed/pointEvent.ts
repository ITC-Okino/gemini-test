import { DateTime } from "@/core/lib/date";
import {
  ActiveStatusEnum,
  db,
  merchantStores,
  merchants,
  paymentOrders,
  paymentTransactions,
  payments,
  pointCategories,
  pointEventToMerchantStore,
  pointEvents,
  providerDivisions,
} from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import {
  PaymentTransactionOperationTypeEnum,
  PaymentTransactionTypeEnum,
  PaymentTransactionVolumeTypeEnum,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import {
  PointEventApplicationStatusEnum,
  PointEventApplicationStatusOptions,
  PointEventPointConditionOptions,
} from "@/db/schema/point.enum";
import { rand } from "@ngneat/falso";
import { addDays } from "date-fns";
import { and, eq } from "drizzle-orm";

const now = DateTime.now().toJSDate();

// ポイント付与実績を作成するデータ件数
const paymentCount = 2;

/**
 * ポイントカテゴリーを作成
 */
async function seedPointCategory() {
  const pointCategoryNames = [
    "決済・クーポン",
    "地域イベントクーポン",
    "地域活動クーポン",
    "ボランティアクーポン",
  ];

  // ポイント種別を10件作成
  return await db
    .insert(pointCategories)
    .values(
      pointCategoryNames.map((name, i) => ({
        name,
        description: `${name}の説明文です。`,
        displayOrder: i + 1,
        fixed: i < 2, // 最初の2件は固定表示
      })),
    )
    .returning({ id: pointCategories.id });
}

type PointEventList = {
  id: string;
  validFrom: Date;
  validTo: Date;
  merchantId: string | null;
  rewardPoint: number;
}[];

async function seedPointEvent({
  pointCategoryIds,
  providerDivisionList,
  isCreateMerchant = false,
}: {
  pointCategoryIds: { id: string }[];
  providerDivisionList: { id: string }[];
  isCreateMerchant?: boolean;
}) {
  const merchant = isCreateMerchant
    ? await db
        .select({ id: merchants.id, name: merchants.name })
        .from(merchants)
        .limit(1)
        .get()
    : null;
  if (isCreateMerchant && !merchant) {
    throw new Error("加盟店が見つかりません");
  }

  // 店舗を取得
  const merchantStore =
    isCreateMerchant && merchant
      ? await db
          .select({
            id: merchantStores.id,
          })
          .from(merchantStores)
          .where(
            and(
              eq(merchantStores.merchantId, merchant.id),
              eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
              eq(merchantStores.published, true),
            ),
          )
          .limit(1)
          .get()
      : null;
  if (isCreateMerchant && !merchantStore) {
    throw new Error("加盟店の店舗が見つかりません");
  }

  const pointEventNames = [
    "お買い物でポイント還元", // 開催前
    "地域のお祭り参加特典",
    "ゴミ分別エコポイント",
    "地域清掃ボランティア特典",
    "高齢者見守り活動ポイント",
    "地域イベントスタッフ特典",
    "子育て支援施設利用特典",
    "健康診断受診ポイント",
    "図書館利用ポイント",
    "地域スポーツ教室参加特典", // 開催終了
  ];

  // 各商品種別でポイントイベントを作成する数（公開3件、交換期限切れ1件、非公開1件、）
  const pointEventCount = isCreateMerchant
    ? 5 + PointEventApplicationStatusOptions.length - 1
    : 5;

  // 現在日時を基準に、ポイントイベントを10件作成
  const pointEventList = await db
    .insert(pointEvents)
    .values(
      Array.from({ length: pointEventCount }).map((_, i) => {
        const name = pointEventNames[Math.min(i, pointEventNames.length - 1)];
        // i < 1: 開催前
        // 2 <= i < 最後の1件: 開催中
        // 最後の1件: 開催終了
        const validFrom =
          i < 1
            ? addDays(now, 7) // 開催前は開始日は1週間後から
            : i >= pointEventNames.length - 1
              ? addDays(now, -14) // 開催中は終了日は2週間前から
              : addDays(now, -7); // 開催終了は開始日は1週間前から

        const validTo =
          i < 1
            ? addDays(now, 14) // 開催前は終了日は2週間後まで
            : i >= pointEventNames.length - 1
              ? addDays(now, -7) // 開催中は終了日は1週間前まで
              : addDays(now, 7); // 開催終了は終了日は1週間後まで

        // 上限ポイント数
        const limitPoint =
          i === 1
            ? (i + 1) * 100 * paymentCount + 1 // 上限達成（追加で獲得できないが、上限に達してはいないケース想定）
            : (i + 1) * 100 * (paymentCount + 3); // 上限未達

        // 申請ステータス
        const applicationStatus = isCreateMerchant
          ? PointEventApplicationStatusOptions[
              Math.min(i, PointEventApplicationStatusOptions.length - 1)
            ]
          : null;

        return {
          name: `${name} ${isCreateMerchant ? ` - ${merchant?.name}` : ""}`,
          rewardPoint: (i + 1) * 100,
          pointCategoryId: pointCategoryIds[i % pointCategoryIds.length].id,
          pointCondition: rand(PointEventPointConditionOptions),
          limitPoint,
          merchantId: merchant ? merchant.id : null,
          validFrom,
          validTo,
          latitude: i % 2 === 0 ? 35.6812 + (Math.random() - 0.5) * 0.1 : null,
          longitude:
            i % 2 === 0 ? 139.7671 + (Math.random() - 0.5) * 0.1 : null,
          providerDivisionId: isCreateMerchant
            ? null
            : i % 2 === 0
              ? null
              : rand(providerDivisionList).id,
          description: `${name}の備考（内部用確認メモ）`,
          applicationStatus,
        } satisfies typeof pointEvents.$inferInsert;
      }),
    )
    .returning({
      id: pointEvents.id,
      rewardPoint: pointEvents.rewardPoint,
      validFrom: pointEvents.validFrom,
      validTo: pointEvents.validTo,
      merchantId: pointEvents.merchantId,
      applicationStatus: pointEvents.applicationStatus,
    });

  return {
    pointEventList,
    merchant,
    merchantStore,
  };
}

/**
 * ポイントイベントと店舗のリレーションを作成
 *
 * @param pointEventList ポイントイベントリスト
 * @param merchantStore 店舗
 * @returns ポイントイベントと店舗のリレーション
 */
async function seedPointEventToMerchantStore({
  pointEventList,
  merchantStore,
}: {
  pointEventList: PointEventList;
  merchantStore: { id: string };
}) {
  await db
    .insert(pointEventToMerchantStore)
    .values(
      pointEventList.map((pointEvent) => ({
        pointEventId: pointEvent.id,
        merchantStoreId: merchantStore.id,
      })),
    )
    .returning({
      id: pointEventToMerchantStore.id,
    });
}

/**
 * ポイント付与実績を作成
 */
async function seedPaymentTransaction({
  pointEventList,
  userAccountId,
}: {
  pointEventList: PointEventList;
  userAccountId: string;
}) {
  // paymentOrderを作成
  const paymentOrderList = await db
    .insert(paymentOrders)
    .values(
      Array.from({ length: paymentCount * pointEventList.length }).map(() => ({
        userAccountId,
      })),
    )
    .returning({ id: paymentOrders.id });

  // 決済情報を作成
  const paymentList = await db
    .insert(payments)
    .values(
      pointEventList.flatMap((pointEvent, pointEventIndex) =>
        Array.from({ length: paymentCount }).map((_, paymentIndex) => {
          const tranAt =
            pointEventIndex === paymentCount - 1
              ? DateTime.now().minus({ year: 1 }).toJSDate()
              : addDays(now, -pointEventIndex);

          return {
            type: PaymentTypeEnum.POINT_EVENT,
            status: ProcessStatusEnum.SUCCESS,
            price: pointEvent.rewardPoint,
            valueBalance: 0,
            pointBalance: 0,
            paymentOrderId:
              paymentOrderList[pointEventIndex * paymentCount + paymentIndex]
                .id,
            userAccountId,
            pointEventId: pointEvent.id,
            merchantId: pointEvent.merchantId,
            tranAt,
            createdAt: tranAt,
            updatedAt: tranAt,
          } satisfies typeof payments.$inferInsert;
        }),
      ),
    )
    .returning({
      id: payments.id,
      price: payments.price,
      tranAt: payments.tranAt,
      createdAt: payments.createdAt,
      updatedAt: payments.updatedAt,
    });

  // paymentTransactionを作成
  await db.insert(paymentTransactions).values(
    paymentList.map((payment, index) => ({
      paymentId: payment.id,
      userAccountId,
      type: PaymentTransactionTypeEnum.POINT,
      operationType: PaymentTransactionOperationTypeEnum.CHARGE,
      status: ProcessStatusEnum.SUCCESS,
      volume: payment.price,
      volumeType: PaymentTransactionVolumeTypeEnum.POINT,
      orderNo: `ORDER${String(index + 1).padStart(5, "0")}`,
      reqNo: `REQ${String(index + 1).padStart(5, "0")}`,
      pointCharged: payment.price,
      tranAt: payment.tranAt,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    })),
  );
}

/**
 * ポイント関連のデータをseedする
 */
export async function seedPointEventRelatedData({
  userAccountId,
}: {
  userAccountId: string;
}) {
  const pointCategoryIds = await seedPointCategory();

  const providerDivisionList = await db.select().from(providerDivisions);

  // ポイントイベントを作成
  const { pointEventList: providerPointEventList } = await seedPointEvent({
    pointCategoryIds,
    providerDivisionList,
  });

  const { pointEventList: merchantPointEventList, merchantStore } =
    await seedPointEvent({
      pointCategoryIds,
      providerDivisionList,
      isCreateMerchant: true,
    });

  // ポイントイベントと店舗のリレーションを作成
  if (!merchantStore) {
    throw new Error("加盟店の店舗が見つかりません");
  }
  await seedPointEventToMerchantStore({
    pointEventList: merchantPointEventList.slice(0, 3),
    merchantStore,
  });

  // ポイント付与実績を作成
  await seedPaymentTransaction({
    pointEventList: [
      ...providerPointEventList,
      // 加盟店作成のポイントイベントからDraftを除外する
      ...merchantPointEventList.filter(
        (pointEvent) =>
          pointEvent.applicationStatus !==
          PointEventApplicationStatusEnum.DRAFT,
      ),
    ],
    userAccountId,
  });
}

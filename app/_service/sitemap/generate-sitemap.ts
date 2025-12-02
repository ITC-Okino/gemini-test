import { DateTime } from "@/core/lib/date";
import { db } from "@/db";
import {
  ActiveStatusEnum,
  contentsInformation,
  contentsLocal,
  merchantStores,
  merchants,
} from "@/db/schema";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq, gt, isNull, lte, or } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";

// 基本ページのURL
const STATIC_URLS = [
  "/",
  "/home",
  "/local",
  "/process",
  "/stores",
  "/contents",
] as const;

/**
 * サイトマップを生成する。
 * 24時間キャッシュされます。
 */
export const generateSitemap = unstable_cache(
  async (): Promise<MetadataRoute.Sitemap> => {
    // 基本ページのサイトマップを生成
    const now = DateTime.now().toJSDate();
    const sitemap: MetadataRoute.Sitemap = STATIC_URLS.map((url) => ({
      url,
      lastModified: now,
    }));

    // コンテンツページのサイトマップを生成
    // ローカルコンテンツ（アクティブなもののみ）
    const localContents = await db
      .select({
        slug: contentsLocal.slug,
        updatedAt: contentsLocal.updatedAt,
      })
      .from(contentsLocal)
      .where(
        and(
          eq(contentsLocal.status, ContentsStatusEnum.ACTIVE),
          // リンクが null もしくは空文字の場合のみ取得
          or(isNull(contentsLocal.linkUrl), eq(contentsLocal.linkUrl, "")),
        ),
      );

    // コンテンツのURLを追加
    for (const content of localContents) {
      sitemap.push({
        url: `/contents/local/${content.slug}`,
        lastModified: content.updatedAt,
      });
    }

    // お知らせコンテンツ（アクティブなもののみ）
    const infoContents = await db
      .select({
        slug: contentsInformation.slug,
        updatedAt: contentsInformation.updatedAt,
      })
      .from(contentsInformation)
      .where(
        and(
          // 公開中のみ
          eq(contentsInformation.status, ContentsStatusEnum.ACTIVE),
          // 公開開始日が過去日で、公開終了日が未来のもののみ
          or(
            lte(contentsInformation.displayStartAt, now),
            isNull(contentsInformation.displayStartAt),
          ),
          or(
            gt(contentsInformation.displayEndAt, now),
            isNull(contentsInformation.displayEndAt),
          ),
          // リンクが null もしくは空文字の場合のみ取得
          or(
            isNull(contentsInformation.linkUrl),
            eq(contentsInformation.linkUrl, ""),
          ),
        ),
      );

    for (const content of infoContents) {
      sitemap.push({
        url: `/contents/info/${content.slug}`,
        lastModified: content.updatedAt,
      });
    }

    // 店舗ページのサイトマップを生成（公開されているもののみ）
    const stores = await db
      .select({
        id: merchantStores.id,
        updatedAt: merchantStores.updatedAt,
      })
      .from(merchantStores)
      .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
      .where(
        and(
          eq(merchants.status, ActiveStatusEnum.ACTIVE),
          eq(merchantStores.published, true),
          eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        ),
      );

    // 店舗のURLを追加
    for (const store of stores) {
      sitemap.push({
        url: `/stores/${store.id}`,
        lastModified: store.updatedAt,
      });
    }

    return sitemap;
  },
  ["sitemap"],
  {
    revalidate: 86400, // 24時間
  },
);

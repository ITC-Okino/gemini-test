import ContentLocalDetailsCard from "@/app/(user)/(top)/local/_components/content-local-details-card";
import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import { DashboardShell } from "@/core/components/shell";
import { contentsLocalCategories, db } from "@/db";
import type { Metadata } from "next";
import Image from "next/image";
import { getContentLocalCategory } from "../_service/get-content-local-category";
import { listRelatedContentLocal } from "../_service/list-related-content-local";
import { getCategoryMetadata } from "./_service/get-category-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

/** 24時間キャッシュ */
export const revalidate = 86400;

/**
 * コンテンツのスラグをビルド時に用意しておく。
 */
export async function generateStaticParams() {
  const categories = await db
    .select({ slug: contentsLocalCategories.slug })
    .from(contentsLocalCategories);

  return categories.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // メタデータ用の最小限のカテゴリ情報を取得
  const { slug } = await params;
  const category = await getCategoryMetadata({ slug });

  return {
    title: `${category.name}｜${siteConfig.name}`,
    openGraph: {
      title: `${category.name}｜${siteConfig.name}`,
    },
  };
}

/**
 * [概要]
 * 各自治体スーパーアプリのトップページ（地域情報）
 */
export default async function Page({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const category = await getContentLocalCategory({ slug });
  const locals = await listRelatedContentLocal({ categoryId: category.id });

  return (
    <DashboardShell className="gap-0">
      <Subheader title={category.name} backButton />

      <div className="flex flex-col gap-3">
        <Image
          src={category.imageUrl}
          alt={category.name}
          width={380}
          height={180}
          className="h-[180px] w-full object-cover"
        />
        <p className="p-3">{category.description}</p>
      </div>

      <div className="flex flex-col gap-3 p-3">
        <h3 className="my-4 font-bold text-base">
          {category.name}に関する記事一覧
        </h3>

        {locals.map((local) => (
          <ContentLocalDetailsCard
            key={local.id}
            title={local.title}
            thumbnailUrl={local.imageUrl}
            link={{ href: local.linkUrl || `/contents/local/${local.slug}` }}
          />
        ))}
      </div>
    </DashboardShell>
  );
}

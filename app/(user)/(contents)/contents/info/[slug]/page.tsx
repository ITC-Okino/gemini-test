import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import Viewer from "@/core/components/editor/viewer";
import { buttonVariants } from "@/core/components/ui/button";
import { convertCachedDate } from "@/core/lib/date";
import { contentsInformation, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq, isNull, or } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { getContentInformation } from "../_service/get-content-information";
import { getInfoMetadata } from "./_service/get-info-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

/** 24時間キャッシュ */
export const revalidate = 86400;

/**
 * コンテンツのスラグをビルド時に用意しておく。
 */
export async function generateStaticParams() {
  const contents = await db
    .select({ slug: contentsInformation.slug })
    .from(contentsInformation)
    .where(
      and(
        eq(contentsInformation.status, ContentsStatusEnum.ACTIVE),
        // リンクが null もしくは空文字の場合のみ取得
        or(
          isNull(contentsInformation.linkUrl),
          eq(contentsInformation.linkUrl, ""),
        ),
      ),
    );

  return contents.map((content) => ({
    slug: content.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // メタデータ用の最小限のお知らせ情報を取得
  const { slug } = await params;
  const info = await getInfoMetadata({ slug });

  return {
    title: `${info.title}｜${siteConfig.name}`,
    openGraph: {
      title: `${info.title}｜${siteConfig.name}`,
    },
  };
}

/**
 * [概要]
 * お知らせの詳細ページ。
 */
export default async function Page({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const content = await getContentInformation({ slug });

  return (
    <div className="mb-6 flex flex-grow flex-col">
      <Subheader title="お知らせ" backButton />

      <article className="flex flex-grow flex-col py-6 pt-6">
        <h1 className="mb-5 px-4 font-sans font-semibold text-3xl">
          {content.title}
        </h1>

        <p className="mb-1 px-4 text-muted-foreground">
          {convertCachedDate(content.createdAt).toFormat("yyyy年M月d日")}
        </p>

        {content.body ? <Viewer content={content.body} /> : null}
      </article>

      <div className="p-4">
        <Link
          href="/home"
          className={buttonVariants({
            variant: "secondary",
            className: "w-full",
          })}
          prefetch={false}
        >
          {siteConfig.name}TOPへ
        </Link>
      </div>
    </div>
  );
}

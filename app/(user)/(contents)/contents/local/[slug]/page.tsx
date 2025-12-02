import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import Viewer from "@/core/components/editor/viewer";
import { buttonVariants } from "@/core/components/ui/button";
import { contentsLocal, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { and, eq, isNull, or } from "drizzle-orm";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getContentLocal } from "../_service/get-content-local";
import { getLocalMetadata } from "./_service/get-local-metadata";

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
    .select({ slug: contentsLocal.slug })
    .from(contentsLocal)
    .where(
      and(
        eq(contentsLocal.status, ContentsStatusEnum.ACTIVE),
        // リンクが null もしくは空文字の場合のみ取得
        or(isNull(contentsLocal.linkUrl), eq(contentsLocal.linkUrl, "")),
      ),
    );

  return contents.map((content) => ({
    slug: content.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // メタデータ用の最小限の記事情報を取得
  const { slug } = await params;
  const local = await getLocalMetadata({ slug });

  return {
    title: `${local.title}｜${siteConfig.name}`,
    openGraph: {
      title: `${local.title}｜${siteConfig.name}`,
    },
  };
}

/**
 * [概要]
 * 地域情報の詳細ページ。
 */
export default async function Page({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const local = await getContentLocal({ slug });

  return (
    <div className="mb-6 flex flex-grow flex-col gap-0">
      <Subheader title={local.categoryName || "地域情報"} backButton />

      <Image
        src={local.imageUrl}
        alt={local.title}
        width={380}
        height={180}
        className="h-[180px] w-full object-cover"
      />

      <article className="flex flex-grow flex-col py-6">
        <h1 className="mb-1 px-4 font-sans font-semibold text-3xl">
          {local.title}
        </h1>

        {local.body ? <Viewer content={local.body} /> : null}
      </article>

      <div className="p-4">
        <Link
          href="/local"
          className={buttonVariants({
            variant: "secondary",
            className: "w-full",
          })}
          prefetch={false}
        >
          地域情報トップに戻る
        </Link>
      </div>
    </div>
  );
}

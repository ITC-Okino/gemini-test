import { buttonVariants } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ListPersonalizedContentLocalResponse } from "../_service/list-personalized-content-local";
import ContentLocalDetailsCard from "./content-local-details-card";
import ContentLocalHeroCard from "./content-local-hero-card";

type Props = {
  category: ListPersonalizedContentLocalResponse["categorized"][number];
};

/**
 * [概要]
 * パーソナライズコンテンツのカテゴリカードを表示する。
 */
export default function ContentLocalCategoryCard({ category }: Props) {
  return category.locals.length > 0 ? (
    <Card className="flex flex-col gap-4 p-3">
      <ContentLocalHeroCard
        title={category.name}
        backgroundUrl={category.imageUrl}
        link={{
          href: `/contents/local/category/${category.slug}`,
        }}
      />

      <div className="flex flex-col gap-4">
        {category.locals.map((local) => (
          <ContentLocalDetailsCard
            key={local.id}
            title={local.title}
            description={local.description}
            thumbnailUrl={local.imageUrl}
            link={{ href: local.linkUrl || `/contents/local/${local.slug}` }}
          />
        ))}
      </div>

      <Link
        href={`/contents/local/category/${category.slug}`}
        className={buttonVariants({
          variant: "ghost",
        })}
      >
        <div className="w-full text-center">記事一覧へ</div>
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </Card>
  ) : null;
}

import { DashboardShell } from "@/core/components/shell";
import HomeTab from "../_components/home-tab";
import ContentLocalCategoryCard from "./_components/content-local-category-card";
import ContentLocalHeroCard from "./_components/content-local-hero-card";
import { listPersonalizedContentLocal } from "./_service/list-personalized-content-local";

/**
 * [概要]
 * 各自治体スーパーアプリのトップページ（地域情報）
 */
export default async function Page() {
  const locals = await listPersonalizedContentLocal();

  return (
    <>
      {/* タブ */}
      <HomeTab tab="local" />

      {/** コンテンツ */}
      <DashboardShell className="px-3 pt-4">
        <div className="flex flex-col gap-3">
          {locals.categorized.map((category) => (
            <ContentLocalCategoryCard key={category.id} category={category} />
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {locals.uncategorized.map((local) => (
            <ContentLocalHeroCard
              key={local.id}
              title={local.title}
              description={local.description}
              backgroundUrl={local.imageUrl}
              link={{
                href: local.linkUrl ?? `/contents/local/${local.slug}`,
                external: !!local.linkUrl,
              }}
            />
          ))}
        </div>
      </DashboardShell>
    </>
  );
}

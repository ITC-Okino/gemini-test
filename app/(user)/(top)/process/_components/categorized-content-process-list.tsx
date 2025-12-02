import AppLinks from "../../../_components/app-links";
import { listPersonalizedContentProcess } from "../_service/list-personalized-content-process";

/**
 * カテゴリーごとの手続きリスト
 */
export async function CategorizedContentProcessList() {
  const processes = await listPersonalizedContentProcess();

  return (
    <div className="flex flex-col gap-5">
      {processes.categorized.map((category) =>
        category.contents.length > 0 ? (
          <AppLinks
            key={category.id}
            title={category.name}
            links={category.contents.map((process) => ({
              name: process.title,
              url: process.linkUrl,
              icon: process.iconUrl,
            }))}
          />
        ) : null,
      )}
    </div>
  );
}

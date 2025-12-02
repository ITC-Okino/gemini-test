import PlatformLinkPlaneButton from "@/app/_components/platform-link-button";
import { siteConfig } from "@/app/_config/site-config";
import { Card } from "@/core/components/ui/card";

/**
 * よく使うアプリケーション（特大）
 */
export default function UtilityEmphasizedApps() {
  const links = siteConfig.provider.link?.utilityEmphasizedApps;
  if (!links || links.length <= 0) return null;

  return (
    <div className="flex justify-evenly gap-2.5">
      {links.map((link) => (
        <PlatformLinkPlaneButton
          key={link.name}
          url={link.url}
          className="aspect-square h-auto w-full overflow-hidden"
        >
          <Card className="flex h-full w-full flex-col gap-2 rounded-xl p-[12%] hover:bg-accent hover:text-accent-foreground">
            {typeof link.icon === "string" ? (
              <img
                src={link.icon}
                alt={link.name}
                className="m-auto h-full w-auto rounded-xl object-contain mix-blend-multiply"
              />
            ) : (
              <link.icon className="m-auto h-full w-auto rounded-xl" />
            )}
            <div className="text-center font-bold text-sm sm:text-base">
              {link.name}
            </div>
          </Card>
        </PlatformLinkPlaneButton>
      ))}
    </div>
  );
}

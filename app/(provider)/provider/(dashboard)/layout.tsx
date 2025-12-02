import { ProviderSidebar } from "@/app/_components/provider-sidebar";
import { siteConfig } from "@/app/_config/site-config";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/core/components/ui/breadcrumb";
import { Separator } from "@/core/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/core/components/ui/sidebar";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isSuperUser } from "@/core/lib/role/utils";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";

// このルートは全てdynamic
export const dynamic = "force-dynamic";

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default async function ProviderDashboardLayout(
  props: DashboardLayoutProps,
) {
  const { children } = props;

  const user = await checkCurrentUser();
  const isSuper = isSuperUser(user);
  const isProviderAdmin = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });
  return (
    <SidebarProvider>
      <ProviderSidebar
        user={{
          name: isSuper
            ? "スーパーユーザー"
            : (user.providerMember?.name ?? ""),
          email: user.email ?? "",
        }}
        isSuperUser={isSuper}
        isProviderAdmin={isProviderAdmin}
        isOdakyuOneOPGiftEnabled={isOdakyuOneOPGiftEnabled}
      />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1 size-4" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {`${siteConfig.provider.prefecture}${siteConfig.provider.name}`}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <main className="w-full bg-color-muted-background p-4 sm:px-10 sm:pt-6 sm:pb-10">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

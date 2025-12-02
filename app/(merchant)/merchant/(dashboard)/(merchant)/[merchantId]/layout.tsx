import { MerchantSidebar } from "@/app/_components/merchant-sidebar";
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
import { getMerchant } from "../../_service/get-merchant";

// このルートは全てdynamic
export const dynamic = "force-dynamic";

interface DashboardLayoutProps {
  children?: React.ReactNode;
  params: Promise<{
    merchantId: string;
  }>;
}

/**
 * 加盟店向けアプリのレイアウト
 */
export default async function MerchantLayout(props: DashboardLayoutProps) {
  const params = await props.params;
  const { children } = props;
  // ユーザーがログインしていない場合はログイン画面にリダイレクト
  const user = await checkCurrentUser();

  // 自治体担当者、もしくは、その上位権限を持つユーザーかどうか
  const canProviderAccess = user
    ? checkUserAccess("provider", {
        user,
        returnType: "boolean",
      })
    : false;
  const isSuper = user ? isSuperUser(user) : false;

  const providerMember = user ? user.providerMember : undefined;

  const merchantMember = user ? user.merchantMember : undefined;

  const merchant = await getMerchant({ merchantId: params.merchantId });

  return (
    <SidebarProvider>
      <MerchantSidebar
        user={{
          name: isSuper
            ? "スーパーユーザー"
            : canProviderAccess
              ? (providerMember?.name ?? "")
              : (merchantMember?.name ?? ""),
          email: user.email ?? "",
        }}
        canProviderAccess={canProviderAccess}
        merchantId={params.merchantId}
      />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1 h-4 w-4" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {`${siteConfig.provider.prefecture}${siteConfig.provider.name}`}
                </BreadcrumbPage>
              </BreadcrumbItem>
              /
              <BreadcrumbItem>
                <BreadcrumbPage>{merchant.name}</BreadcrumbPage>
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

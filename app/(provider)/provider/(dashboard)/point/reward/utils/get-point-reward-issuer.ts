import { siteConfig } from "@/app/_config/site-config";

type Props = {
  isCreatedMerchant: boolean;
  merchantName?: string;
  providerDivisionName?: string;
};

/**
 * 商品発行元の表示名を取得する
 *
 * - 加盟店作成の場合は加盟店名を返す
 * - 自治体の場合は自治体名 + 部門名を返す
 */
export function getPointRewardIssuer({
  isCreatedMerchant,
  merchantName,
  providerDivisionName,
}: Props) {
  const providerName = `${siteConfig.provider.name}`;

  // 作成加盟店が存在する場合は作成加盟店名を返す
  if (isCreatedMerchant && merchantName) {
    return merchantName;
  }

  // 自治体の場合は自治体名 + 部門名を返す
  return providerDivisionName
    ? `${providerName} ${providerDivisionName}`
    : providerName;
}

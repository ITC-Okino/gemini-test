/**
 * 決済が以下の場合は無効にする。
 *
 * - データが存在しない
 * - 決済済み
 * - 最新でない
 * - 有効期限切れ
 */
export function isInactivePaymentOrder(props: {
  data?: unknown;
  isPaid?: boolean;
  isLatest?: boolean;
  isExpired?: boolean;
}) {
  return (
    !props.data ||
    props.isPaid === true ||
    props.isLatest === false ||
    props.isExpired === true
  );
}

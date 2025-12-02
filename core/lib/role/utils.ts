/**
 * スーパーユーザーかどうか。
 */
export function isSuperUser(user: { email: string | null }) {
  const adminEmails = process.env.ADMIN_ROLE_EMAILS?.split(",") ?? [];
  if (!user.email) return false;
  return adminEmails.includes(user.email);
}

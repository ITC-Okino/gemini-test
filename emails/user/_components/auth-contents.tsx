import { dateFormat } from "@/core/lib/date";
import { Button, Link, Text } from "@react-email/components";
import { baseButton, baseText } from "../_config/styles";

/**
 * 認証に関するコンテンツをレンダリングするコンポーネント。
 */
export function AuthContents({
  authUrl,
  authExpiresAt,
}: {
  authUrl: string;
  authExpiresAt: Date;
}) {
  return (
    <>
      {/* 認証リンク */}
      <Button
        href={authUrl}
        style={{
          ...baseButton,
          backgroundColor: "#000",
          margin: "0 0 10px 0",
        }}
      >
        認証してログイン
      </Button>
      <Text
        style={{
          ...baseText,
          margin: "10px 0 30px 0",
        }}
      >
        {dateFormat(authExpiresAt, "yyyy年M月d日 HH:mm")}まで有効
      </Text>

      {/* 認証リンク（ボタンが機能しない場合用のURL） */}
      <Text
        style={{
          ...baseText,
          margin: "30px 0 10px 0",
        }}
      >
        上記のボタンで正常に認証ができない場合は、以下のURLをコピーしブラウザで開くことでご利用いただけます。
      </Text>
      <Link
        href={authUrl}
        style={{
          color: "#000",
          fontWeight: "bold",
        }}
      >
        {authUrl}
      </Link>

      <Text
        style={{
          ...baseText,
          margin: "30px 0 0 0",
        }}
      >
        ※このURLは一度だけ有効です。有効期限を過ぎた場合、またはURLが開けない場合は、再度認証を行って新しいURLを取得してください。
      </Text>
    </>
  );
}

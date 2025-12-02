import { Head } from "@react-email/components";

export default function EmailHead({
  title = "【サンプルTODO】お知らせ",
}: {
  title: string;
}) {
  return (
    <Head>
      <title>{title}</title>
      {/* ダークモードを無効にする */}
      <meta name="color-scheme" content="light only" />
      <meta name="supported-color-schemes" content="light only" />
    </Head>
  );
}

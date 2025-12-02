/**
 * フォームのサブテキスト定数
 */
export const subtexts = {
  // アカウント関連
  loginEmail: "店舗アプリにログインするためのアドレスを登録してください。",
  phoneNumber: "ハイフンなしで入力してください",

  // 店舗関連
  terminalIds:
    "加盟店が店舗登録時に利用可能な端末IDをメモしてください。加盟店は内容を確認することができます。",

  // 位置情報関連
  mapPosition: "店舗の場所をピンで指定し、座標を取得してください",

  // コンテンツ関連
  titleLength: "15文字から60文字程度が目安です。",
  descriptionLength: "30文字以上65文字以内が目安です。",
  squareImage: "推奨サイズ：120pxの正方形画像",

  // カード在庫関連
  cardStockAlert: "残りカード枚数がこの数値以下に通知されます",

  // OPギフトコード在庫関連
  opGiftCardStockAlert: "残りコード件数がこの数値以下に通知されます",

  // 表示設定関連
  displayAll: "全員に表示されます",
  displayPriority: "優先して表示する条件を設定できます",

  // お知らせ関連
  contentsPriorityPeriod:
    "お知らせを優先的に表示させる期間を選択してください。期間を過ぎても非公開にはなりません。",

  // 地域情報関連
  localDescription:
    "タイトルとセットでリストに表示できるテキストです。60文字以内が目安です。",

  // 画像関連
  imageSubText: "推奨サイズ：120pxの正方形画像",
} as const;

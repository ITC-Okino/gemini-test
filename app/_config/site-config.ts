import type { SiteConfig } from "@/core/types/config";

export const siteConfig: SiteConfig = {
  // サービス名称
  name: "まちポ",
  // サービス説明
  description:
    "まちポでつながる。まちがもっと楽しく、もっと便利に！「こまポ」は、地域のイベントや活動に参加するとポイントが貯まり、狛江市内の協力店のお得な商品やサービスに使えます。市民の皆さん一人ひとりの思いが繋がる、狛江スタイルの共助型コミュニティの実現に向けて、「こまポ」で地域の輪を広げよう！",
  // サービスURL
  url: process.env.NEXT_PUBLIC_APP_URL,
  // OG画像
  ogImage: "/images/opengraph-image.jpg",
  // キーワード
  keywords: [""],
  // 利用機能制御 "point"指定でポイント+CMS、未指定で 残高関係も表示
  operationMode: undefined,
  // ポイント交換商品（クーポン・体験）のクーポン利用設定 デフォルトはもぎり, "qr"指定でQRコード読み取り
  couponMode: undefined,
  // 加盟店アプリ設定
  merchant: {
    // サイドメニュー表示制御
    menuVisibility: {
      // 取引履歴一覧の表示
      paymentHistory: true,
      // 取引集計の表示
      paymentSummary: true,
      // ポイントイベントの表示
      pointEvent: true,
      // クーポン管理の表示
      couponManagement: true,
    },
  },
  // 店舗アプリ設定
  store: {
    // TOPメニュー表示制御
    topMenuVisibility: {
      // 決済の表示
      payment: true,
      // 履歴の表示
      history: true,
      // 集計の表示
      summary: true,
    },
  },
  // ユーザーアプリ設定
  user: {
    // ポイント交換関連設定
    pointReward: {
      // 一覧画面のキーワード検索の表示制御
      searchVisibility: true,
    },
    // ポイント交換履歴関連設定
    pointRewardHistory: {
      // 一覧画面のキーワード検索の表示制御
      searchVisibility: true,
    },
  },
  // 自治体情報
  provider: {
    // 自治体ID
    id: "000000",
    // 都道府県
    prefecture: "東京都",
    // 自治体名
    name: "まちポ市",
    // 運営会社URL
    url: "https://example.com",
    // プライバシーポリシーURL
    privacy: "https://example.com/privacy",
    // 利用規約URL
    tos: "https://example.com/tos",
    // クッキーポリシーURL
    cookie: "https://example.com/cookie",
    // よくある質問Q&AURL
    faq: "https://example.com/faq",
    // 使い方ガイドURL
    guide: "https://example.com/guide",
    // ポイントの貯め方URL
    pointGuide: "https://example.com/point-guide",
    // 使えるお店をリクエストすることができるサイトのURL
    storeRequestUrl: "https://example.com",
    // 加盟店登録をリクエストすることができるサイトのURL
    merchantRequestUrl: "https://example.com",
    // 店舗アプリの使い方ガイドURL
    storeAppGuide: "https://example.com/store-app-guide",
    // 著作権
    copyRight: "© 2025 みらい株式会社",
    // お問い合わせ先電話番号
    contactTel: "000-0000-0000",
    // お問い合わせ先メールアドレス
    contactEmail: "contact@example.com",
    // お問い合わせ先URL
    contactUrl: "https://example.com/contact",
    // サービス設定
    settings: {
      // 興味があるジャンルの選択肢
      interestGenre: [
        "グルメ・お酒",
        "音楽",
        "スポーツ",
        "映画・演劇",
        "ファッション",
        "旅行",
      ],
      // 自治体のエリア名の一覧
      area: [
        "住んでいない",
        "和泉地域",
        "駒井地域",
        "野川地域",
        "猪方地域",
        "岩戸地域",
      ],
      // 自治体の中心座標。地図表示でデフォルトで中心に表示させる場所の緯度、軽度
      center: {
        latitude: 35.6895,
        longitude: 139.6917,
      },
      // 固定ポイント種別
      fixedPointType: [
        {
          name: "決済・クーポン",
          description: "まちポPayでの決済やクーポンを利用して獲得したポイント",
          isPayment: true, // 決済カテゴリーかどうか
        },
      ],
    },
    // よく使うアプリケーション
    link: {
      utilityApps: [
        {
          name: "防災情報",
          icon: "/images/external-app/garbage.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
        {
          name: "防災情報",
          icon: "/images/external-app/address.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
        {
          name: "防災情報",
          icon: "/images/external-app/moving.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
        {
          name: "防災情報",
          icon: "/images/external-app/process.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
        {
          name: "電子申請",
          icon: "/images/external-app/disaster.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
        {
          name: "子育て支援",
          icon: "/images/external-app/calendar.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
      ],
      // よく使うアプリケーション（特大）
      utilityEmphasizedApps: [
        {
          name: "防災情報",
          icon: "/images/external-app/disaster.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
        {
          name: "防災マップ",
          icon: "/images/external-app/disaster.png",
          url: {
            iphone: "https://example.com?type=iphone",
            android: "https://example.com?type=android",
            other: "https://example.com",
          },
        },
      ],
      // SNSリンク
      snsLinks: [
        {
          name: "Facebook",
          url: "https://example.com",
          icon: "/images/sns/facebook.svg",
        },
        {
          name: "X",
          url: "https://example.com",
          icon: "/images/sns/x.svg",
        },
        {
          name: "Instagram",
          url: "https://example.com",
          icon: "/images/sns/instagram.svg",
        },
        {
          name: "LINE",
          url: "https://example.com",
          icon: "/images/sns/line.svg",
        },
      ],
      // 連携アプリ（ミニアプリ）
      miniApps: [
        {
          name: "防災アプリ",
          url: "https://example.com/disaster",
        },
        {
          name: "ゴミ分別アプリ",
          url: "https://example.com/garbage",
        },
        {
          name: "施設予約アプリ",
          url: "https://example.com/facility",
        },
      ],
    },
    /** 精算関連設定 */
    settlement: {
      /** 地域通貨チャージ手数料(%) */
      valueChargeFeeRate: "0.0325",
      /** 地域通貨加盟店手数料(%) */
      valueUsageFeeRate: "0.0215",
      /** ポイント付与手数料(%) */
      pointIssueFeeRate: "0.0125",
      /** ポイント利用手数料(%) */
      pointUsageFeeRate: "0.03",
      /** 地域通貨/ポイント共通の消費税率(%) */
      consumptionTaxRate: "0.1",
      /** 最低支払い金額(円) */
      periodicPaymentCarryoverThreshold: "1000",
      /** 請求者情報 発行者名 */
      invoiceName: "まちポ市役所",
      /** 請求者情報 住所 */
      invoiceAddress: "まちポ市3丁目5番地",
      /** 請求者情報 郵便番号 */
      invoicePostalCode: "100-0000",
      /** 請求者情報 電話番号 */
      invoiceTel: "000-0000-0000",
      /** 適格請求書発行事業者登録番号（インボイス制度の登録番号） */
      invoiceRegistrationNumber: "T1234567890123",
      /** 請求者情報 印影画像URL */
      invoiceSealImgUrl: "/images/settlement/invoice-seal.svg",
      /** 精算期間 */
      periodicDates: undefined,
      FB: {
        /** 依頼人コード（10桁半角数字） */
        requestCode: "0123456789",
        /** 依頼人名（40桁以内半角カタカナ） */
        requestName: "ﾏﾁﾎﾟｼ",
        /** 支店番号（3桁半角数字） */
        branchCode: "010",
        /** 預金種目 */
        depositType: "CURRENT",
        /** 口座番号（7桁半角数字） */
        accountNumber: "1234567",
      },
    },
  },
} as const;

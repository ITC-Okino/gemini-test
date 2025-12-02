import type { CleanCalendarType } from "@/app/_config/clean-calendar/types";
import type { SettlementPeriodicDateConfig } from "@/app/_config/settlement/periodic-date";
import type { PlatformLink } from "@/app/_utils/link";

export type SiteConfig = {
  // サービスの名前
  name: string;
  // サービスの説明
  description: string;
  url: string;
  ogImage: string;
  keywords: string[];
  // 利用機能制御 "point"指定でポイント+CMS、未指定で 残高関係も表示
  operationMode?: "point";
  // クーポン設定 デフォルトはもぎり, "qr"指定でQRコード読み取り
  couponMode?: "qr";
  // 加盟店アプリ設定
  merchant: {
    // サイドメニュー表示制御
    menuVisibility: {
      // 取引履歴一覧の表示
      paymentHistory: boolean;
      // 取引集計の表示
      paymentSummary: boolean;
      // ポイントイベントの表示
      pointEvent: boolean;
      // クーポン管理の表示
      couponManagement: boolean;
    };
  };
  // 店舗アプリ設定
  store: {
    // TOPメニュー表示制御
    topMenuVisibility: {
      // 決済の表示
      payment: boolean;
      // 履歴の表示
      history: boolean;
      // 集計の表示
      summary: boolean;
    };
  };
  // ユーザーアプリ設定
  user: {
    // ポイント交換関連設定
    pointReward: {
      // 一覧画面のキーワード検索の表示制御
      searchVisibility: boolean;
    };
    // ポイント交換履歴関連設定
    pointRewardHistory: {
      // 一覧画面のキーワード検索の表示制御
      searchVisibility: boolean;
    };
  };
  // 自治体の情報
  provider: {
    // 地方公共団体コード
    id: string;
    // 都道府県
    prefecture: string;
    // 自治体の名前
    name: string;
    // 自治体のURL
    url: string;
    // プライバシーポリシー
    privacy: string;
    // 利用規約
    tos: string;
    // よくある質問Q&A
    faq: string;
    // ご利用ガイド
    guide: string;
    // ポイントの貯め方
    pointGuide?: string;
    // 使えるお店をリクエストすることができるサイトのURL
    storeRequestUrl?: string;
    // 加盟店登録をリクエストすることができるサイトのURL
    merchantRequestUrl?: string;
    // 店舗アプリの使い方ガイド
    storeAppGuide?: string;
    // クッキーポリシー
    cookie: string | null;
    // 著作権
    copyRight: string;
    // お問い合わせ先電話番号
    contactTel: string;
    // お問い合わせ先メールアドレス
    contactEmail: string;
    // お問い合わせ先URL
    contactUrl: string;
    // サービス設定
    settings: {
      // 自治体のエリア名の一覧
      area: string[];
      // 自治体の中心座標。地図表示でデフォルトで中心に表示させる場所の緯度、軽度
      center: {
        // 緯度
        latitude: number;
        // 経度
        longitude: number;
      };
      // パーソナライゼーション：興味があるジャンルの選択肢
      interestGenre: string[];
      // 固定ポイント種別
      fixedPointType: {
        name: string;
        description: string;
        isPayment?: boolean; // 決済カテゴリーかどうか
      }[];
    };
    // リンク
    link?: {
      // 便利なアプリリンク
      utilityApps?: {
        name: string;
        icon: string | LucideIcon;
        url: string | PlatformLink;
      }[];
      // 便利なアプリリンク（特大）
      utilityEmphasizedApps?: {
        name: string;
        icon: string | LucideIcon;
        url: string | PlatformLink;
      }[];
      // SNSリンク
      snsLinks?: {
        name: string;
        icon: string | LucideIcon;
        url: string;
      }[];
      // 連携アプリ（ミニアプリ）
      miniApps?: {
        name: string;
        url: string;
      }[];
    };
    /** 精算関連設定 */
    settlement: {
      /** 地域通貨チャージ手数料(%) */
      valueChargeFeeRate: string;
      /** 地域通貨加盟店手数料(%) */
      valueUsageFeeRate: string;
      /** ポイント付与手数料(%) */
      pointIssueFeeRate: string;
      /** ポイント利用手数料(%) */
      pointUsageFeeRate: string;
      /** 地域通貨/ポイント共通の消費税率(%) */
      consumptionTaxRate: string;
      /** 最低支払い金額(円) */
      periodicPaymentCarryoverThreshold: string;
      /** 請求者情報 発行者名 */
      invoiceName: string;
      /** 請求者情報 住所 */
      invoiceAddress: string;
      /** 請求者情報 郵便番号 */
      invoicePostalCode: string;
      /** 請求者情報 電話番号 */
      invoiceTel: string;
      /** 適格請求書発行事業者登録番号（インボイス制度の登録番号） */
      invoiceRegistrationNumber: string;
      /** 請求者情報 印影画像URL */
      invoiceSealImgUrl: string;
      /** 締め日時 */
      periodicDates?: SettlementPeriodicDateConfig[];
      /** 全銀フォーマット関連設定 */
      FB: {
        /** 依頼人コード */
        requestCode: string;
        /** 依頼人名 */
        requestName?: string;
        /** 支店番号 */
        branchCode: string;
        /** 預金種目 */
        depositType: BankAccountType;
        /** 口座番号 */
        accountNumber: string;
      };
    };
    // ごみ収集カレンダー
    cleanCalender?: Record<string, CleanCalendarType>;
  };
};

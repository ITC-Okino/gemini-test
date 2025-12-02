import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { randText } from "@ngneat/falso";
import { db } from "../index";
import {
  contentsInformation,
  contentsInformationBody,
  contentsLocal,
  contentsLocalBody,
  contentsLocalCategories,
  contentsProcess,
  contentsProcessCategories,
} from "../schema/contents";
import { ContentsStatusEnum, DisplayTargetEnum } from "../schema/contents.enum";
import { ChildGenderEnum, ChildGenderOptions } from "../schema/user.enum";

/**
 * コンテンツ関連のseedデータを生成する
 */
export async function seedContentsRelatedData() {
  // 現在日時を取得
  const now = DateTime.now();
  // 表示開始日時（当日の0時0分0秒）
  const displayStartAt = now.startOf("day");
  // 表示終了日時（30日後の23時59分59秒）
  const displayEndAt = now.plus({ days: 30 }).endOf("day");
  // 優先表示開始日時（当日の0時0分0秒）
  const priorityStartAt = displayStartAt;
  // 優先表示終了日時（7日後の23時59分59秒）
  const priorityEndAt = now.plus({ days: 7 }).endOf("day");

  // 1. コンテンツ地域情報カテゴリの作成
  const localCategories = await db
    .insert(contentsLocalCategories)
    .values(
      Array.from({ length: 10 }, (_, i) => ({
        name: `地域情報カテゴリ${i + 1}`,
        slug: `local-category-${i + 1}`,
        image: `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/200/300`,
        displayOrder: i + 1,
        description: `地域情報カテゴリ${i + 1}の説明文です。`,
      })),
    )
    .returning();

  // 2. コンテンツ手続きカテゴリの作成
  const processCategories = await db
    .insert(contentsProcessCategories)
    .values(
      Array.from({ length: 10 }, (_, i) => ({
        name: `手続きカテゴリ${i + 1}`,
        displayOrder: i + 1,
        displayTarget:
          i % 2 === 0 ? DisplayTargetEnum.ALL : DisplayTargetEnum.CONDITIONAL,
        memberAgeMin: i % 2 === 0 ? 20 : 30,
        memberAgeMax: i % 2 === 0 ? 40 : 50,
        married: i % 2 === 0,
        hasChildren: i % 2 === 0,
        childGender:
          ChildGenderOptions[i % ChildGenderOptions.length] ===
          ChildGenderEnum.UNSPECIFIED
            ? null
            : ChildGenderOptions[i % ChildGenderOptions.length],
        childAgeMin: i % 2 === 0 ? 0 : 3,
        childAgeMax: i % 2 === 0 ? 6 : 12,
        residenceArea: siteConfig.provider.settings.area.slice(0, 2).join(","),
        interestedGenres: siteConfig.provider.settings.interestGenre
          .slice(0, 2)
          .join(","),
      })),
    )
    .returning();

  // 3. お知らせコンテンツの作成
  const informationList = await db
    .insert(contentsInformation)
    .values(
      Array.from({ length: 10 }, (_, i) => ({
        title: `お知らせ${i + 1}`,
        slug: `information-${i + 1}`,
        status:
          i % 2 === 0 ? ContentsStatusEnum.ACTIVE : ContentsStatusEnum.INACTIVE,
        displayTarget:
          i % 2 === 0 ? DisplayTargetEnum.ALL : DisplayTargetEnum.CONDITIONAL,
        heading: `お知らせ${i + 1}の概要です。ここにコンテンツの頭100文字が入ります。${randText(
          {
            charCount: 50,
          },
        )}`,
        memberAgeMin: i % 2 === 0 ? 20 : 30,
        memberAgeMax: i % 2 === 0 ? 40 : 50,
        married: i % 2 === 0,
        hasChildren: i % 2 === 0,
        childGender:
          ChildGenderOptions[i % ChildGenderOptions.length] ===
          ChildGenderEnum.UNSPECIFIED
            ? null
            : ChildGenderOptions[i % ChildGenderOptions.length],
        childAgeMin: i % 2 === 0 ? 0 : 3,
        childAgeMax: i % 2 === 0 ? 6 : 12,
        residenceArea: siteConfig.provider.settings.area.slice(0, 2).join(","),
        interestedGenres: siteConfig.provider.settings.interestGenre
          .slice(0, 2)
          .join(","),
        priorityPeriod: i + 1,
        priorityStartAt: priorityStartAt.toJSDate(),
        priorityEndAt: priorityEndAt.toJSDate(),
        displayStartAt: displayStartAt.toJSDate(),
        displayEndAt: displayEndAt.toJSDate(),
      })),
    )
    .returning();

  // お知らせコンテンツの本文を作成
  await db.insert(contentsInformationBody).values(
    informationList.map((information) => ({
      informationId: information.id,
      content: `
        <p>これは${information.title}の本文です。</p>
        <section>
          <h2>お知らせの詳細</h2>
          <div class="details">
            <p>このお知らせは、市民の皆様に向けた重要なお知らせです。</p>
            <ul>
              <li>重要なポイント1</li>
              <li>重要なポイント2</li>
              <li>重要なポイント3</li>
            </ul>
          </div>
        </section>
        <section>
          <h2>関連情報</h2>
          <div class="related-info">
            <p>詳しい情報は以下のリンクをご確認ください：</p>
            <ul>
              <li><a href="#">関連リンク1</a></li>
              <li><a href="#">関連リンク2</a></li>
            </ul>
          </div>
        </section>
      `,
    })),
  );

  // 4. 地域情報コンテンツの作成
  const localList = await db
    .insert(contentsLocal)
    .values(
      Array.from({ length: 10 }, (_, i) => ({
        title: `地域情報${i + 1}`,
        description: `地域情報${i + 1}の説明文です。`,
        slug: `local-${i + 1}`,
        heading: `地域情報${i + 1}の概要です。ここにコンテンツの頭100文字が入ります。${randText(
          {
            charCount: 50,
          },
        )}`,
        imageUrl: `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/800/400`,
        categoryId: localCategories[i % localCategories.length].id,
        status:
          i % 2 === 0 ? ContentsStatusEnum.ACTIVE : ContentsStatusEnum.INACTIVE,
        displayTarget:
          i % 2 === 0 ? DisplayTargetEnum.ALL : DisplayTargetEnum.CONDITIONAL,
        memberAgeMin: i % 2 === 0 ? 20 : 30,
        memberAgeMax: i % 2 === 0 ? 40 : 50,
        married: i % 2 === 0,
        hasChildren: i % 2 === 0,
        childGender:
          ChildGenderOptions[i % ChildGenderOptions.length] ===
          ChildGenderEnum.UNSPECIFIED
            ? null
            : ChildGenderOptions[i % ChildGenderOptions.length],
        childAgeMin: i % 2 === 0 ? 0 : 3,
        childAgeMax: i % 2 === 0 ? 6 : 12,
        residenceArea: siteConfig.provider.settings.area.slice(0, 2).join(","),
        interestedGenres: siteConfig.provider.settings.interestGenre
          .slice(0, 2)
          .join(","),
        displayStartAt: displayStartAt.toJSDate(),
        displayEndAt: displayEndAt.toJSDate(),
      })),
    )
    .returning();

  // 地域情報コンテンツの本文を作成
  await db.insert(contentsLocalBody).values(
    localList.map((local) => ({
      localId: local.id,
      content: `
        <p>これは${local.title}の本文です。</p>
        <section class="summary">
          <p class="lead">${local.description}</p>
          <div class="main-image">
            <img src="${local.imageUrl}" alt="${local.title}の画像" />
          </div>
        </section>
        <section class="details">
          <h2>詳細情報</h2>
          <div class="info-grid">
            <div class="info-item">
              <h3>概要</h3>
              <p>地域の特徴や魅力について詳しく解説します。</p>
            </div>
            <div class="info-item">
              <h3>アクセス</h3>
              <p>主要駅からのアクセス方法や所要時間を説明します。</p>
            </div>
            <div class="info-item">
              <h3>おすすめスポット</h3>
              <ul>
                <li>スポット1: 説明文</li>
                <li>スポット2: 説明文</li>
                <li>スポット3: 説明文</li>
              </ul>
            </div>
          </div>
        </section>
        <section class="related-info">
          <h2>関連情報</h2>
          <div class="link-list">
            <a href="#" class="link-card">関連施設情報</a>
            <a href="#" class="link-card">イベント情報</a>
            <a href="#" class="link-card">交通アクセス</a>
          </div>
        </section>
      `,
    })),
  );

  // 5. 手続きコンテンツの作成
  await db
    .insert(contentsProcess)
    .values(
      Array.from({ length: 10 }, (_, i) => ({
        title: `手続き${i + 1}`,
        linkUrl: `https://example.com/process-${i + 1}`,
        frequentlyUsed: i < 5,
        iconUrl: `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/200/200`,
        categoryId: processCategories[i % processCategories.length].id,
        status:
          i % 2 === 0 ? ContentsStatusEnum.ACTIVE : ContentsStatusEnum.INACTIVE,
        displayTarget:
          i % 2 === 0 ? DisplayTargetEnum.ALL : DisplayTargetEnum.CONDITIONAL,
        displayOrder: i + 1,
        memberAgeMin: i % 2 === 0 ? 20 : 30,
        memberAgeMax: i % 2 === 0 ? 40 : 50,
        married: i % 2 === 0,
        hasChildren: i % 2 === 0,
        childGender:
          ChildGenderOptions[i % ChildGenderOptions.length] ===
          ChildGenderEnum.UNSPECIFIED
            ? null
            : ChildGenderOptions[i % ChildGenderOptions.length],
        childAgeMin: i % 2 === 0 ? 0 : 3,
        childAgeMax: i % 2 === 0 ? 6 : 12,
        residenceArea: siteConfig.provider.settings.area.slice(0, 2).join(","),
        interestedGenres: siteConfig.provider.settings.interestGenre
          .slice(0, 2)
          .join(","),
        displayStartAt: displayStartAt.toJSDate(),
        displayEndAt: displayEndAt.toJSDate(),
      })),
    )
    .returning();
}

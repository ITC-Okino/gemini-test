import { DateTime } from "@/core/lib/date";
import { contentsInformation, db } from "@/db";
import { generateTestContentsInformationList } from "@/tests/generators/generate-test-contents-information";
import {
  type GenerateTestUserPersonalizationProps,
  generateTestUserPersonalization,
} from "@/tests/generators/generate-test-user-personalization";
import {
  type TestUserWithAccountProps,
  generateTestUserWithAccount,
} from "@/tests/generators/generate-test-user-with-account";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { inArray } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type ListPersonalizedContentsOptions,
  listPersonalizedContentInformation,
} from "../../(top)/home/_service/list-personalized-content-information";

// NOTE: queryPersonalizedContents のテストを listPersonalizedContentInformation を実際に使用して行う
describe("queryPersonalizedContents (with listPersonalizedContentInformation)", async () => {
  afterAll(async () => {
    vi.clearAllMocks();
  });

  /** テスト共通で利用するコンテンツの数 */
  const defaultContentsCount = 3;
  const defaultQueryContentsOptions: ListPersonalizedContentsOptions = {
    limit: defaultContentsCount,
    unmatchedVisibility: "hide", // Debug しやすいよう Hide にしておく
    cache: false,
  };

  /** パーソナライズ情報を設定したユーザーを作成する */
  async function setupUserWithPersonalization({
    user = {},
    personalization = {},
  }: {
    user?: TestUserWithAccountProps;
    personalization?: Omit<
      GenerateTestUserPersonalizationProps,
      "userAccountId"
    >;
  } = {}) {
    const testUserWithAccount = await generateTestUserWithAccount(user);
    const testUserPersonalization = await generateTestUserPersonalization({
      userAccountId: testUserWithAccount.userAccount.id,
      ...personalization,
    });

    mockGetCurrentUser({
      ...testUserWithAccount,
      userAccount: {
        ...testUserWithAccount.userAccount,
        userPersonalization: testUserPersonalization,
      },
    });

    return { testUserWithAccount, testUserPersonalization };
  }

  // 有効期限を作成するヘルパー
  const priorityStartAt = DateTime.now().minus({ days: 1 }).toJSDate();
  function generateRandomDate(days = 120) {
    return DateTime.now()
      .plus({ days: Math.floor(Math.random() * days) + 1 }) // ランダムな1-days日後
      .toJSDate();
  }

  /** ID をもとにコンテンツの全データをを取得し ID 順に並び替えるヘルパー関数 */
  async function getContentsInformationByIds(contentsWithId: { id: string }[]) {
    const contentIds = contentsWithId.map((content) => content.id);

    // コンテンツ情報を取得
    const contents = await db
      .select()
      .from(contentsInformation)
      .where(inArray(contentsInformation.id, contentIds));

    // コンテンツ情報を result の順序に並び替え
    contents.sort(
      (a, b) => contentIds.indexOf(a.id) - contentIds.indexOf(b.id),
    );

    // 念の為 id の順番が同じかどうかを確認する
    expect(contents.map((content) => content.id)).toEqual(contentIds);

    return contents;
  }

  /** すべてコンテンツの優先順位を下げるためのヘルパー関数 */
  async function unsetContentsInformationPriority(
    contentsWithId: { id: string }[],
  ) {
    await db
      .update(contentsInformation)
      .set({
        priorityStartAt: null,
        priorityEndAt: null,
      })
      .where(
        inArray(
          contentsInformation.id,
          contentsWithId.map((c) => c.id),
        ),
      );
  }

  // テストの開始
  describe("基本的な表示条件", () => {
    it("非アクティブなコンテンツは取得されないこと", async () => {
      mockGetCurrentUser(null);

      // 非アクティブなコンテンツ
      const insertedContents = await generateTestContentsInformationList(
        defaultContentsCount,
        (i) => ({
          displayTarget: "ALL",
          title: `非アクティブコンテンツ${i}`,
          status: "INACTIVE",
          priorityStartAt:
            i + 1 === defaultContentsCount ? undefined : priorityStartAt,
          priorityEndAt:
            i + 1 === defaultContentsCount ? undefined : generateRandomDate(),
        }),
      );

      // コンテンツ一覧取得
      const result = await listPersonalizedContentInformation(
        defaultQueryContentsOptions,
      );

      // コンテンツの値を取得
      const contents = await getContentsInformationByIds(result);

      // 非アクティブなコンテンツは取得されないこと
      expect(contents.every((content) => content.status !== "INACTIVE")).toBe(
        true,
      );

      // 検証が完了したあと優先度をリセット
      await unsetContentsInformationPriority(insertedContents);
    });

    it("未ログイン時は全体表示のコンテンツのみ取得できること", async () => {
      mockGetCurrentUser(null);

      // 全体表示のコンテンツを挿入
      const insertedContents = await generateTestContentsInformationList(
        defaultContentsCount,
        (i) => ({
          displayTarget: "ALL",
          title: `全体表示コンテンツ${i}`,
          priorityStartAt:
            i + 1 === defaultContentsCount ? undefined : priorityStartAt,
          priorityEndAt:
            i + 1 === defaultContentsCount ? undefined : generateRandomDate(),
        }),
      );

      // コンテンツ一覧取得
      const result = await listPersonalizedContentInformation(
        defaultQueryContentsOptions,
      );

      // コンテンツの値を取得
      const contents = await getContentsInformationByIds(result);

      // 全体表示のコンテンツのみ取得できること
      expect(contents.length).toBeGreaterThanOrEqual(defaultContentsCount);
      expect(contents.every((content) => content.displayTarget === "ALL")).toBe(
        true,
      );

      // 検証が完了したあと優先度をリセット
      await unsetContentsInformationPriority(insertedContents);
    });

    it("パーソナライズ情報がない場合は全体表示のコンテンツのみ取得できること", async () => {
      const testUserWithAccount = await generateTestUserWithAccount();
      mockGetCurrentUser(testUserWithAccount);

      // 全体表示のコンテンツを挿入
      const insertedContents = await generateTestContentsInformationList(
        defaultContentsCount,
        (i) => ({
          displayTarget: "ALL",
          title: `全体表示コンテンツ${i}`,
          priorityStartAt:
            i + 1 === defaultContentsCount ? undefined : priorityStartAt,
          priorityEndAt:
            i + 1 === defaultContentsCount ? undefined : generateRandomDate(),
        }),
      );

      // コンテンツ一覧取得
      const result = await listPersonalizedContentInformation(
        defaultQueryContentsOptions,
      );

      // コンテンツの値を取得
      const contents = await getContentsInformationByIds(result);

      // 全体表示のコンテンツのみ取得できること
      expect(contents).toHaveLength(defaultContentsCount);
      expect(contents.every((content) => content.displayTarget === "ALL")).toBe(
        true,
      );

      // 検証が完了したあと優先度をリセット
      await unsetContentsInformationPriority(insertedContents);
    });
  });

  describe("条件付きコンテンツの表示", () => {
    describe("AND条件の場合", () => {
      describe("年齢条件", () => {
        it("年齢が範囲内の場合、コンテンツが取得できること", async () => {
          const userAge = 25;

          const contentAgeMin = 20;
          const contentAgeMax = 30;

          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを挿入
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // コンテンツ一覧取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツの値を取得
          const contents = await getContentsInformationByIds(result);

          // 条件付きコンテンツで、かつ、年齢が範囲内のものが取得できること
          expect(contents).toHaveLength(defaultContentsCount);
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMin &&
                content.memberAgeMax &&
                content.memberAgeMin <= userAge &&
                content.memberAgeMax > userAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢が下限未満の場合、コンテンツが取得されないこと", async () => {
          const userAge = 19;

          const contentAgeMin = 20;
          const contentAgeMax = 30;

          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを挿入
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // コンテンツ一覧取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツの値を取得
          const contents = await getContentsInformationByIds(result);

          // 条件付きコンテンツで、かつ、 memberAgeMin が userAge より大きいものが取得できていないこと
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMin &&
                content.memberAgeMin <= userAge,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢が上限超過の場合、コンテンツが取得されないこと", async () => {
          const userAge = 31;

          const contentAgeMin = 20;
          const contentAgeMax = 30;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMax &&
                content.memberAgeMax > userAge,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢の下限のみ指定されている場合、正しくフィルタリングされること", async () => {
          const userAge = 25;

          const contentAgeMin = 20;
          const contentAgeMax = null;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMin &&
                content.memberAgeMin <= userAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢の上限のみ指定されている場合、コンテンツが取得できること", async () => {
          const userAge = 25;

          const contentAgeMin = null;
          const contentAgeMax = 30;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMax &&
                content.memberAgeMax > userAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("居住エリア条件", () => {
        it("居住エリアが完全一致する場合、コンテンツが取得できること", async () => {
          const userResidenceArea = "東京都";
          const contentResidenceArea = "東京都";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              providerArea: userResidenceArea,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              residenceArea: contentResidenceArea,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.residenceArea === contentResidenceArea,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("複数の居住エリアが指定されている場合、いずれかに一致すればコンテンツが取得できること", async () => {
          const userResidenceArea = "千葉県";
          const contentResidenceArea = "東京都,神奈川県,千葉県";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              providerArea: userResidenceArea,
            },
          });

          // 条件付きコンテンツを生成（各エリアごとに1つずつ）
          const insertedContents = await generateTestContentsInformationList(
            3,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              residenceArea: contentResidenceArea,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.residenceArea?.includes(contentResidenceArea),
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("居住エリアが不一致の場合、コンテンツが取得されないこと", async () => {
          const userResidenceArea = "東京都";
          const contentResidenceArea = "大阪府";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              providerArea: userResidenceArea,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              residenceArea: "宮城県",
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.residenceArea === contentResidenceArea,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("興味ジャンル条件", () => {
        it("興味ジャンルが完全一致する場合、コンテンツが取得できること", async () => {
          const userInterestedGenres = "スポーツ";
          const contentInterestedGenres = "スポーツ";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres === contentInterestedGenres,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("興味ジャンルが複数指定されている場合、全てに一致すればコンテンツが取得できること", async () => {
          const userInterestedGenres = "映画鑑賞,音楽";
          const contentInterestedGenres = "音楽,映画鑑賞";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres
                  ?.split(",")
                  .every((genre) => userInterestedGenres.includes(genre)),
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("興味ジャンルが不一致の場合、コンテンツが取得されないこと", async () => {
          const userInterestedGenres = "プログラミング,AI";
          const contentInterestedGenres = "音楽,ドラマ";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres === contentInterestedGenres,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("興味ジャンルが複数指定されている場合、１つでも一致しないとコンテンツが取得できないこと", async () => {
          const userInterestedGenres = "映画鑑賞,音楽";
          const contentInterestedGenres = "音楽,ドラマ";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres === contentInterestedGenres,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("結婚状況条件", () => {
        it("結婚状況が一致する場合、コンテンツが取得できること", async () => {
          const userMarriedStatus = true;
          const contentMarriedStatus = true;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              married: userMarriedStatus,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              married: contentMarriedStatus,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.married === contentMarriedStatus,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("結婚状況が不一致の場合、コンテンツが取得されないこと", async () => {
          const userMarriedStatus = true;
          const contentMarriedStatus = false;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              married: userMarriedStatus,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              married: contentMarriedStatus,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.married === contentMarriedStatus,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("子供の有無条件", () => {
        it("子供の有無が一致する場合、コンテンツが取得できること", async () => {
          const userHasChildren = true;
          const contentHasChildren = true;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              hasChildren: userHasChildren,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              hasChildren: contentHasChildren,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.hasChildren === contentHasChildren,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の有無が不一致の場合、コンテンツが取得されないこと", async () => {
          const userHasChildren = true;
          const contentHasChildren = false;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              hasChildren: userHasChildren,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              hasChildren: contentHasChildren,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.hasChildren === contentHasChildren,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("子供の年齢と性別の条件", () => {
        it("子供の年齢が範囲内の場合、コンテンツが取得できること", async () => {
          const userChildAge = 5;

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: "MAN",
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の性別が一致する場合、コンテンツが取得できること", async () => {
          const userChildGender = "MAN";
          const contentChildGender = "MAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: 10 })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childGender === userChildGender,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の年齢が範囲内かつ性別が一致する場合、コンテンツが取得できること", async () => {
          const userChildAge = 5;
          const userChildGender = "MAN";

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;
          const contentChildGender = "MAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childGender === userChildGender &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供が複数いる場合、いずれかの子供が条件に一致すればコンテンツが取得できること", async () => {
          const userChildren = [
            {
              // 一致する子供
              age: 5,
              dateOfBirth: DateTime.now()
                .minus({ years: 5 })
                .toFormat("yyyyMMdd"),
              gender: "MAN" as const,
            },
            {
              // 一致しない子供
              age: 8,
              dateOfBirth: DateTime.now()
                .minus({ years: 8 })
                .toFormat("yyyyMMdd"),
              gender: "WOMAN" as const,
            },
          ];
          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;
          const contentChildGender = "MAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                userChildren.some(
                  (child) =>
                    content.childGender === child.gender &&
                    content.childAgeMin &&
                    content.childAgeMax &&
                    content.childAgeMin <= child.age &&
                    content.childAgeMax > child.age,
                ),
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の年齢が範囲外の場合、コンテンツが取得されないこと", async () => {
          const userChildAge = 2;

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: "MAN",
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の性別が不一致の場合、コンテンツが取得されないこと", async () => {
          const userChildGender = "MAN";
          const contentChildGender = "WOMAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: 10 })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childGender === contentChildGender,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の年齢が範囲内であっても性別が不一致の場合、コンテンツが取得されないこと", async () => {
          const userChildAge = 5;
          const userChildGender = "MAN";

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;
          const contentChildGender = "WOMAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge &&
                content.childGender === contentChildGender,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の性別が一致していても年齢が範囲外の場合、コンテンツが取得されないこと", async () => {
          const userChildAge = 2;
          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;
          const userChildGender = "MAN";
          const contentChildGender = "MAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "AND",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge &&
                content.childGender === contentChildGender,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      it("複数の条件が全て一致する場合、コンテンツが取得できること", async () => {
        const userAge = 25;
        const userResidenceArea = "東京都";
        const userInterestedGenres = "映画鑑賞,音楽";
        const userMarried = true;
        const userHasChildren = true;
        const userChildAge = 5;
        const userChildGender = "MAN";

        const contentAgeMin = 20;
        const contentAgeMax = 30;
        const contentResidenceArea = "東京都";
        const contentInterestedGenres = "映画鑑賞,音楽";
        const contentMarried = true;
        const contentHasChildren = true;
        const contentChildAgeMin = 3;
        const contentChildAgeMax = 10;
        const contentChildGender = "MAN";

        // ユーザーのパーソナライズ設定を行う
        await setupUserWithPersonalization({
          user: {
            userAccount: {
              dateOfBirth: DateTime.now()
                .minus({ years: userAge })
                .toFormat("yyyyMMdd"),
            },
          },
          personalization: {
            providerArea: userResidenceArea,
            interestedGenres: userInterestedGenres,
            married: userMarried,
            hasChildren: userHasChildren,
            userChildren: [
              {
                dateOfBirth: DateTime.now()
                  .minus({ years: userChildAge })
                  .toFormat("yyyyMMdd"),
                gender: userChildGender,
              },
            ],
          },
        });

        // 条件付きコンテンツを生成
        const insertedContents = await generateTestContentsInformationList(
          defaultContentsCount,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "AND",
            memberAgeMin: contentAgeMin,
            memberAgeMax: contentAgeMax,
            residenceArea: contentResidenceArea,
            interestedGenres: contentInterestedGenres,
            married: contentMarried,
            hasChildren: contentHasChildren,
            childAgeMin: contentChildAgeMin,
            childAgeMax: contentChildAgeMax,
            childGender: contentChildGender,
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
          }),
        );

        // パーソナライズされたコンテンツ情報を取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツ情報をIDで取得
        const contents = await getContentsInformationByIds(result);

        // 条件に合うコンテンツのみが取得されていることを確認
        expect(contents).toHaveLength(defaultContentsCount);
        expect(
          contents.every(
            (content) =>
              content.displayTarget === "CONDITIONAL" &&
              content.memberAgeMin &&
              content.memberAgeMax &&
              content.memberAgeMin <= userAge &&
              content.memberAgeMax > userAge &&
              content.residenceArea === userResidenceArea &&
              content.interestedGenres === userInterestedGenres &&
              content.married === userMarried &&
              content.hasChildren === userHasChildren &&
              content.childAgeMin &&
              content.childAgeMax &&
              content.childAgeMin <= userChildAge &&
              content.childAgeMax > userChildAge &&
              content.childGender === userChildGender,
          ),
        ).toBe(true);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });

      it("一つでも条件が不一致の場合、コンテンツが取得されないこと", async () => {
        const userAge = 25;
        const userResidenceArea = "東京都";
        const userInterestedGenres = "映画鑑賞,音楽";
        const userMarried = true;
        const userHasChildren = true;
        const userChildAge = 5;
        const userChildGender = "MAN";

        const contentAgeMin = 20;
        const contentAgeMax = 30;
        const contentResidenceArea = "東京都";
        const contentInterestedGenres = "映画鑑賞,プログラミング";
        const contentMarried = true;
        const contentHasChildren = true;
        const contentChildAgeMin = 3;
        const contentChildAgeMax = 10;
        const contentChildGender = "MAN";

        // ユーザーのパーソナライズ設定を行う
        await setupUserWithPersonalization({
          user: {
            userAccount: {
              dateOfBirth: DateTime.now()
                .minus({ years: userAge })
                .toFormat("yyyyMMdd"),
            },
          },
          personalization: {
            providerArea: userResidenceArea,
            interestedGenres: userInterestedGenres,
            married: userMarried,
            hasChildren: userHasChildren,
            userChildren: [
              {
                dateOfBirth: DateTime.now()
                  .minus({ years: userChildAge })
                  .toFormat("yyyyMMdd"),
                gender: userChildGender,
              },
            ],
          },
        });

        // 条件付きコンテンツを生成（年齢条件のみ不一致）
        const insertedContents = await generateTestContentsInformationList(
          defaultContentsCount,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "AND",
            memberAgeMin: contentAgeMin,
            memberAgeMax: contentAgeMax,
            residenceArea: contentResidenceArea,
            interestedGenres: contentInterestedGenres,
            married: contentMarried,
            hasChildren: contentHasChildren,
            childAgeMin: contentChildAgeMin,
            childAgeMax: contentChildAgeMax,
            childGender: contentChildGender,
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
          }),
        );

        // パーソナライズされたコンテンツ情報を取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツ情報をIDで取得
        const contents = await getContentsInformationByIds(result);

        // 条件に合うコンテンツが取得されていないことを確認
        expect(
          contents.some(
            (content) =>
              content.displayTarget === "CONDITIONAL" &&
              content.memberAgeMin === contentAgeMin &&
              content.memberAgeMax === contentAgeMax &&
              content.residenceArea === contentResidenceArea &&
              content.interestedGenres === contentInterestedGenres &&
              content.married === contentMarried &&
              content.hasChildren === contentHasChildren &&
              content.childAgeMin === contentChildAgeMin &&
              content.childAgeMax === contentChildAgeMax &&
              content.childGender === contentChildGender,
          ),
        ).toBe(false);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });

      it("コンテンツの条件が未設定の場合、コンテンツが取得できないこと", async () => {
        await setupUserWithPersonalization();

        // 条件付きコンテンツを挿入（条件未設定）
        const insertedContents = await generateTestContentsInformationList(
          3,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "AND",
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
            memberAgeMin: null,
            memberAgeMax: null,
            residenceArea: null,
            interestedGenres: null,
            married: null,
            hasChildren: null,
            childAgeMin: null,
            childAgeMax: null,
            childGender: null,
          }),
        );

        // コンテンツ一覧取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツの値を取得
        const contents = await getContentsInformationByIds(result);

        // 全てのコンテンツが取得されること
        expect(contents).toHaveLength(defaultContentsCount);
        expect(
          contents.some(
            (content) =>
              content.displayTarget === "CONDITIONAL" &&
              content.memberAgeMin === null &&
              content.memberAgeMax === null &&
              content.residenceArea === null &&
              content.interestedGenres === null &&
              content.married === null &&
              content.hasChildren === null &&
              content.childAgeMin === null &&
              content.childAgeMax === null &&
              content.childGender === null,
          ),
        ).toBe(false);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });
    });

    describe("OR条件の場合", () => {
      describe("年齢条件", () => {
        it("年齢が範囲内の場合、コンテンツが取得できること", async () => {
          const userAge = 25;

          const contentAgeMin = 20;
          const contentAgeMax = 30;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              residenceArea: "東京都", // 不一致
              interestedGenres: "映画鑑賞", // 不一致
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 年齢条件のみ一致するコンテンツが取得できていることを確認
          expect(contents).toHaveLength(defaultContentsCount);
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMin &&
                content.memberAgeMax &&
                content.memberAgeMin <= userAge &&
                content.memberAgeMax > userAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢の上限のみ指定されている場合でも、コンテンツが取得できること", async () => {
          const userAge = 25;

          const contentAgeMin = null;
          const contentAgeMax = 30;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 年齢条件のみ一致するコンテンツが取得できていることを確認
          expect(contents).toHaveLength(defaultContentsCount);
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMax &&
                content.memberAgeMax > userAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢が上限のみ指定されている場合でも、条件に一致しない場合はコンテンツが取得できないこと", async () => {
          const userAge = 30;

          const contentAgeMin = 20;
          const contentAgeMax = 30;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 年齢条件のみ一致するコンテンツが取得できていることを確認
          expect(contents).toHaveLength(defaultContentsCount);
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMax &&
                content.memberAgeMax < userAge,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("年齢の上限のみ指定されている場合でも、利用者が上限未満の場合、コンテンツが取得できないこと", async () => {
          const userAge = 30;

          const contentAgeMin = null;
          const contentAgeMax = 30;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            user: {
              userAccount: {
                dateOfBirth: DateTime.now()
                  .minus({ years: userAge })
                  .toFormat("yyyyMMdd"),
              },
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              memberAgeMin: contentAgeMin,
              memberAgeMax: contentAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 年齢条件のみ一致するコンテンツが取得できていることを確認
          expect(contents).toHaveLength(defaultContentsCount);
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMax &&
                content.memberAgeMax > userAge,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("居住エリア条件", () => {
        it("居住エリアのみが一致する場合でもコンテンツが取得できること", async () => {
          const userResidenceArea = "東京都";
          const contentResidenceArea = "東京都";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              providerArea: userResidenceArea,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              residenceArea: contentResidenceArea,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.residenceArea?.includes(userResidenceArea),
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("複数の居住エリアのいずれかに一致する場合でもコンテンツが取得できること", async () => {
          const userResidenceArea = "千葉県";
          const contentResidenceAreas = "東京都,神奈川県,千葉県";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              providerArea: userResidenceArea,
            },
          });

          // 条件付きコンテンツを生成（各エリアごとに1つずつ）
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              residenceArea: contentResidenceAreas,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.residenceArea?.includes(userResidenceArea),
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("居住エリアが不一致の場合、コンテンツが取得されないこと", async () => {
          const userResidenceArea = "東京都";
          const contentResidenceArea = "大阪府";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              providerArea: userResidenceArea,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              residenceArea: "宮城県",
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.residenceArea === contentResidenceArea,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("興味ジャンル条件", () => {
        it("興味ジャンルのみが一致する場合でもコンテンツが取得できること", async () => {
          const userInterestedGenres = "スポーツ";
          const contentInterestedGenres = "スポーツ";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres === contentInterestedGenres,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("複数の興味ジャンルのいずれかに一致する場合でもコンテンツが取得できること", async () => {
          const userInterestedGenres = "映画鑑賞,音楽";
          const contentInterestedGenres = "音楽,映画鑑賞";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres
                  ?.split(",")
                  .some((genre) => userInterestedGenres.includes(genre)),
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("興味ジャンルが不一致の場合、コンテンツが取得されないこと", async () => {
          const userInterestedGenres = "プログラミング,AI";
          const contentInterestedGenres = "音楽,ドラマ";
          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              interestedGenres: userInterestedGenres,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              interestedGenres: contentInterestedGenres,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.interestedGenres === contentInterestedGenres,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("結婚状況条件", () => {
        it("結婚状況のみが一致する場合でもコンテンツが取得できること", async () => {
          const userMarriedStatus = true;
          const contentMarriedStatus = true;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              married: userMarriedStatus,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              married: contentMarriedStatus,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.married === contentMarriedStatus,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("結婚状況が不一致の場合、コンテンツが取得されないこと", async () => {
          const userMarriedStatus = true;
          const contentMarriedStatus = false;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              married: userMarriedStatus,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              married: contentMarriedStatus,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.married === contentMarriedStatus,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("子供の有無条件", () => {
        it("子供の有無のみが一致する場合でもコンテンツが取得できること", async () => {
          const userHasChildren = true;
          const contentHasChildren = true;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              hasChildren: userHasChildren,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              hasChildren: contentHasChildren,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.hasChildren === contentHasChildren,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の有無が不一致の場合、コンテンツが取得されないこと", async () => {
          const userHasChildren = true;
          const contentHasChildren = false;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              hasChildren: userHasChildren,
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              hasChildren: contentHasChildren,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合わないコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.hasChildren === contentHasChildren,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });

      describe("子供の年齢と性別の条件", () => {
        it("子供の年齢のみが一致する場合でもコンテンツが取得できること", async () => {
          const userChildAge = 5;

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: "MAN",
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の性別のみが一致する場合でもコンテンツが取得できること", async () => {
          const userChildGender = "MAN";
          const contentChildGender = "MAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: 10 })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツのみが取得されていることを確認
          expect(
            contents.every(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childGender === userChildGender,
            ),
          ).toBe(true);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の年齢も性別も不一致の場合、コンテンツが取得されないこと", async () => {
          const userChildAge = 2;
          const userChildGender = "MAN";

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;
          const contentChildGender = "WOMAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていないことを確認
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge &&
                content.childGender === contentChildGender,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
        it("子供の性別が一致していても年齢が範囲外の場合、コンテンツが取得されないこと", async () => {
          // NOTE: 子供の性別と年齢は AND 条件である

          const userChildAge = 2;
          const userChildGender = "MAN";

          const contentChildAgeMin = 3;
          const contentChildAgeMax = 10;
          const contentChildGender = "MAN";

          // ユーザーのパーソナライズ設定を行う
          await setupUserWithPersonalization({
            personalization: {
              userChildren: [
                {
                  dateOfBirth: DateTime.now()
                    .minus({ years: userChildAge })
                    .toFormat("yyyyMMdd"),
                  gender: userChildGender,
                },
              ],
            },
          });

          // 条件付きコンテンツを生成
          const insertedContents = await generateTestContentsInformationList(
            defaultContentsCount,
            () => ({
              displayTarget: "CONDITIONAL",
              searchCondition: "OR",
              childAgeMin: contentChildAgeMin,
              childAgeMax: contentChildAgeMax,
              childGender: contentChildGender,
              priorityStartAt: priorityStartAt,
              priorityEndAt: generateRandomDate(),
            }),
          );

          // パーソナライズされたコンテンツ情報を取得
          const result = await listPersonalizedContentInformation(
            defaultQueryContentsOptions,
          );

          // コンテンツ情報をIDで取得
          const contents = await getContentsInformationByIds(result);

          // 条件に合うコンテンツが取得されていないことを確認（AND条件）
          expect(
            contents.some(
              (content) =>
                content.displayTarget === "CONDITIONAL" &&
                content.childAgeMin &&
                content.childAgeMax &&
                content.childAgeMin <= userChildAge &&
                content.childAgeMax > userChildAge &&
                content.childGender === contentChildGender,
            ),
          ).toBe(false);

          // 検証が完了したあと優先度をリセット
          await unsetContentsInformationPriority(insertedContents);
        });
      });
      it("子供が複数いる場合、いずれかの子供が条件に一致すればコンテンツが取得できること", async () => {
        const userChildren = [
          {
            // 一致する子供
            age: 5,
            dateOfBirth: DateTime.now()
              .minus({ years: 5 })
              .toFormat("yyyyMMdd"),
            gender: "MAN" as const,
          },
          {
            // 一致しない子供
            age: 8,
            dateOfBirth: DateTime.now()
              .minus({ years: 8 })
              .toFormat("yyyyMMdd"),
            gender: "WOMAN" as const,
          },
        ];

        const contentChildAgeMin = 3;
        const contentChildAgeMax = 10;
        const contentChildGender = "MAN";

        // ユーザーのパーソナライズ設定を行う
        await setupUserWithPersonalization({
          personalization: {
            userChildren,
          },
        });

        // 条件付きコンテンツを生成
        const insertedContents = await generateTestContentsInformationList(
          defaultContentsCount,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "OR",
            childAgeMin: contentChildAgeMin,
            childAgeMax: contentChildAgeMax,
            childGender: contentChildGender,
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
          }),
        );

        // パーソナライズされたコンテンツ情報を取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツ情報をIDで取得
        const contents = await getContentsInformationByIds(result);

        // 条件に合うコンテンツのみが取得されていることを確認
        expect(
          contents.every(
            (content) =>
              content.displayTarget === "CONDITIONAL" &&
              userChildren.some(
                (child) =>
                  (content.childAgeMin &&
                    content.childAgeMax &&
                    content.childAgeMin <= child.age &&
                    content.childAgeMax > child.age) ||
                  content.childGender === child.gender,
              ),
          ),
        ).toBe(true);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });

      it("複数の条件のうち1つでも一致する場合、コンテンツが取得できること", async () => {
        const userAge = 25;
        const userResidenceArea = "大阪府"; // 不一致
        const userInterestedGenres = "スポーツ"; // 不一致

        // ユーザーのパーソナライズ設定を行う
        await setupUserWithPersonalization({
          user: {
            userAccount: {
              dateOfBirth: DateTime.now()
                .minus({ years: userAge })
                .toFormat("yyyyMMdd"),
            },
          },
          personalization: {
            providerArea: userResidenceArea,
            interestedGenres: userInterestedGenres,
          },
        });

        // 条件付きコンテンツを生成
        const insertedContents = await generateTestContentsInformationList(
          defaultContentsCount,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "OR",
            memberAgeMin: 20,
            memberAgeMax: 30,
            residenceArea: "東京都",
            interestedGenres: "映画鑑賞",
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
          }),
        );

        // パーソナライズされたコンテンツ情報を取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツ情報をIDで取得
        const contents = await getContentsInformationByIds(result);

        // 年齢条件のみ一致するコンテンツが取得できていることを確認
        expect(contents).toHaveLength(defaultContentsCount);
        expect(
          contents.every(
            (content) =>
              content.displayTarget === "CONDITIONAL" &&
              content.memberAgeMin &&
              content.memberAgeMax &&
              content.memberAgeMin <= userAge &&
              content.memberAgeMax > userAge,
          ),
        ).toBe(true);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });

      it("全ての条件が不一致の場合、コンテンツが取得されないこと", async () => {
        const userAge = 35; // 不一致
        const userResidenceArea = "大阪府"; // 不一致
        const userInterestedGenres = "スポーツ"; // 不一致

        // ユーザーのパーソナライズ設定を行う
        await setupUserWithPersonalization({
          user: {
            userAccount: {
              dateOfBirth: DateTime.now()
                .minus({ years: userAge })
                .toFormat("yyyyMMdd"),
            },
          },
          personalization: {
            providerArea: userResidenceArea,
            interestedGenres: userInterestedGenres,
          },
        });

        // 条件付きコンテンツを生成
        const insertedContents = await generateTestContentsInformationList(
          defaultContentsCount,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "OR",
            memberAgeMin: 20,
            memberAgeMax: 30,
            residenceArea: "東京都",
            interestedGenres: "映画鑑賞",
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
          }),
        );

        // パーソナライズされたコンテンツ情報を取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツ情報をIDで取得
        const contents = await getContentsInformationByIds(result);

        // 条件付きコンテンツが取得されていないことを確認
        expect(
          contents.some(
            (content) =>
              (content.displayTarget === "CONDITIONAL" &&
                content.memberAgeMin &&
                content.memberAgeMax &&
                content.memberAgeMin <= userAge &&
                content.memberAgeMax > userAge) ||
              content.residenceArea === userResidenceArea ||
              content.interestedGenres === userInterestedGenres,
          ),
        ).toBe(false);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });

      it("コンテンツの条件が未設定の場合、コンテンツが取得できないこと", async () => {
        await setupUserWithPersonalization();

        // 条件付きコンテンツを挿入（条件未設定）
        const insertedContents = await generateTestContentsInformationList(
          3,
          () => ({
            displayTarget: "CONDITIONAL",
            searchCondition: "OR",
            priorityStartAt: priorityStartAt,
            priorityEndAt: generateRandomDate(),
            memberAgeMin: null,
            memberAgeMax: null,
            residenceArea: null,
            interestedGenres: null,
            married: null,
            hasChildren: null,
            childAgeMin: null,
            childAgeMax: null,
            childGender: null,
          }),
        );

        // コンテンツ一覧取得
        const result = await listPersonalizedContentInformation(
          defaultQueryContentsOptions,
        );

        // コンテンツの値を取得
        const contents = await getContentsInformationByIds(result);

        // 全てのコンテンツが取得されること
        expect(contents).toHaveLength(defaultContentsCount);
        expect(
          contents.some(
            (content) =>
              content.displayTarget === "CONDITIONAL" &&
              content.memberAgeMin === null &&
              content.memberAgeMax === null &&
              content.residenceArea === null &&
              content.interestedGenres === null &&
              content.married === null &&
              content.hasChildren === null &&
              content.childAgeMin === null &&
              content.childAgeMax === null &&
              content.childGender === null,
          ),
        ).toBe(false);

        // 検証が完了したあと優先度をリセット
        await unsetContentsInformationPriority(insertedContents);
      });
    });
  });
});

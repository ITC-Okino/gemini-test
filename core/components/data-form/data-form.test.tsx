// useRouterのmock
import mockUseRouter from "@/tests/mocks/mock-use-router";
import { render } from "@/tests/test-utils";
import { array, boolean, date, number, object, string } from "valibot";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import DataForm from "./data-form";

describe("data-form.test.tsx", () => {
  beforeAll(() => {
    // Mockのセットアップ
    mockUseRouter();
  });

  afterAll(() => {
    // データのクリーンアップ
  });

  afterEach(() => {
    //
  });

  test("全てのフィールドタイプを含むフォームのレンダリング", async () => {
    const screen = render(
      <DataForm
        action={async () => {
          return {
            ok: true,
            data: {},
          };
        }}
        objectDef={{
          title: "全フィールドタイプのテスト",
          description: "全てのフィールドタイプを含むフォームのテスト",
          fields: {
            // グループフィールド
            groupField: {
              type: "group",
              label: "グループフィールド",
              fields: {
                innerTextField: {
                  type: "text",
                  label: "グループ内テキスト",
                },
              },
            },
            // テキストフィールド
            textField: {
              type: "text",
              label: "テキストフィールド",
              placeholder: "テキストを入力",
            },
            // メールフィールド
            emailField: {
              type: "email",
              label: "メールフィールド",
              placeholder: "メールアドレスを入力",
            },
            // 数値フィールド
            numberField: {
              type: "number",
              label: "数値フィールド",
              min: 0,
              max: 100,
            },
            // テキストエリアフィールド
            textareaField: {
              type: "textarea",
              label: "テキストエリア",
            },
            // セレクトフィールド
            selectField: {
              type: "select",
              label: "セレクトフィールド",
              valueType: "string",
              options: [
                { id: "1", name: "オプション1" },
                { id: "2", name: "オプション2" },
              ],
            },
            // マルチセレクトフィールド
            multiSelectField: {
              type: "multi_select",
              label: "マルチセレクト",
              valueType: "string",
              options: [
                { id: "1", name: "オプション1" },
                { id: "2", name: "オプション2" },
              ],
            },
            // ラジオフィールド
            radioField: {
              type: "radio",
              label: "ラジオフィールド",
              valueType: "string",
              options: [
                { id: "1", name: "オプション1" },
                { id: "2", name: "オプション2" },
              ],
            },
            // 日付フィールド
            dateField: {
              type: "date",
              label: "日付フィールド",
            },
            // YMDフィールド
            ymdField: {
              type: "ymd",
              label: "年月日フィールド",
              labels: {
                year: "年",
                month: "月",
                day: "日",
              },
            },
            // チェックボックスフィールド
            checkboxField: {
              type: "checkbox",
              label: "チェックボックス",
            },
            // アドレスフィールド
            addressField: {
              type: "address",
              label: "住所フィールド",
              labels: {
                title: "住所",
                zip: "郵便番号",
                address1: "住所1",
                address2: "住所2",
              },
            },
            // シンプル配列フィールド
            simpleArrayField: {
              type: "simple-array",
              label: "シンプル配列",
              item: {
                type: "text",
                label: "項目",
              },
            },
            // 表示専用フィールド
            displayField: {
              type: "display",
              label: "表示専用フィールド",
            },
          },
        }}
        model={object({
          textField: string(),
          emailField: string(),
          numberField: number(),
          selectField: string(),
          multiSelectField: array(string()),
          radioField: string(),
          dateField: date(),
          checkboxField: boolean(),
          addressField: object({
            zip: string(),
            address1: string(),
            address2: string(),
          }),
        })}
      />,
    );

    expect(screen).toMatchSnapshot();
  });
});

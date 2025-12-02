// ログに出力すべきではないセンシティブな情報
const MASKED_KEYS = [
  // sensitiveなデータ
  "token",
  "refresh_token",
  "access_token",
  "id_token",
  "sessionToken",
  "secret",
  "password",
  "accessKey",
  "signature",
  "pinCode",
  // account
  "image",
  // 個人情報
  "lastName",
  "firstName",
  "lastNameKana",
  "firstNameKana",
  "nameKana",
  "zip",
  "prefecture",
  "city",
  "address1",
  "address2",
  "tel",
  "telNo",
  "phone",
  "phoneNo",
  "dateOfBirth",
  "gender",
  "changeToEmail",
  // valuecard
  "accessKey",
  "signature",
  // カード情報
  // "cardNo",
  "cardName",
  "cardholderEmail",
  "cardholderHomePhoneNumber",
  "cardholderHomePhoneNumberCountry",
  "cardholderMobilePhoneNumber",
  "cardholderMobilePhoneNumberCountry",
  "cardholderWorkPhoneNumber",
  "cardholderMobilePhoneNumberCountry",
  // 銀行口座情報
  "bankCode",
  "branchCode",
  "accountType",
  "accountNumber",
  "accountName",
  // 長文でそのままログに出力すべきではないデータ
  "introduction", //リッチテキスト
  "description",
  "description2",
  "ogDescription",
  "about",
  "caution",
  "html",
  "url",
  "tosUrl",
  "mapUrl",
  "memo",
];

/**
 * ログ出力時に、オブジェクトのキーがsensitiveな値の場合、その値を"***"に置き換える。
 * @param args
 * @returns
 */
export function maskSensitiveData(
  args?: Record<string, unknown>,
  options?: {
    returnJson?: boolean;
  },
) {
  // objは参照渡しのため、元のオブジェクトを変更しないように新しいオブジェクトを作成する
  const obj = structuredClone(args);
  if (options?.returnJson) {
    return convert(obj);
  }
  return JSON.stringify(convert(obj));
}

function convert(obj?: Record<string, unknown>) {
  if (!obj) return obj;
  for (const key in obj) {
    // biome-ignore lint/suspicious/noPrototypeBuiltins: <explanation>
    if (obj.hasOwnProperty(key)) {
      if (MASKED_KEYS.includes(key)) {
        obj[key] = "*"; // マスク対象のキーの場合、値を'*'に置き換えます
      } else if (typeof obj[key] === "object") {
        convert(obj[key] as Record<string, unknown>); // プロパティがオブジェクトの場合、再帰的に探索します
      }
    }
  }
  return obj;
}

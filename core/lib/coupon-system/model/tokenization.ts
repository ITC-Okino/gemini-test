/** 加盟店カード番号トークン化 成功時のレスポンス */
export type TokenizationSuccessResponse = {
  result: {
    status: string;
    token: string;
    expirationDate: string;
  };
};

/** 加盟店カード番号トークン化 失敗時のレスポンス */
export type TokenizationErrorResponse = {
  result: {
    status: string;
    originalErrorCode: string;
    originalErrorMessage: string;
  };
};

/** 加盟店カード番号トークン化のレスポンス */
export type TokenizationResponse =
  | TokenizationSuccessResponse
  | TokenizationErrorResponse;

/**
 * ポイントイベント取得のエラー。
 */
export class AcquirePointEventActionError extends Error {
  title: string;
  description: string;

  static {
    AcquirePointEventActionError.prototype.name =
      "AcquirePointEventActionError";
  }

  constructor({
    title = "ポイントが受け取れませんでした",
    description,
  }: {
    title?: string;
    description: string;
  }) {
    super(`${title}\n${description}`);
    this.title = title;
    this.description = description;
  }
}

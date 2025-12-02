import { ActiveStatusEnum } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { describe, expect, it } from "vitest";
import { isInactiveUserStatusAction } from "./check-inactive-user-action";

describe("isInactiveUserStatusAction", () => {
  it("非アクティブなユーザーの場合、trueを返すこと", async () => {
    const inactiveUser = await generateTestUserWithAccount({
      userAccount: { status: ActiveStatusEnum.INACTIVE },
    });

    const result = await isInactiveUserStatusAction(inactiveUser.email!);
    expect(result).toBe(true);
  });

  it("アクティブなユーザーの場合、falseを返すこと", async () => {
    const activeUser = await generateTestUserWithAccount();

    const result = await isInactiveUserStatusAction(activeUser.email!);
    expect(result).toBe(false);
  });

  it("ユーザーが存在しない場合、falseを返すこと", async () => {
    const result = await isInactiveUserStatusAction("not-exist@example.com");
    expect(result).toBe(false);
  });
});

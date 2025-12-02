"use server";

import { getCurrentUser } from "@/core/lib/auth/user/current";
import type { SessionUser } from "@/core/lib/auth/user/session";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logServerActionSuccess } from "@/core/lib/logger/log-server-action";
import { logServerActionError } from "@/core/lib/logger/log-server-action";
import { logServerAction } from "@/core/lib/logger/log-server-action";
import { db, userPersonalizations } from "@/db";
import { eq } from "drizzle-orm";
import { isNil } from "es-toolkit";

const actionName = "isUnsetPersonalization";

export default async function isUnsetPersonalizationAction() {
  try {
    logServerAction({
      actionName,
    });

    const user = await getCurrentUser();

    const result = await isUnsetPersonalization(user);

    logServerActionSuccess({
      actionName,
      data: { result },
    });

    return {
      ok: true as const,
      data: result,
    };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false as const,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

async function isUnsetPersonalization(user: SessionUser | null) {
  if (!user) {
    return false;
  }

  if (!user || !user.userAccount) {
    return false;
  }

  const personalization = await db
    .select({
      interestedGenres: userPersonalizations.interestedGenres,
      providerArea: userPersonalizations.providerArea,
      married: userPersonalizations.married,
      hasChildren: userPersonalizations.hasChildren,
    })
    .from(userPersonalizations)
    .where(eq(userPersonalizations.userAccountId, user.userAccount.id))
    .get();

  if (!personalization) {
    return true;
  }

  return (
    !personalization.interestedGenres &&
    !personalization.providerArea &&
    isNil(personalization.married) &&
    isNil(personalization.hasChildren)
  );
}

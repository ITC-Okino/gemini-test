import {
  genericOAuthClient,
  magicLinkClient,
  oidcClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { userAccountChangeEmailClient } from "./plugins/user-account-change-email-client";

/**
 * Auth client.
 */
export const authClient = createAuthClient({
  // ##############
  // ## Settings ##
  // ##############

  basePath: "/api/auth",
  baseURL: process.env.NEXT_PUBLIC_APP_URL,

  // #############
  // ## Plugins ##
  // #############

  plugins: [
    /**
     * @see {@link https://www.better-auth.com/docs/plugins/magic-link}
     */
    magicLinkClient(),

    /**
     * @see {@link https://www.better-auth.com/docs/plugins/oauth2}
     */
    oidcClient(),

    /**
     * @see {@link https://www.better-auth.com/docs/plugins/generic-oauth}
     */
    genericOAuthClient(),

    /**
     * @see {@link ./plugins/user-account-change-email-client.ts}
     */
    userAccountChangeEmailClient(),
  ],
});

import { createAuthClient } from "better-auth/react";
import { twoFactorClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  plugins: [twoFactorClient()],
});

export const {
  signUp,
  signIn,
  signOut,
  useSession,
  getSession,
  revokeSession,
  revokeSessions,
  updateUser,
  changePassword,
  sendVerificationEmail,
  forgetPassword,
  resetPassword,
  linkSocial,
  listSessions,
} = authClient;

export type Session = typeof authClient.$Infer.Session;

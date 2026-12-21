export type FirebaseOptions = { apiKey: string; authDomain: string; projectId: string; appId: string };
export type BrindisAuth = { mode: "firebase"; options: FirebaseOptions | null } | { mode: "sites" };
type AuthEnv = {
  BRINDIS_AUTH_PROVIDER?: string;
  FIREBASE_API_KEY?: string;
  FIREBASE_AUTH_DOMAIN?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_APP_ID?: string;
};
export function authSettings(env: AuthEnv): BrindisAuth {
  if (!env.BRINDIS_AUTH_PROVIDER || env.BRINDIS_AUTH_PROVIDER === "sites") return { mode: "sites" };
  const apiKey = env.FIREBASE_API_KEY?.trim();
  const authDomain = env.FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  const appId = env.FIREBASE_APP_ID?.trim();
  if (env.BRINDIS_AUTH_PROVIDER !== "firebase" || !apiKey || !authDomain || !projectId || !appId ||
      !/^[a-z0-9-]+$/.test(projectId) || !/^[a-z0-9.-]+$/i.test(authDomain))
    return { mode: "firebase", options: null };
  return { mode: "firebase", options: { apiKey, authDomain, projectId, appId } };
}

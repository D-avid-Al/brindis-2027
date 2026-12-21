import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"), { timeoutDuration: 5000 });

export async function verifyFirebaseIdentity(header: string | null, projectId: string, verifier: JWTVerifyGetKey = keys) {
  if (!header || header.length > 8192) return null;
  const [scheme, token, ...extra] = header.split(" ");
  if (scheme !== "Bearer" || !token || extra.length) return null;
  try {
    const { payload } = await jwtVerify(token, verifier, {
      algorithms: ["RS256"], issuer: "https://securetoken.google.com/" + projectId, audience: projectId,
      requiredClaims: ["sub", "iat", "exp", "auth_time"], maxTokenAge: "1 hour",
    });
    const provider = (payload.firebase as { sign_in_provider?: string; tenant?: string } | undefined);
    if (payload.aud !== projectId || !payload.sub || payload.sub.length > 128 || payload.email_verified !== true || typeof payload.email !== "string" ||
        typeof payload.auth_time !== "number" || !Number.isFinite(payload.auth_time) ||
        payload.auth_time > Date.now() / 1000 || provider?.tenant ||
        (provider?.sign_in_provider !== "google.com" && provider?.sign_in_provider !== "password")) return null;
    return { userId: "firebase:" + projectId + ":" + payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

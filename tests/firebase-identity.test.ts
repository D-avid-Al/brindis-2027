import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { verifyFirebaseIdentity } from "../lib/firebase-identity.ts";
import { authSettings } from "../lib/firebase-settings.ts";

const project = "brindis-test";
const issuer = "https://securetoken.google.com/" + project;
const keys = await generateKeyPair("RS256");
const getKey = async () => keys.publicKey;
const now = Math.floor(Date.now() / 1000);
function token(overrides = {}) {
  return new SignJWT({ iss: issuer, aud: project, sub: "test-user", iat: now, exp: now + 600,
    auth_time: now - 10, email: "sample@example.test", email_verified: true,
    firebase: { sign_in_provider: "google.com" }, ...overrides })
    .setProtectedHeader({ alg: "RS256", kid: "fake-test-key" }).sign(keys.privateKey);
}

test("Sites sigue disponible y Firebase incompleto no acepta sesiones de otro origen", () => {
  assert.deepEqual(authSettings({}), { mode: "sites" });
  assert.deepEqual(authSettings({ BRINDIS_AUTH_PROVIDER: "firebase" }), { mode: "firebase", options: null });
  assert.deepEqual(authSettings({ BRINDIS_AUTH_PROVIDER: "error" }), { mode: "firebase", options: null });
});
test("Google y correo confirmado reciben una identidad Firebase separada de Sites", async () => {
  for (const sign_in_provider of ["google.com", "password"]) {
    const id = await verifyFirebaseIdentity("Bearer " + await token({ firebase: { sign_in_provider } }), project, getKey);
    assert.deepEqual(id, { userId: "firebase:brindis-test:test-user", email: "sample@example.test" });
  }
});
test("rechaza tokens ajenos, expirados, sin correo verificado y de proveedores no habilitados", async () => {
  for (const patch of [{ aud: "otro-proyecto" }, { aud: [project, "otro"] }, { iss: "https://example.test" },
    { exp: now - 1 }, { auth_time: now + 60 }, { email_verified: false }, { sub: "" },
    { firebase: { sign_in_provider: "anonymous" } }, { firebase: { sign_in_provider: "google.com", tenant: "otro" } }]) {
    assert.equal(await verifyFirebaseIdentity("Bearer " + await token(patch), project, getKey), null);
  }
  assert.equal(await verifyFirebaseIdentity(null, project, getKey), null);
});

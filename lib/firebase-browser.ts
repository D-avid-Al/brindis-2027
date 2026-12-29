import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import type { FirebaseOptions } from "./firebase-settings";

export function firebaseAuth(config: FirebaseOptions) {
  const name = "brindis-" + config.projectId;
  const app = getApps().some((candidate) => candidate.name === name) ? getApp(name) : initializeApp(config, name);
  const auth = getAuth(app);
  auth.languageCode = "es";
  return auth;
}

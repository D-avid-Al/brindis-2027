import type { NextConfig } from "next";

// Firebase's official transparent auth-helper proxy, only to this project's existing hosting domain.
const firebaseHost = process.env.FIREBASE_AUTH_DOMAIN?.trim();
const nextConfig: NextConfig = {
  async rewrites() {
    if (!firebaseHost || !/^[a-z0-9-]+\.firebaseapp\.com$/i.test(firebaseHost)) return [];
    return [
      {source:"/__/auth/:path*", destination:`https://${firebaseHost}/__/auth/:path*`},
      {source:"/__/firebase/init.json", destination:`https://${firebaseHost}/__/firebase/init.json`},
    ];
  },
};

export default nextConfig;

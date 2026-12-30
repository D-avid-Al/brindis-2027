import type { NextConfig } from "next";

// Firebase's official transparent auth-helper proxy, only to this project's existing hosting domain.
const firebaseHost = process.env.FIREBASE_AUTH_DOMAIN?.trim();
const nextConfig: NextConfig = {
  async redirects() {
    return [{source:"/deseos",destination:"/#deseos",permanent:false},{source:"/mural",destination:"/#mural",permanent:false},{source:"/conexiones",destination:"/#conexiones",permanent:false},{source:"/lista",destination:"/#lista",permanent:false},{source:"/",has:[{type:"host",value:"brindis-2027-five.vercel.app"},{type:"query",key:"brindis-login",value:"1"},{type:"query",key:"mode",value:"signIn"}],destination:"https://telus2027.vercel.app/",permanent:false}];
  },
  async rewrites() {
    if (!firebaseHost || !/^[a-z0-9-]+\.firebaseapp\.com$/i.test(firebaseHost)) return [];
    return [
      {source:"/__/auth/:path*", destination:`https://${firebaseHost}/__/auth/:path*`},
      {source:"/__/firebase/init.json", destination:`https://${firebaseHost}/__/firebase/init.json`},
    ];
  },
};

export default nextConfig;

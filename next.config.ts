
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hxeqtcetoypqbacouxlz.supabase.co",
      },
      {
        protocol: "https",
        hostname: "pub-402ca3839b3c404ab35bee58824d4abd.r2.dev",
      },
      {
  protocol: "https",
  hostname: "media.alamatika.com",
},
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  redirects: async () => [
    { source: "/blog/no-accounts-no-database-no-tracking", destination: "/blog/no-accounts-no-database", permanent: true },
  ],
};

export default config;

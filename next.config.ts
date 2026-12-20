import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 75 is the default; 90 keeps small text in the design mockups crisp
  images: { qualities: [75, 90] },
};

export default nextConfig;

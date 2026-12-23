import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 75 is the default; 90 keeps small text in the design mockups crisp
  images: { qualities: [75, 90] },
  // Let browsers keep these between pages and visits instead of asking for them again every time
  async headers() {
    const keep = (source: string, seconds: number) => ({ source, headers: [{ key: "Cache-Control", value: `public, max-age=${seconds}` }] });
    return [keep("/fonts/:file*", 31536000), keep("/highlights/:file*", 3600), keep("/brands/:file*", 86400), keep("/cursors/:file*", 86400)];
  },
};

export default nextConfig;

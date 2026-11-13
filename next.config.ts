import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Trang phụ thuộc phiên đăng nhập theo từng request nên render động. */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

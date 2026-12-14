import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  /* This app lives in a subfolder of a larger repo with its own lockfile. */
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mawil/shared"],
  // ربط Supabase مع Vercel قد يضبط العنوان والمفتاح العام بأسماء دون NEXT_PUBLIC_، وكلاهما عام وآمن للمتصفح
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY ?? "",
  },
  cacheComponents: true,
  partialPrefetching: true,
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

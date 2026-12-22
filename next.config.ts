import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// The interactive rebuild lives beside the legacy pages, in app/[lang]/fx/<page>.
// With NEXT_PUBLIC_FX=1, each directory there is served at its public URL
// (app/[lang]/fx/about -> /about, fx/home -> /). Legacy pages are never edited, and
// with the flag off these routes 404 and nothing is rewritten. Restart the dev
// server after adding a page directory.
const FX = process.env.NEXT_PUBLIC_FX === "1";
function fxPages(): string[] {
  if (!FX) return [];
  try {
    return fs
      .readdirSync(path.join(process.cwd(), "app/[lang]/fx"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
      .map((d) => d.name);
  } catch {
    return [];
  }
}
const LOCALES = "en|en-GB|es|fr|de";

const nextConfig: NextConfig = {
  // The festive endpoint is read by a server route. Inline the value resolved at build time (hosting-project variable, or
  // .env.production) so the running server never depends on whether the host also exposes .env files at runtime.
  env: { FESTIVE_API_URL: process.env.FESTIVE_API_URL ?? "" },
  // The dev badge sat on top of the floating wallet during review.
  devIndicators: false,
  // Inline the page's CSS so it does not block first paint (Lighthouse: ~450ms). Only for the
  // interactive build, so the legacy HTML stays byte-identical with the flag off.
  experimental: { inlineCss: FX },
  async rewrites() {
    return {
      beforeFiles: fxPages().map((name) => ({
        source: name === "home" ? `/:lang(${LOCALES})` : `/:lang(${LOCALES})/${name}`,
        destination: `/:lang/fx/${name}`,
      })),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;

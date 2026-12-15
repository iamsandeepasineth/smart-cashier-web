// Used only at build time by scripts/prerender.mjs to write each page's HTML.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import { LanguageProvider, type Lang } from "./i18n";
import type { RouteId } from "./config/routes";
import type { ReleaseInfo } from "./lib/useLatestRelease";

export function render(lang: Lang, page: RouteId, release: ReleaseInfo) {
  return renderToString(
    <StrictMode>
      <LanguageProvider lang={lang}>
        <App page={page} initialRelease={release} />
      </LanguageProvider>
    </StrictMode>,
  );
}

export { headTags, robotsTxt, sitemapXml, llmsTxt } from "./seo/head";
export { ROUTES } from "./config/routes";
export { LANGUAGES } from "./i18n";
export { FALLBACK_RELEASE, releaseFromGitHub } from "./lib/useLatestRelease";
export { ENV } from "./config/env";

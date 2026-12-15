import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import App from "./App";
import { LanguageProvider, savedLang } from "./i18n";
import { localePath, matchPath, routeById } from "./config/routes";
import { FALLBACK_RELEASE, type ReleaseInfo } from "./lib/useLatestRelease";
import "./index.css";

declare global {
  interface Window {
    /** Latest release, read from GitHub when the site was built (set in the prerendered HTML). */
    __RELEASE__?: ReleaseInfo;
  }
}

const { lang, id } = matchPath(window.location.pathname);

// Old ?lang=si links, and visitors who picked Sinhala before, go to the Sinhala address.
// Crawlers carry no saved choice, so they always get the page they asked for.
const wanted = new URLSearchParams(window.location.search).get("lang") === "si" ? "si" : savedLang();
if (wanted === "si" && lang === "en" && id !== "notFound") {
  window.location.replace(localePath("si", routeById(id)!.path) + window.location.hash);
}

if (import.meta.env.DEV && lang === "si") void import("./fonts-si.css");

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <LanguageProvider lang={lang}>
      <App page={id} initialRelease={window.__RELEASE__ ?? FALLBACK_RELEASE} />
    </LanguageProvider>
  </StrictMode>
);

// Built pages arrive with the HTML already in place (see scripts/prerender.mjs): attach to it.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);

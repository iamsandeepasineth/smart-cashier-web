import { useEffect, useState } from "react";
import { ENV } from "../config/env";

export interface ReleaseInfo {
  /** Where the download button points. */
  url: string;
  version: string | null;
  sizeMb: number | null;
  /** True once we have the direct .exe link from GitHub. */
  direct: boolean;
}

const CACHE_KEY = "minipos-latest-release";
const CACHE_MS = 30 * 60 * 1000;

/** The releases page, used until the direct .exe link is known. */
export const FALLBACK_RELEASE: ReleaseInfo = {
  url:
    ENV.downloadUrl ||
    ENV.releasesPageUrl ||
    (ENV.githubRepo ? `https://github.com/${ENV.githubRepo}/releases/latest` : "#"),
  version: null,
  sizeMb: null,
  direct: false,
};

function readCache(): ReleaseInfo | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, info } = JSON.parse(raw);
    return Date.now() - at < CACHE_MS ? info : null;
  } catch {
    return null;
  }
}

function writeCache(info: ReleaseInfo) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), info }));
  } catch {
    /* storage blocked - fine */
  }
}

export type GhRelease = {
  tag_name?: string;
  assets?: { name: string; size: number; browser_download_url: string }[];
};

/** Turns a GitHub "latest release" answer into what the page shows. Null if it has no .exe. */
export function releaseFromGitHub(rel: GhRelease): ReleaseInfo | null {
  const exe = rel.assets?.find((a) => /\.exe$/i.test(a.name));
  if (!exe) return null;
  return {
    url: exe.browser_download_url,
    version: rel.tag_name ?? null,
    sizeMb: Math.round(exe.size / (1024 * 1024)),
    direct: true,
  };
}

/**
 * Latest Windows installer. `initial` is the release read at build time, so the
 * prerendered page already shows the version and the direct link; the browser
 * then checks GitHub again, at most every 30 minutes, in case a newer one is out.
 */
export function useLatestRelease(initial: ReleaseInfo): ReleaseInfo {
  const [info, setInfo] = useState<ReleaseInfo>(initial);

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setInfo(cached);
      return;
    }
    if (!ENV.githubRepo) return;
    const ctrl = new AbortController();
    fetch(`https://api.github.com/repos/${ENV.githubRepo}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? (r.json() as Promise<GhRelease>) : Promise.reject(new Error(String(r.status)))))
      .then((rel) => {
        const next = releaseFromGitHub(rel);
        if (!next) return;
        writeCache(next);
        setInfo(next);
      })
      .catch(() => {
        /* keep what we have */
      });
    return () => ctrl.abort();
  }, []);

  return info;
}

/** e.g. "v2.1.0 · Windows installer (.exe) · 98 MB". `installer` is the translated middle part. */
export function releaseLine(info: ReleaseInfo, installer: string) {
  return [info.version, installer, info.sizeMb ? `${info.sizeMb} MB` : null]
    .filter(Boolean)
    .join(" · ");
}

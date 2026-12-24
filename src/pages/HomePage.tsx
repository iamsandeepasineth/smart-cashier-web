import { Hero } from "../components/Hero";
import { Features } from "../components/Features";
import { MultiCounter } from "../components/MultiCounter";
import { Repairs } from "../components/Repairs";
import { Care } from "../components/Care";
import { Pricing } from "../components/Pricing";
import { Videos } from "../components/Videos";
import { Faq } from "../components/Faq";
import { DownloadCta } from "../components/DownloadCta";
import type { ReleaseInfo } from "../lib/useLatestRelease";

export function HomePage({ release }: { release: ReleaseInfo }) {
  return (
    <>
      <Hero release={release} />
      <Features />
      <MultiCounter />
      <Repairs />
      <Care />
      <Pricing />
      <Videos />
      <Faq />
      <DownloadCta release={release} />
    </>
  );
}

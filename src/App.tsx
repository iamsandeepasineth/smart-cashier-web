import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { WhatsAppFab } from "./components/WhatsAppFab";
import { HomePage } from "./pages/HomePage";
import {
  ContactPage, DownloadPage, FeaturesPage, MobileShopPage, NotFoundPage, PricingPage, RepairShopPage, TextPage,
} from "./pages/OtherPages";
import type { RouteId } from "./config/routes";
import { PageContext } from "./lib/page";
import { useLatestRelease, type ReleaseInfo } from "./lib/useLatestRelease";

function Page({ id, release }: { id: RouteId; release: ReleaseInfo }) {
  switch (id) {
    case "home": return <HomePage release={release} />;
    case "features": return <FeaturesPage release={release} />;
    case "pricing": return <PricingPage release={release} />;
    case "download": return <DownloadPage release={release} />;
    case "mobileShop": return <MobileShopPage release={release} />;
    case "repairShop": return <RepairShopPage release={release} />;
    case "contact": return <ContactPage />;
    case "about":
    case "privacy":
    case "terms":
      return <TextPage page={id} />;
    default: return <NotFoundPage />;
  }
}

export default function App({ page, initialRelease }: { page: RouteId; initialRelease: ReleaseInfo }) {
  const release = useLatestRelease(initialRelease);
  return (
    <PageContext.Provider value={page}>
      <Nav />
      <main>
        <Page id={page} release={release} />
      </main>
      <Footer />
      <WhatsAppFab />
    </PageContext.Provider>
  );
}

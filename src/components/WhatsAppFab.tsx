import { useI18n } from "../i18n";
import { hasWhatsApp, whatsappLink } from "../lib/whatsapp";
import { WhatsAppIcon } from "./ui";

export function WhatsAppFab() {
  const { t } = useI18n();
  if (!hasWhatsApp) return null;
  return (
    <a
      href={whatsappLink(t("whatsapp.demoMessage"))}
      target="_blank"
      rel="noopener"
      aria-label={t("whatsapp.fab")}
      className="fab fixed bottom-4 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,.55)] transition-transform hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";
import type { CategoryWithCount } from "@/config/categories.config";
import { getPublicSiteSettings } from "@/lib/site-settings-repo";
import FooterClient from "@/components/FooterClient";

async function CurrentYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export default async function Footer({
  categories = [],
}: {
  categories?: CategoryWithCount[];
}) {
  const settings = await getPublicSiteSettings();
  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de mais informações sobre os cursos da ${siteConfig.name}.`
  );

  return (
    <FooterClient
      categories={categories}
      settings={settings}
      whatsappUrl={whatsappUrl}
      currentYearSlot={
        <Suspense fallback={<span>2026</span>}>
          <CurrentYear />
        </Suspense>
      }
    />
  );
}

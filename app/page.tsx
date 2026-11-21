import { Arena } from "@/components/Arena";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Events } from "@/components/Events";
import { Final } from "@/components/Final";
import { Hero } from "@/components/Hero";
import { LegalSheets } from "@/components/LegalSheets";
import { League } from "@/components/League";
import { Loader } from "@/components/Loader";
import { Marquee } from "@/components/Marquee";
import { Nav } from "@/components/Nav";
import { PageEffects } from "@/components/PageEffects";
import { PhoneFlow } from "@/components/PhoneFlow";
import { Trending } from "@/components/Trending";
import { Why } from "@/components/Why";
import { getCatalog } from "@/lib/catalog";

/** Static page, refreshed in the background so the catalogue never makes a visitor wait. */
// Must be a literal for Next.js: 12 hours (keep in sync with CATALOG_REVALIDATE in lib/catalog.ts).
export const revalidate = 43200;

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <CatalogProvider initial={catalog}>
      <Loader />
      <Nav />
      <main id="top">
        <Hero />
        <Marquee />
        <Trending />
        <Events />
        <PhoneFlow />
        <Arena />
        <Why />
        <div className="nightwrap">
          <League />
          <Final />
        </div>
      </main>
      <LegalSheets />
      <PageEffects />
    </CatalogProvider>
  );
}

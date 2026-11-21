import { getCatalog } from "@/lib/catalog";

/**
 * Safety net for the rare case where the page was generated while the catalogue APIs were down:
 * the client asks for the catalogue once and fills the page in. Healthy responses are cached at the edge.
 */
export async function GET() {
  const catalog = await getCatalog();
  const healthy = catalog.shows.length > 0 || catalog.characters.length > 0;
  return Response.json(catalog, {
    headers: {
      "Cache-Control": healthy ? "public, s-maxage=3600, stale-while-revalidate=86400" : "no-store",
    },
  });
}

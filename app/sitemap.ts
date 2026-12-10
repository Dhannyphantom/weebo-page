import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/terms", "/privacy", "/child-safety", "/delete-account"].map((p) => ({ url: site.url + p, changeFrequency: p ? "yearly" : "weekly", priority: p ? 0.3 : 1 }));
}

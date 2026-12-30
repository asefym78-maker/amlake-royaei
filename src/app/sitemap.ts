import type { MetadataRoute } from "next";
import { getPublicProperties } from "../lib/airtable";

const SITE_URL = "https://amlakeroyaei.com";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const home: MetadataRoute.Sitemap[number] = {
    url: SITE_URL,
    changeFrequency: "weekly",
    priority: 1,
  };

  try {
    const properties = await getPublicProperties();
    const propertyUrls = properties.map((property) => ({
      url: `${SITE_URL}/property/${encodeURIComponent(property.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    return [home, ...propertyUrls];
  } catch (error) {
    console.error("Unable to build property sitemap", error);
    return [home];
  }
}

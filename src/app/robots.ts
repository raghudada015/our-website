import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";

export default function robots(): MetadataRoute.Robots {
  const publicAllow = ["/", "/llms.txt"];
  const privateDisallow = ["/admin", "/api/"];

  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: "Bingbot",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: "PerplexityBot",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: "ClaudeBot",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: privateDisallow,
      },
    ],
    host: siteConfig.siteUrl,
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}

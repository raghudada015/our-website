import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.brandName,
    short_name: "Raghu Dada",
    description: siteConfig.defaultDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#7A1C1C",
    icons: [
      {
        src: "/images/webiox-icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}

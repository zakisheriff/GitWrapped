import type { MetadataRoute } from "next";
import { SITE, summary } from "@/lib/site";
import { wrappedYear } from "@/lib/year";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name, short_name: SITE.shortName, description: summary(wrappedYear()),
    start_url: "/", display: "standalone", background_color: "#1c1c1d", theme_color: "#1c1c1d",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

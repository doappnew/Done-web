import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DONE WEB",
    short_name: "DONE WEB",
    description: "Your Vision. Our Digital Expertise.",
    start_url: "/",
    display: "standalone",
    background_color: "#06152F",
    theme_color: "#06152F",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

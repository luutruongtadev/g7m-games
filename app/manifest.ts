import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Trải Chiếu", short_name: "Trải Chiếu", description: "Trò chơi Tết cho cả nhà", lang: "vi", start_url: "/", display: "standalone", background_color: "#FFC61A", theme_color: "#FFC61A", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}

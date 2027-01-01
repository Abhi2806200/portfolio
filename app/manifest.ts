import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Abhishek Agnihotri — Full Stack Developer",
    short_name: "AA Dev",
    description:
      "Full Stack Developer specializing in React, Next.js, TypeScript & AI integration. Available for freelance projects.",
    start_url: "/",
    display: "standalone",
    background_color: "#E4E1E4",
    theme_color: "#E4E1E4",
    icons: [
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}

import type { MetadataRoute } from "next";

// TODO: update to the real production domain after deploy.
const BASE_URL = "https://digital-invitations.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/designs",
    "/create",
    "/contact",
    "/barat",
    "/gold-envelope",
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));
}

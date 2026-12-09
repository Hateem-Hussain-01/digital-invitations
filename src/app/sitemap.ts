import type { MetadataRoute } from "next";

const BASE_URL = "https://digital-invitations-six.vercel.app";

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

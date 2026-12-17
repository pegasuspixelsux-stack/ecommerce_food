import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Las fotos ya son JPG livianos en /public: se sirven directo, sin el optimizador de Vercel (devuelve 402 al pasar la cuota).
  images: { unoptimized: true },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  async redirects() {
    // Ya no hay página de login: se abre como ventana sobre la portada.
    return [{ source: "/login", destination: "/?ingresar=admin", permanent: false }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

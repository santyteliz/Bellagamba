import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [96, 160, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Fotos subidas desde el panel (Supabase Storage) y fotos de Hunter
    remotePatterns: [
      ...(supabaseHost ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : []),
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "*.hunterapp.ai" },
    ],
  },
  poweredByHeader: false,
  // Metadata en el <head> para todos (no streaming): SEO/Lighthouse y previews de WhatsApp
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      {
        source: "/propiedades/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  // Secciones dadas de baja en las correcciones: 301 a lo que las reemplaza
  async redirects() {
    return [
      { source: "/inmobiliaria/emprendimientos", destination: "/inmobiliaria/venta?emprendimiento=1", permanent: true },
      { source: "/inmobiliaria/busqueda-personalizada", destination: "/inmobiliaria/contacto?asunto=busco", permanent: true },
      { source: "/inmobiliaria/tasacion", destination: "/inmobiliaria/contacto?asunto=tasacion", permanent: true },
      { source: "/portal-clientes", destination: "/inmobiliaria", permanent: false },
      { source: "/portal-clientes/:path*", destination: "/inmobiliaria", permanent: false },
    ];
  },
};

export default nextConfig;

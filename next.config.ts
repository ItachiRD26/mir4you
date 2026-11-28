import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // firebase-admin (y sus dependencias @grpc/grpc-js, google-gax, @google-cloud/firestore)
  // usan requires dinamicos que el bundler de Next rompe en el runtime serverless de
  // Vercel -- "Failed to load external module firebase-admin-..." en TODAS las rutas que
  // tocan Firebase Admin (confirmado via logs reales de Vercel, nov 2026: la pagina
  // principal Y el cron de catalog-scan devolvian 500 con ese error exacto). Fix estandar
  // de Next.js: decirle al bundler que empaquete estos paquetes tal cual (sin tocarlos) en
  // vez de intentar tree-shakearlos/bundlearlos.
  serverExternalPackages: ["firebase-admin", "@google-cloud/firestore", "google-gax", "@grpc/grpc-js"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "file.mir4global.com",
        pathname: "/**",
      },
    ],
  },
};

export default withNextIntl(nextConfig);

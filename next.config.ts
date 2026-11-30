import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // firebase-admin y su arbol de dependencias (@grpc/grpc-js, google-gax,
  // @google-cloud/firestore, google-auth-library, jwks-rsa, etc) usan requires dinamicos
  // que el bundler de Next rompe en el runtime serverless de Vercel -- "Failed to load
  // external module firebase-admin-..." (confirmado via logs reales de Vercel, nov 2026).
  // La lista se amplio (2do intento) porque la ruta del cron seguia dando 500 con la
  // lista corta -- agrega el arbol COMPLETO de dependencias declaradas en el
  // package.json de firebase-admin, no solo las 2-3 mas obvias.
  //
  // 3er round (30 nov 2026): externalizar jwks-rsa (de la lista de arriba) hizo que
  // Node intentara un require() CJS crudo sobre "jose" en el Lambda de Vercel -- y jose
  // 6.x es ESM puro (sin entrada "require" en su package.json), asi que explotaba con
  // ERR_REQUIRE_ESM. Rompia verifyIdToken (login con Google via /api/auth/session) Y el
  // cron de catalog-scan (los dos usan adminAuth). Fix: ver "overrides" en package.json,
  // fuerza a jose a resolver en su ultima version con CJS real (4.x) en TODO el arbol,
  // no solo en jwks-rsa -- confirmado localmente simulando el mismo require() crudo que
  // usa el runtime serverless.
  serverExternalPackages: [
    "firebase-admin",
    "@google-cloud/firestore",
    "@google-cloud/storage",
    "google-gax",
    "google-auth-library",
    "jwks-rsa",
    "jsonwebtoken",
    "@grpc/grpc-js",
    "@grpc/proto-loader",
    "gaxios",
    "gcp-metadata",
    "gtoken",
    "teeny-request",
  ],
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

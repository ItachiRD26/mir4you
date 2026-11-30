import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Vive en app/ (afuera de [locale]) a proposito -- Next.js hereda este archivo de imagen
// para TODAS las rutas hijas que no definan su propio opengraph-image, asi que cubre las
// 3 locales sin tener que triplicarlo. Texto en español nomas (no vale la pena generar 3
// imagenes solo por el tagline) -- el titulo/descripcion de cada locale ya se manejan por
// separado en generateMetadata (ver app/[locale]/layout.tsx).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default function OpengraphImage() {
  const markPath = join(process.cwd(), "public", "logo", "mark-256.png");
  const markBase64 = readFileSync(markPath).toString("base64");
  const markDataUrl = `data:image/png;base64,${markBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          backgroundColor: "#070a0d",
          backgroundImage:
            "radial-gradient(circle at 24% 20%, rgba(242,169,73,0.16), transparent 42%), radial-gradient(circle at 78% 82%, rgba(45,212,191,0.14), transparent 46%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og no soporta next/image */}
          <img src={markDataUrl} width={104} height={104} alt="" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 2 }}>
            <span style={{ fontSize: 76, fontWeight: 700, color: "#eef1f4", letterSpacing: -1 }}>MIR4</span>
            <span style={{ fontSize: 76, fontWeight: 700, color: "#facc15", letterSpacing: -1 }}>HUNTER</span>
          </div>
        </div>
        <span style={{ fontSize: 30, color: "#8d98a6" }}>
          Encontrá tu próxima cuenta de MIR4. Antes que nadie.
        </span>
      </div>
    ),
    { ...size },
  );
}

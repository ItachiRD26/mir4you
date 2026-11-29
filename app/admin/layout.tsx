import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocalAdminAllowed } from "@/lib/adminGuard";
import "@/app/globals.css";

// Ruta plana a proposito (sin [locale], sin layout de marketing/dashboard) -- es una
// herramienta interna para el dueño, no parte del sitio publico. notFound() en vez de un
// redirect: no le da ninguna pista a quien intente entrar por error de que /admin existe.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isLocalAdminAllowed()) {
    notFound();
  }

  return (
    <html lang="es">
      <body className="min-h-screen bg-bg text-text antialiased">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="font-headline text-2xl tracking-tight text-text">Panel de Admin</h1>
              <p className="text-sm text-text-dim">Solo visible en local (NODE_ENV ≠ production) -- referidos, influencers y pagos.</p>
            </div>
            <Link href="/admin" className="rounded-full border border-line px-4 py-1.5 text-sm text-text-dim transition hover:border-accent hover:text-accent">
              ← Resumen
            </Link>
          </div>
          {children}
        </div>
      </body>
    </html>
  );
}

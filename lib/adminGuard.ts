// Panel de admin: pedido explicito del dueño -- "un panel de administracion que funcione
// localhost con la misma base de datos". Sin login propio: la barrera es que SOLO corre
// en modo desarrollo (NODE_ENV !== "production"). `next dev` (local) siempre pone
// NODE_ENV=development; cualquier build de produccion (Vercel, "next build && next start")
// lo pone en "production" sin importar el host, asi que esto bloquea /admin incluso si
// alguien desplegara este codigo por error -- mas robusto que mirar el header Host (que
// se puede falsificar) o un query param.
export function isLocalAdminAllowed(): boolean {
  return process.env.NODE_ENV !== "production";
}

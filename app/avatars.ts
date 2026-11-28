// Avatares placeholder (6 opciones) -- el usuario va a subir fotos de perfil reales mas
// adelante para reemplazar estos gradientes. Mientras tanto, cada uno es un degrade de
// color simple, distinto entre si, sin depender de ningun archivo externo.
export interface AvatarOption {
  id: number;
  gradient: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 0, gradient: "linear-gradient(135deg, #e5202e, #7a0f17)" },
  { id: 1, gradient: "linear-gradient(135deg, #2563eb, #0f2e8f)" },
  { id: 2, gradient: "linear-gradient(135deg, #16a34a, #0a4a21)" },
  { id: 3, gradient: "linear-gradient(135deg, #b45309, #5c2a04)" },
  { id: 4, gradient: "linear-gradient(135deg, #7c3aed, #3b1377)" },
  { id: 5, gradient: "linear-gradient(135deg, #db2777, #6b0f3a)" },
];

export function getAvatarGradient(avatarId: number | null | undefined): string {
  const option = AVATAR_OPTIONS.find((a) => a.id === avatarId);
  return option?.gradient ?? AVATAR_OPTIONS[0].gradient;
}

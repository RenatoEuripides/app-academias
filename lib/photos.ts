export const photos = {
  hero: "/fotos/hero-box.jpg",
  crossfit: "/fotos/crossfit.jpg",
  natacao: "/fotos/natacao-2.jpg",
  natacaoPool: "/fotos/natacao.jpg",
  natacaoLanes: "/fotos/natacao-3.jpg",
  dojo: "/fotos/dojo.jpg",
  dojoKick: "/fotos/dojo-2.jpg",
  dojoJudo: "/fotos/dojo-3.jpg",
  academia: "/fotos/academia.jpg",
  evento: "/fotos/evento.jpg",
  personal: "/fotos/personal.jpg",
  treino: "/fotos/treino.jpg",
} as const;

export function photoForSegment(segment: string) {
  const key = segment.toLowerCase();
  if (key.includes("nata")) return photos.natacao;
  if (key.includes("marcial") || key.includes("jiu") || key.includes("dojo")) return photos.dojo;
  if (key.includes("cross")) return photos.crossfit;
  if (key.includes("personal") || key.includes("estúdio") || key.includes("estudio")) return photos.personal;
  if (key.includes("arena")) return photos.evento;
  return photos.academia;
}

export const photoLibrary = [
  photos.hero,
  photos.crossfit,
  photos.academia,
  photos.personal,
  photos.treino,
  photos.natacao,
  photos.natacaoPool,
  photos.natacaoLanes,
  photos.dojo,
  photos.dojoKick,
  photos.dojoJudo,
  photos.evento,
];

export const segmentGallery = [
  { name: "Academia", photo: photos.academia, line: "Musculação, funcional e turmas o dia inteiro." },
  { name: "Estúdio", photo: photos.personal, line: "Aulas menores, professor perto e grade fechada." },
  { name: "Crossfit", photo: photos.crossfit, line: "WOD, LPO e comunidade no box." },
  { name: "Personal", photo: photos.treino, line: "Treino individual com plano e acompanhamento." },
  { name: "Artes marciais", photo: photos.dojo, line: "Tatame, graduação e turmas kids e adulto." },
  { name: "Natação", photo: photos.natacao, line: "Piscina, níveis e turmas infantis." },
  { name: "Arena", photo: photos.evento, line: "Eventos, lotes, cupons e ingresso na mesma marca." },
];

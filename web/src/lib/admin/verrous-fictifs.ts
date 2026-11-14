import type { ParrainageVerrouille } from "./types";

export const verrousFictifs: ParrainageVerrouille[] = [
  {
    id: "v1",
    filleul: { prenom: "Moussa", nom: "Diallo" },
    parrain: { prenom: "Estelle", nom: "Aka" },
    echecs_consecutifs: 3,
    echecs_cumules: 3,
    bloque_jusqua: "2026-11-07T09:12:00Z",
    bloque_definitivement: false,
  },
  {
    id: "v2",
    filleul: { prenom: "Fanta", nom: "Koné" },
    parrain: { prenom: "Yves", nom: "Kouamé" },
    echecs_consecutifs: 0,
    echecs_cumules: 5,
    bloque_jusqua: null,
    bloque_definitivement: true,
  },
  {
    id: "v3",
    filleul: { prenom: "Kevin", nom: "N'Guessan" },
    parrain: { prenom: "Prisca", nom: "Tano" },
    echecs_consecutifs: 3,
    echecs_cumules: 4,
    bloque_jusqua: "2026-11-12T18:00:00Z",
    bloque_definitivement: false,
  },
  {
    id: "v4",
    filleul: { prenom: "Eric", nom: "Gnahoré" },
    parrain: { prenom: "Serge", nom: "Yao" },
    echecs_consecutifs: 2,
    echecs_cumules: 5,
    bloque_jusqua: null,
    bloque_definitivement: true,
  },
];
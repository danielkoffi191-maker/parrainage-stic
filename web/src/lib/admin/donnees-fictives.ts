import type { Parrainage } from "./types";

export const parrainagesFictifs: Parrainage[] = [
  {
    id: "1",
    filleul: { prenom: "Awa", nom: "Traoré", promotion: "26 INP" },
    parrain: { prenom: "Yves", nom: "Kouamé" },
    statut: "signe",
    date_creation: "2026-11-02T10:00:00Z",
    date_signature: "2026-11-03T15:30:00Z",
    date_revocation: null,
  },
  {
    id: "2",
    filleul: { prenom: "Moussa", nom: "Diallo", promotion: "26 INP" },
    parrain: { prenom: "Estelle", nom: "Aka" },
    statut: "en_attente",
    date_creation: "2026-11-04T09:00:00Z",
    date_signature: null,
    date_revocation: null,
  },
  {
    id: "3",
    filleul: { prenom: "Fanta", nom: "Koné", promotion: "25 INP" },
    parrain: { prenom: "Yves", nom: "Kouamé" },
    statut: "revoque",
    date_creation: "2026-11-01T08:00:00Z",
    date_signature: "2026-11-02T11:00:00Z",
    date_revocation: "2026-11-05T14:00:00Z",
  },
  {
    id: "4",
    filleul: { prenom: "Ibrahim", nom: "Bamba", promotion: "26 INP" },
    parrain: { prenom: "Estelle", nom: "Aka" },
    statut: "signe",
    date_creation: "2026-11-03T13:00:00Z",
    date_signature: "2026-11-04T16:00:00Z",
    date_revocation: null,
  },
];
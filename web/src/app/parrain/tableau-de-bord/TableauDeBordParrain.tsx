"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import BoutonTheme from "@/components/BoutonTheme";
import { createClient } from "@/lib/supabase/clients";
import FenetreRevocation from "./FenetreRevocation";
import OngletProfil, { type ProfilComplet } from "./OngletProfil";
import { motsGenre } from "./genre";

const PAGE_CONNEXION = "/parrain/connexion";

/** Identifiant du parrainage reçu dans le lien « Ce n'était pas moi » (?parrainage=...). */
function parrainageCible(): string | null {
  const id = new URLSearchParams(window.location.search).get("parrainage");
  return id && /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}

/** Page de connexion qui ramène ici (avec le paramètre) après la connexion. */
function urlConnexion(): string {
  const ici = window.location.pathname + window.location.search;
  return `${PAGE_CONNEXION}?suite=${encodeURIComponent(ici)}`;
}

export type Statut = "en_attente" | "signe" | "revoque";

export type Parrainage = {
  id: string;
  statut: Statut;
  date_creation: string;
  date_signature: string | null;
  date_revocation: string | null;
  nom: string | null;
  prenom: string | null;
  promotion: string | null;
};

type Filtre = "tous" | Statut;
type Onglet = "filleuls" | "profil";

const LIBELLES: Record<Statut, string> = {
  en_attente: "En attente",
  signe: "Signé",
  revoque: "Révoqué",
};

const COULEURS: Record<Statut, string> = {
  en_attente: "bg-amber-100 text-amber-900",
  signe: "bg-emerald-100 text-emerald-900",
  revoque: "bg-red-100 text-red-900",
};

export function formaterDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

/** Minuscules sans accents, pour une recherche tolérante (« ismael » trouve « Ismaël »). */
function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function nomComplet(p: Parrainage): string {
  if (!p.nom && !p.prenom) return "Nom non disponible";
  return `${p.prenom ?? ""} ${p.nom ?? ""}`.trim();
}

export default function TableauDeBordParrain() {
  const router = useRouter();
  const [profil, setProfil] = useState<ProfilComplet | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("filleuls");
  const [parrainages, setParrainages] = useState<Parrainage[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [nomsIndisponibles, setNomsIndisponibles] = useState(false);
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [recherche, setRecherche] = useState("");
  const [aRevoquer, setARevoquer] = useState<Parrainage | null>(null);
  const [cible, setCible] = useState<string | null>(null);

  const charger = useCallback(async () => {
    const supabase = createClient();
    setErreur(null);

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        router.replace(urlConnexion());
        return;
      }

      const { data: p } = await supabase
        .from("profiles")
        .select("nom, prenom, email, genre, telephone, chambre, role, valide")
        .eq("id", auth.user.id)
        .single();

      if (!p || p.role !== "parrain" || !p.valide) {
        await supabase.auth.signOut();
        router.replace(PAGE_CONNEXION);
        return;
      }
      setProfil({
        nom: p.nom,
        prenom: p.prenom,
        email: p.email,
        genre: p.genre,
        telephone: p.telephone,
        chambre: p.chambre,
      });

      // 1) Vue sécurisée avec le nom des filleuls (migration 016).
      const vue = await supabase
        .from("filleuls_du_parrain")
        .select(
          "parrainage_id, statut, date_creation, date_signature, date_revocation, nom, prenom, promotion",
        )
        .order("date_creation", { ascending: false });

      if (!vue.error && vue.data) {
        setNomsIndisponibles(false);
        setParrainages(
          vue.data.map((l) => ({
            id: l.parrainage_id,
            statut: l.statut,
            date_creation: l.date_creation,
            date_signature: l.date_signature,
            date_revocation: l.date_revocation,
            nom: l.nom,
            prenom: l.prenom,
            promotion: l.promotion,
          })),
        );
        return;
      }

      // 2) Sinon : lecture directe des parrainages (RLS "parrainages_select_own"),
      //    sans le nom des filleuls.
      const direct = await supabase
        .from("parrainages")
        .select("id, statut, date_creation, date_signature, date_revocation")
        .eq("parrain_id", auth.user.id)
        .order("date_creation", { ascending: false });

      if (direct.error) {
        setErreur(
          "Impossible de charger vos parrainages. Réessayez dans un instant.",
        );
        return;
      }
      setNomsIndisponibles(true);
      setParrainages(
        (direct.data ?? []).map((l) => ({
          ...l,
          nom: null,
          prenom: null,
          promotion: null,
        })),
      );
    } catch {
      setErreur(
        "Impossible de joindre le serveur. Vérifiez votre connexion internet.",
      );
    } finally {
      setChargement(false);
    }
  }, [router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement initial des données
    void charger();
  }, [charger]);

  // Titre de l'onglet du navigateur accordé au genre (le titre de page.tsx est fixe).
  useEffect(() => {
    if (!profil) return;
    document.title = `Tableau de bord ${motsGenre(profil.genre).role} | Parrainage STIC`;
  }, [profil]);

  // Lien « Ce n'était pas moi » : afficher et mettre en évidence le filleul concerné.
  useEffect(() => {
    if (chargement) return;
    const id = parrainageCible();
    if (!id) return;
    /* eslint-disable react-hooks/set-state-in-effect -- lecture unique du lien reçu par e-mail */
    setCible(id);
    setOnglet("filleuls");
    setFiltre("tous");
    /* eslint-enable react-hooks/set-state-in-effect */
    window.history.replaceState(null, "", window.location.pathname);
    requestAnimationFrame(() =>
      document
        .getElementById(`parrainage-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" })
    );
  }, [chargement]);

  async function seDeconnecter() {
    await createClient().auth.signOut();
    // Rechargement complet : efface toutes les données gardées en mémoire par le site
    // (formulaire de connexion, liste des filleuls…).
    window.location.replace(PAGE_CONNEXION);
  }

  const compte = (s: Statut) =>
    parrainages.filter((p) => p.statut === s).length;
  const termes = normaliser(recherche).split(/\s+/).filter(Boolean);
  const visibles = parrainages.filter((p) => {
    if (filtre !== "tous" && p.statut !== filtre) return false;
    if (termes.length === 0) return true;
    // Chaque mot tapé doit se trouver dans le prénom ou le nom (ordre libre).
    const nom = normaliser(`${p.prenom ?? ""} ${p.nom ?? ""}`);
    return termes.every((t) => nom.includes(t));
  });

  const filtres: { cle: Filtre; libelle: string; nombre: number }[] = [
    { cle: "tous", libelle: "Tous", nombre: parrainages.length },
    { cle: "en_attente", libelle: "En attente", nombre: compte("en_attente") },
    { cle: "signe", libelle: "Signés", nombre: compte("signe") },
    { cle: "revoque", libelle: "Révoqués", nombre: compte("revoque") },
  ];

  const parrainageSignale = cible
    ? (parrainages.find((p) => p.id === cible) ?? null)
    : null;

  if (chargement) {
    return (
      <main className="flex flex-1 items-center justify-center bg-fond px-4 py-16">
        <p role="status" className="text-sm text-texte-doux dark:text-white/70">
          Chargement de votre tableau de bord…
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-fond px-4 pb-12 pt-4 sm:px-6 sm:pt-6">
      <div className="mx-auto w-full max-w-4xl">
        <header className="flex items-center justify-between gap-3">
          <Logo largeur={110} priority />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={seDeconnecter}
              className="h-10 rounded-full border border-bordure bg-white px-4 text-sm font-medium text-titre shadow-sm transition-colors hover:border-accent dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              Déconnexion
            </button>
            <BoutonTheme integre />
          </div>
        </header>

        <div className="mt-8">
          <h1 className="text-2xl font-bold text-titre sm:text-3xl dark:text-white">
            Bonjour {profil?.prenom}
          </h1>
          <p className="mt-1 text-sm text-texte-doux dark:text-white/70">
            Espace {motsGenre(profil?.genre).role} :
            suivi de vos filleuls.
          </p>
        </div>

        {/* Onglets */}
        <nav
          className="mt-6 flex gap-1 rounded-xl bg-champ p-1 dark:bg-white/10"
          aria-label="Sections"
        >
          {(
            [
              ["filleuls", "Mes filleuls"],
              ["profil", "Mon profil"],
            ] as [Onglet, string][]
          ).map(([cle, libelle]) => (
            <button
              key={cle}
              type="button"
              onClick={() => setOnglet(cle)}
              aria-current={onglet === cle ? "page" : undefined}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                onglet === cle
                  ? "bg-white text-titre shadow-sm"
                  : "text-texte-doux hover:text-titre dark:text-white/70 dark:hover:text-white"
              }`}
            >
              {libelle}
            </button>
          ))}
        </nav>

        {erreur && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-erreur/30 bg-erreur-fond px-4 py-3 text-sm text-erreur"
          >
            <span>{erreur}</span>
            <button
              type="button"
              onClick={() => void charger()}
              className="font-semibold underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {onglet === "profil" && profil && (
          <div className="mt-6">
            <OngletProfil profil={profil} onEnregistre={() => void charger()} />
          </div>
        )}

        {onglet === "filleuls" && (
          <>
            {/* Bandeau « Ce n'était pas moi » */}
        {cible && (
          <div
            role="status"
            className="mt-6 rounded-xl border-2 border-accent bg-carte p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-titre">Ce n&apos;était pas vous ?</p>
              <button
                type="button"
                onClick={() => setCible(null)}
                aria-label="Fermer ce message"
                className="-mr-1 -mt-1 rounded-md px-2 py-0.5 text-lg leading-none text-texte-doux hover:bg-champ hover:text-titre"
              >
                ×
              </button>
            </div>
            {!parrainageSignale ? (
              <p className="mt-1 text-sm text-texte">
                Ce parrainage est introuvable dans votre compte. Contactez l&apos;administrateur.
              </p>
            ) : parrainageSignale.statut === "signe" ? (
              <>
                <p className="mt-1 text-sm text-texte">
                  Si vous ne reconnaissez pas la signature de{" "}
                  <strong>{nomComplet(parrainageSignale)}</strong>, révoquez-la tout de suite.
                </p>
                <button
                  type="button"
                  onClick={() => setARevoquer(parrainageSignale)}
                  className="mt-3 rounded-lg bg-erreur px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Révoquer cette signature
                </button>
              </>
            ) : parrainageSignale.statut === "revoque" ? (
              <p className="mt-1 text-sm text-texte">
                La signature de <strong>{nomComplet(parrainageSignale)}</strong> est déjà
                révoquée.
              </p>
            ) : (
              <p className="mt-1 text-sm text-texte">
                Le parrainage de <strong>{nomComplet(parrainageSignale)}</strong> n&apos;est pas
                signé : il n&apos;y a rien à révoquer.
              </p>
            )}
          </div>
        )}

        {/* Statistiques */}
            <section
              aria-label="Statistiques"
              className="mt-6 grid grid-cols-3 gap-3 sm:gap-4"
            >
              {(["en_attente", "signe", "revoque"] as Statut[]).map((s) => (
                <div
                  key={s}
                  className="rounded-xl border border-bordure bg-carte p-3 shadow-sm sm:p-5"
                >
                  <p className="text-2xl font-bold text-titre sm:text-4xl">
                    {compte(s)}
                  </p>
                  <p className="mt-1 text-xs font-medium text-texte-doux sm:text-sm">
                    {s === "en_attente"
                      ? "En attente"
                      : s === "signe"
                        ? "Signés"
                        : "Révoqués"}
                  </p>
                </div>
              ))}
            </section>

            {/* Liste des filleuls */}
            <section className="mt-6 rounded-2xl border border-bordure bg-carte p-4 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-titre">Mes filleuls</h2>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filtrer par statut"
                >
                  {filtres.map((f) => (
                    <button
                      key={f.cle}
                      type="button"
                      onClick={() => setFiltre(f.cle)}
                      aria-pressed={filtre === f.cle}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                        filtre === f.cle
                          ? "bg-accent text-sur-accent"
                          : "bg-champ text-texte-doux hover:text-titre"
                      }`}
                    >
                      {f.libelle} ({f.nombre})
                    </button>
                  ))}
                </div>
              </div>

              {parrainages.length > 0 && (
                <div className="relative mt-4">
                  <label htmlFor="recherche-filleul" className="sr-only">
                    Rechercher un filleul par son nom
                  </label>
                  <svg
                    aria-hidden="true"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texte-doux"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    id="recherche-filleul"
                    type="text"
                    inputMode="search"
                    enterKeyHint="search"
                    placeholder="Rechercher un filleul par son nom…"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    autoComplete="off"
                    className="block w-full rounded-lg border border-bordure bg-champ py-2.5 pl-10 pr-10 text-base text-texte outline-none transition placeholder:text-texte-doux/70 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/40"
                  />
                  {recherche && (
                    <button
                      type="button"
                      onClick={() => setRecherche("")}
                      aria-label="Effacer la recherche"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-0.5 text-lg leading-none text-texte-doux hover:text-titre"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}

              {nomsIndisponibles && parrainages.length > 0 && (
                <p className="mt-4 rounded-lg bg-champ px-3 py-2 text-xs text-texte-doux">
                  Le nom des filleuls n&apos;est pas encore disponible (vue «
                  filleuls_du_parrain » à activer côté base de données).
                </p>
              )}

              {visibles.length === 0 ? (
                <p className="py-10 text-center text-sm text-texte-doux">
                  {parrainages.length === 0
                    ? "Vous n'avez pas encore de filleul. Les demandes de parrainage apparaîtront ici."
                    : termes.length > 0
                      ? `Aucun filleul ne correspond à « ${recherche.trim()} »${
                          filtre !== "tous" ? " avec ce statut" : ""
                        }.`
                      : "Aucun parrainage avec ce statut."}
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-bordure">
                  {visibles.map((p) => (
                    <li
                      key={p.id}
                      id={`parrainage-${p.id}`}
                      className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
                        p.id === cible
                          ? "-mx-2 rounded-xl bg-accent/15 px-2 ring-2 ring-accent sm:-mx-3 sm:px-3"
                          : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-texte">
                            {nomComplet(p)}
                          </p>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COULEURS[p.statut]}`}
                          >
                            {LIBELLES[p.statut]}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-texte-doux sm:text-sm">
                          {p.promotion ? `${p.promotion} · ` : ""}
                          {p.statut === "signe" &&
                            `Signé le ${formaterDate(p.date_signature)}`}
                          {p.statut === "revoque" &&
                            `Révoqué le ${formaterDate(p.date_revocation)}`}
                          {p.statut === "en_attente" &&
                            `Demande du ${formaterDate(p.date_creation)}`}
                        </p>
                      </div>

                      {p.statut === "signe" && (
                        <button
                          type="button"
                          onClick={() => setARevoquer(p)}
                          className="self-start rounded-lg border border-erreur/40 px-3.5 py-2 text-sm font-semibold text-erreur transition-colors hover:bg-erreur-fond sm:self-auto"
                        >
                          Révoquer
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>

      {aRevoquer && (
        <FenetreRevocation
          parrainage={aRevoquer}
          genre={profil?.genre}
          onFermer={() => setARevoquer(null)}
          onRevoque={() => {
            if (aRevoquer.id === cible) setCible(null);
            void charger();
          }}
        />
      )}
    </main>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const liens = [
  { href: "/admin/dashboard", libelle: "Tableau de bord" },
  { href: "/admin/inscriptions", libelle: "Inscriptions" },
  { href: "/admin/parrains", libelle: "Parrains" },
  { href: "/admin/journal", libelle: "Journal" },
  { href: "/admin/securite", libelle: "Sécurité" },
];

export default function NavigationAdmin() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation du back-office"
<<<<<<< HEAD
      className="mx-auto flex w-full max-w-5xl items-center gap-2 overflow-x-auto px-6 py-3"
    >
      <span className="mr-4 shrink-0 font-semibold">Back-office</span>
=======
      className="flex w-full items-center gap-2 overflow-x-auto py-1"
    >
>>>>>>> feature/frontend-admin
      {liens.map((lien) => {
        const actif =
          pathname === lien.href || pathname.startsWith(lien.href + "/");
        return (
          <Link
            key={lien.href}
            href={lien.href}
            aria-current={actif ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-sm transition-colors ${
              actif
<<<<<<< HEAD
                ? "border-foreground bg-foreground text-background"
                : "border-black/10 hover:bg-black/5"
=======
                ? "border-[var(--admin-accent)] bg-[var(--admin-accent)] font-medium text-[var(--admin-fond)]"
                : "border-white/20 text-white/90 hover:bg-white/10"
>>>>>>> feature/frontend-admin
            }`}
          >
            {lien.libelle}
          </Link>
        );
      })}
    </nav>
  );
}
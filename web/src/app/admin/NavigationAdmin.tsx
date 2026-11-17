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
      className="mx-auto flex w-full max-w-5xl items-center gap-2 overflow-x-auto px-6 py-3"
    >
      <span className="mr-4 shrink-0 font-semibold">Back-office</span>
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
                ? "border-foreground bg-foreground text-background"
                : "border-black/10 hover:bg-black/5"
            }`}
          >
            {lien.libelle}
          </Link>
        );
      })}
    </nav>
  );
}
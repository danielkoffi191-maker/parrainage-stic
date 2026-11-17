<<<<<<< HEAD
import type { ReactNode } from "react";
import NavigationAdmin from "./NavigationAdmin";

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <div>
      <header className="border-b border-black/10">
        <NavigationAdmin />
      </header>
      {children}
=======
import "./admin.css";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import GardeAdmin from "./GardeAdmin";

export const metadata: Metadata = {
  title: "Back-office du parrainage",
};

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <div className="admin-ui">
      <Suspense
        fallback={
          <p role="status" className="p-6 text-sm text-white/70">
            Chargement…
          </p>
        }
      >
        <GardeAdmin>{children}</GardeAdmin>
      </Suspense>
>>>>>>> feature/frontend-admin
    </div>
  );
}
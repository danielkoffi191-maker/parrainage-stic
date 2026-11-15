import { Suspense, type ReactNode } from "react";
import GardeAdmin from "./GardeAdmin";

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-6 text-sm text-zinc-500">
          Chargement…
        </p>
      }
    >
      <GardeAdmin>{children}</GardeAdmin>
    </Suspense>
  );
}
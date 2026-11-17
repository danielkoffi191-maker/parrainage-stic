import type { ReactNode } from "react";
import NavigationAdmin from "./NavigationAdmin";

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <div>
      <header className="border-b border-black/10">
        <NavigationAdmin />
      </header>
      {children}
    </div>
  );
}
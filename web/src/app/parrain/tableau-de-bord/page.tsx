import type { Metadata } from "next";
import TableauDeBordParrain from "./TableauDeBordParrain";

export const metadata: Metadata = {
  title: "Tableau de bord parrain | Parrainage STIC",
};

export default function PageTableauDeBordParrain() {
  return <TableauDeBordParrain />;
}

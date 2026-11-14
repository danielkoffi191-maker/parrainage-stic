// Neutralise les cellules qui commencent par = + - @, que Excel
// pourrait interpréter comme une formule.
const DEBUT_DANGEREUX = /^[=+\-@\t\r]/;

function echapper(valeur: string): string {
  let texte = valeur;
  if (DEBUT_DANGEREUX.test(texte)) {
    texte = "'" + texte;
  }
  if (/[";\n\r]/.test(texte)) {
    texte = '"' + texte.replace(/"/g, '""') + '"';
  }
  return texte;
}

// Séparateur « ; » : c'est celui qu'attend Excel en version française.
export function genererCsv(lignes: string[][]): string {
  return lignes.map((ligne) => ligne.map(echapper).join(";")).join("\r\n");
}

export function telechargerCsv(nomFichier: string, contenu: string) {
  // Le caractère \uFEFF en tête permet à Excel d'afficher correctement les accents.
  const blob = new Blob(["\uFEFF" + contenu], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nomFichier;
  document.body.appendChild(lien);
  lien.click();
  document.body.removeChild(lien);
  URL.revokeObjectURL(url);
}
/**
 * « Bonjour » de 0 h à 12 h 59, « Bonsoir » de 13 h à 23 h 59, à l'heure de
 * Côte d'Ivoire (= UTC toute l'année). Même résultat sur le serveur et dans le
 * navigateur, quel que soit le réglage de l'appareil.
 */
export function salutation(date: Date = new Date()): "Bonjour" | "Bonsoir" {
  return date.getUTCHours() >= 13 ? "Bonsoir" : "Bonjour";
}

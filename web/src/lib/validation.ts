export function signatureValide(mdp: string): boolean {
  return mdp.length >= 8 && /[A-Za-z]/.test(mdp) && /[0-9]/.test(mdp);
}
/* Retire d'un texte les chemins locaux avant toute publication. Les noms à effacer peuvent être fournis à la construction par PROTEODIE_SCRUB_NAMES (liste séparée par des virgules), sans être écrits dans le code. */
export function scrubPersonal(text, names = String(globalThis.process?.env?.PROTEODIE_SCRUB_NAMES || '').split(',').map((s) => s.trim()).filter(Boolean)) {
  let out = String(text).replace(/\/(?:Users|home)\/[^\s"')]*/g, '[chemin local]');
  for (const name of names) out = out.replace(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'le porteur du projet');
  return out;
}

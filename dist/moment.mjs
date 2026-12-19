/* Selon l'heure : thème du paysage (jour/nuit) et suggestion d'écoute liée au moment de la journée.
   Les suggestions sont thématiques ; aucune n'a d'effet démontré. */

export function themeForHour(hour) {
  return hour >= 20 || hour < 6 ? 'night' : 'day';
}

/** Prochain changement naturel jour/nuit (6 h ou 20 h) après `date` : un choix manuel expire à ce moment-là. */
export function nextThemeChange(date = new Date()) {
  const next = new Date(date);
  next.setMinutes(0, 0, 0);
  do next.setHours(next.getHours() + 1); while (next.getHours() !== 6 && next.getHours() !== 20);
  return next;
}

export const MOMENTS = Object.freeze([
  { from: 5, to: 10, label: 'Matin', hours: '5 h – 10 h', moment: 'ce matin', accession: 'P99999', why: 'Le matin, la respiration cellulaire relance la production d’énergie ; le cytochrome c y transporte les électrons.' },
  { from: 10, to: 14, label: 'Midi', hours: '10 h – 14 h', moment: 'à midi', accession: 'P10797', why: 'En pleine lumière, les plantes fixent le carbone grâce à la Rubisco.' },
  { from: 14, to: 18, label: 'Après-midi', hours: '14 h – 18 h', moment: 'cet après-midi', accession: 'P02452', why: 'Le collagène I, la protéine de structure la plus abondante du corps.' },
  { from: 18, to: 20, label: 'Fin de journée', hours: '18 h – 20 h', moment: 'en fin de journée', accession: 'P42759', why: 'ERD10, une déhydrine des plantes face au manque d’eau, quand la chaleur du jour retombe.' },
  { from: 20, to: 29, label: 'Soir et nuit', hours: '20 h – 5 h', moment: 'ce soir', accession: 'P49286', why: 'La mélatonine est sécrétée la nuit ; MT2 est l’un de ses récepteurs, lié aux rythmes circadiens.' },
]);

export function momentSuggestion(hour) {
  const h = ((Number(hour) % 24) + 24) % 24;
  const shifted = h < 5 ? h + 24 : h;
  return MOMENTS.find((m) => shifted >= m.from && shifted < m.to) || MOMENTS[MOMENTS.length - 1];
}

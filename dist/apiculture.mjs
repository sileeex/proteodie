const TABS = [
  ['explorer', 'Explorer'],
  ['sequences', 'Les séquences'],
  ['publications', 'Publications'],
];

const TOPIC_NUMBERS = {
  'vitellogenine-immunite': '01',
  'varroa-virus': '02',
  'nutrition-stress': '03',
  'communication-vibratoire': '04',
  'vibrations-varroa-ultrasons': '05',
};

const TOPIC_LABELS = {
  'vitellogenine-immunite': 'Immunité',
  'varroa-virus': 'Parasite & virus',
  'nutrition-stress': 'Nutrition',
  'communication-vibratoire': 'Communication',
  'vibrations-varroa-ultrasons': 'Vibrations',
};

// Only connect sequences when the dossier evidence explicitly concerns the protein.
// These links provide context for listening, never an intervention target.
const TOPIC_SEQUENCES = {
  'vitellogenine-immunite': ['Q868N5'],
  'nutrition-stress': ['Q868N5', 'O18330'],
};

const asArray = value => Array.isArray(value) ? value : [];
const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function renderApiculture({ data, seeds, tab, topic, query } = {}, { esc, external, button, pageHead }) {
  const sourceData = data ?? {};
  const dossiers = asArray(sourceData.dossiers);
  const publications = asArray(sourceData.sources);
  const proteins = asArray(sourceData.proteines_apis_mellifera);
  const records = asArray(seeds);
  const requestedTab = { dossiers: 'explorer', proteines: 'sequences', sources: 'publications' }[tab] ?? tab;
  const activeTab = TABS.some(([id]) => id === requestedTab) ? requestedTab : 'explorer';
  const selected = dossiers.find(item => item.id === topic) ?? dossiers[0];
  const sectionId = `bee-panel-${activeTab}`;

  const header = `${pageHead('', 'Apiculture', 'Protéines d’abeille et publications.')}
    <section class="bee-orientation" aria-label="État des connaissances">
      <div class="bee-orientation-main"><span class="bee-kicker">État des preuves · ${esc(sourceData.date_verification ?? '')}</span><h2>Écouter une séquence.<br><em>Lire les études.</em></h2><p>${esc(sourceData.conclusion_proteodies?.niveau_preuve_directe ?? '')}</p></div>
      <div class="bee-orientation-aside"><span class="bee-kicker">La distinction essentielle</span><p>${esc(sourceData.conclusion_proteodies?.distinctions?.[0] ?? '')}</p><span class="bee-meta">${esc(dossiers.length)} sujets documentés <span aria-hidden="true">·</span> ${esc(publications.length)} publications</span></div>
    </section>
    <nav class="bee-tabs" role="tablist" aria-label="Sections Apiculture">${TABS.map(([id, label]) => `<button type="button" role="tab" aria-selected="${id === activeTab}" class="bee-tab${id === activeTab ? ' bee-tab-active' : ''}" data-beetab="${id}">${esc(label)}</button>`).join('')}</nav>`;

  function studyCard(source, compact = false) {
    if (!source) return '';
    if (compact) return `<article class="bee-reference"><span class="bee-reference-id">${esc(source.id)}</span><div><h4>${external(source.url, source.titre)}</h4><p>${esc(source.auteurs)} · ${esc(source.annee)} · ${esc(source.type)}</p><p><strong>Modèle étudié</strong> ${esc(source.modele)}</p></div></article>`;
    return `<article class="bee-publication"><div class="bee-publication-aside"><span class="bee-publication-year">${esc(source.annee)}</span><span class="bee-reference-id">${esc(source.id)}</span></div><div class="bee-publication-body"><h3>${external(source.url, source.titre)}</h3><p class="bee-pub-authors">${esc(source.auteurs)} <span aria-hidden="true">·</span> ${esc(source.type)}</p><div class="bee-pub-facts"><p><strong>Modèle étudié</strong><span>${esc(source.modele)}</span></p><p><strong>Fait observé</strong><span>${esc(source.conclusion)}</span></p><p><strong>Ce que cela ne démontre pas</strong><span>${esc(source.ne_permet_pas_de_conclure)}</span></p></div><span class="bee-doi">DOI ${esc(source.doi)}</span></div></article>`;
  }

  function proteinCard(protein, compact = false) {
    const accession = String(protein.accession_uniprot ?? '');
    const record = records.find(item => item.accession === accession);
    const label = record?.name || protein.nom || accession;
    const action = record ? button('seed', 'Ouvrir dans le studio', 'wave', 'bee-seed-button', `data-id="${esc(accession)}"`) : '<span class="bee-unavailable">Séquence indisponible dans le studio</span>';
    if (compact) return `<article class="bee-related-protein"><div><span class="bee-accession">${esc(accession)} · ${esc(protein.gene)}</span><h4>${esc(label)}</h4><p>${esc(protein.usage_sonification)}</p></div>${action}</article>`;
    return `<article class="bee-sequence-card"><div class="bee-sequence-top"><span class="bee-accession">${esc(accession)}</span><span class="bee-sequence-status">${esc(protein.taxon)}</span></div><h3>${esc(label)}</h3><p class="bee-gene">${esc(protein.gene)} <span aria-hidden="true">·</span> ${esc(protein.statut)}</p><p class="bee-sequence-use">${esc(protein.usage_sonification)}</p><div class="bee-sequence-attention"><strong>À garder en tête</strong><p>${esc(protein.attention)}</p></div><div class="bee-sequence-actions">${action}${external(protein.url_uniprot, 'Fiche UniProt')}</div></article>`;
  }

  function explorer() {
    if (!selected) return '<p class="bee-empty">Aucun sujet disponible.</p>';
    const linked = asArray(TOPIC_SEQUENCES[selected.id]).map(accession => proteins.find(item => item.accession_uniprot === accession)).filter(Boolean);
    const studies = asArray(selected.sources).map(id => publications.find(item => item.id === id)).filter(Boolean);
    const noTarget = selected.id === 'varroa-virus' || selected.id === 'communication-vibratoire' || selected.id === 'vibrations-varroa-ultrasons';
    return `<div class="bee-explorer-intro"><div><span class="bee-kicker">Parcourir les études</span><h2>Cinq questions, des résultats précis.</h2></div><p>Choisissez un sujet pour voir le résultat observé, sa limite et les études associées.</p></div>
      <div class="bee-explorer-layout"><div class="bee-topic-list" aria-label="Sujets apicoles">${dossiers.map(dossier => `<button type="button" class="bee-topic${dossier.id === selected.id ? ' bee-topic-active' : ''}" data-beetopic="${esc(dossier.id)}" aria-pressed="${dossier.id === selected.id}"><span class="bee-topic-index">${esc(TOPIC_NUMBERS[dossier.id] ?? '')}</span><span><small>${esc(TOPIC_LABELS[dossier.id] ?? 'Recherche')}</small><strong>${esc(dossier.titre)}</strong></span><span class="bee-topic-arrow" aria-hidden="true">↗</span></button>`).join('')}</div>
      <section class="bee-topic-detail" aria-label="Dossier sélectionné"><div class="bee-detail-heading"><span class="bee-kicker">Dossier ${esc(TOPIC_NUMBERS[selected.id] ?? '')} / ${esc(dossiers.length)}</span><span class="bee-reference-id">${esc(studies.length)} études</span></div><h2>${esc(selected.titre)}</h2><div class="bee-claim"><span class="bee-claim-label">Fait observé</span><p>${esc(selected.constat)}</p></div><div class="bee-claim bee-claim-limit"><span class="bee-claim-label">Ce qui reste inconnu</span><p>${esc(selected.limite)}</p></div>
      <div class="bee-related"><div class="bee-related-heading"><h3>Séquences à explorer</h3><p>Une représentation sonore pour comprendre la protéine, sans effet biologique établi.</p></div>${linked.length ? linked.map(protein => proteinCard(protein, true)).join('') : `<p class="bee-no-target">${noTarget ? 'Aucune séquence cible sonore validée pour ce sujet.' : 'Aucune séquence reliée directement à ce dossier.'}</p>`}</div>
      <div class="bee-references"><h3>Études de ce dossier</h3>${studies.map(source => studyCard(source, true)).join('')}</div></section></div>
      <aside class="bee-footnote"><strong>Comment lire cette rubrique</strong><p>${esc(sourceData.conclusion_proteodies?.formulation_application ?? '')}</p></aside>`;
  }

  function sequences() {
    return `<div class="bee-section-intro"><div><span class="bee-kicker">${esc(proteins.length)} entrées vérifiées</span><h2>Les protéines de l’abeille, rendues audibles.</h2></div><p>Le studio convertit une séquence en notes. La biologie de la protéine vient des publications, pas du son produit.</p></div><div class="bee-sequence-grid">${proteins.map(protein => proteinCard(protein)).join('')}</div><div class="bee-footnote"><strong>Séquences et fragments</strong><p>Les notices indiquent ce qui est connu au niveau de la protéine et ce qui doit être vérifié pour choisir une séquence complète ou mature. Aucun rythme spécial ni usage en ruche n’est déduit de ces données.</p></div>`;
  }

  function sources() {
    const search = String(query ?? '').trim();
    const q = fold(search);
    const visible = q ? publications.filter(source => fold([source.id, source.auteurs, source.annee, source.titre, source.type, source.modele, source.doi, source.conclusion, source.ne_permet_pas_de_conclure].join(' ')).includes(q)) : publications;
    const method = sourceData.protocole_recherche ?? {};
    return `<div class="bee-section-intro"><div><span class="bee-kicker">Bibliographie commentée</span><h2>Les études, avec leur portée.</h2></div><p>${esc(sourceData.portee ?? '')}</p></div><div class="bee-source-toolbar"><label for="bee-source-query">Rechercher dans les publications</label><div class="bee-source-search"><span aria-hidden="true">⌕</span><input id="bee-source-query" type="search" value="${esc(search)}" placeholder="Titre, auteur, modèle, DOI…" autocomplete="off"></div><span class="bee-source-count" aria-live="polite">${esc(visible.length)} sur ${esc(publications.length)} publications</span></div><div class="bee-publication-list">${visible.length ? visible.map(source => studyCard(source)).join('') : '<p class="bee-empty">Aucune publication ne correspond à cette recherche.</p>'}</div><details class="bee-method"><summary>Méthode de recherche et limites</summary><div><p>${esc(method.selection ?? '')}</p><p>${esc(method.limites ?? '')}</p><strong>Requêtes utilisées</strong><ul>${asArray(method.requetes_represents).map(item => `<li>${esc(item)}</li>`).join('')}</ul></div></details>`;
  }

  const content = activeTab === 'sequences' ? sequences() : activeTab === 'publications' ? sources() : explorer();
  return `<div class="bee-root">${header}<div id="${sectionId}" class="bee-panel" role="tabpanel">${content}</div></div>`;
}

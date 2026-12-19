// The data is editorial; the sequence records are independently verified source data.
export function renderVegetal({ data, records, topic } = {}, { esc, external, button, pageHead }) {
  const plantData = data ?? {};
  const plantDossiers = Array.isArray(plantData.dossiers) ? plantData.dossiers : [];
  const plantSources = Array.isArray(plantData.sources) ? plantData.sources : [];
  const plantSequences = Array.isArray(plantData.sequences) ? plantData.sequences : [];
  const plantRecords = Array.isArray(records) ? records : [];
  const plantSelected = plantDossiers.find(item => item.id === topic) ?? plantDossiers[0];
  const plantFindSource = id => plantSources.find(item => item.id === id);

  function plantReference(source, full = false) {
    if (!source) return '';
    if (!full) return `<article class="plant-reference"><span class="plant-source-id">${esc(source.id)}</span><div><h4>${external(source.url, source.titre)}</h4><p>${esc(source.auteurs)} · ${esc(source.annee)} · ${esc(source.type)}</p></div></article>`;
    return `<article class="plant-study"><div class="plant-study-marker"><span>${esc(source.id)}</span><strong>${esc(source.annee)}</strong></div><div><h3>${external(source.url, source.titre)}</h3><p class="plant-study-by">${esc(source.auteurs)} · ${esc(source.type)} · DOI ${esc(source.doi)}</p><dl><div><dt>Modèle étudié</dt><dd>${esc(source.modele)}</dd></div><div><dt>Mesure observée</dt><dd>${esc(source.conclusion)}</dd></div><div><dt>Limite</dt><dd>${esc(source.ne_permet_pas_de_conclure)}</dd></div></dl></div></article>`;
  }

  function plantSequenceCard(sequence) {
    const plantAccession = String(sequence.accession ?? '');
    const plantRecord = plantRecords.find(item => item.accession === plantAccession);
    const plantAction = plantRecord
      ? button('plant-load', 'Ouvrir dans le studio', 'wave', 'plant-load', `data-plantload="${esc(plantAccession)}"`)
      : '<span class="plant-unavailable">Séquence non chargée dans le studio</span>';
    return `<article class="plant-sequence"><div class="plant-sequence-top"><span class="plant-source-id">${esc(plantAccession)}</span><span>${esc(sequence.espece)}</span></div><h3>${esc(sequence.nom)}</h3><p class="plant-gene">${esc(sequence.gene)} · ${esc(sequence.longueur)} acides aminés</p><p>${esc(sequence.usage)}</p><div class="plant-sequence-limit"><strong>Portée de l’écoute</strong><p>${esc(sequence.attention)}</p></div><div class="plant-sequence-actions">${plantAction}${external(sequence.url, 'Fiche UniProt')}</div></article>`;
  }

  function plantDossier() {
    if (!plantSelected) return '<p class="plant-empty">Aucun dossier disponible.</p>';
    const plantStudies = (Array.isArray(plantSelected.sources) ? plantSelected.sources : []).map(plantFindSource).filter(Boolean);
    const plantRelated = (Array.isArray(plantSelected.accessions) ? plantSelected.accessions : []).map(accession => plantSequences.find(item => item.accession === accession)).filter(Boolean);
    return `<div class="plant-explorer"><nav class="plant-topic-list" aria-label="Dossiers végétaux">${plantDossiers.map(item => `<button type="button" class="plant-topic${item.id === plantSelected.id ? ' plant-topic-active' : ''}" data-planttopic="${esc(item.id)}" aria-pressed="${item.id === plantSelected.id}"><span class="plant-topic-no">${esc(item.numero)}</span><span><small>${esc(item.etiquette)}</small><strong>${esc(item.titre)}</strong></span><span aria-hidden="true">↗</span></button>`).join('')}</nav><section class="plant-detail" aria-label="Dossier sélectionné"><div class="plant-detail-kicker"><span>Dossier ${esc(plantSelected.numero)} / ${esc(plantDossiers.length)}</span><span>${esc(plantStudies.length)} études</span></div><h2>${esc(plantSelected.titre)}</h2><p class="plant-model"><strong>Modèle étudié</strong> ${esc(plantSelected.modele)}</p><div class="plant-finding"><span>Ce qui a été mesuré</span><p>${esc(plantSelected.observation)}</p></div><div class="plant-boundary"><span>Ce que cela ne démontre pas</span><p>${esc(plantSelected.limite)}</p></div>${plantSelected.id === 'defenses' ? `<p class="plant-agro">${esc(plantData.protection_agricole ?? '')}</p>` : ''}<div class="plant-detail-lower"><div><h3>Séquence à explorer</h3>${plantRelated.length ? plantRelated.map(item => `<div class="plant-related"><strong>${esc(item.nom)}</strong><span>${esc(item.espece)} · ${esc(item.accession)}</span>${button('plant-load','Ouvrir dans le studio','wave','plant-load',`data-plantload="${esc(item.accession)}"`)}</div>`).join('') : '<p>Aucune séquence cible ne se déduit de ces essais.</p>'}</div><div><h3>Études associées</h3>${plantStudies.map(item => plantReference(item)).join('')}</div></div></section></div>`;
  }

  return `<div class="plant-root">
    ${pageHead('', 'Végétal', 'Protéines de plantes et études.')}
    <section class="plant-hero" aria-label="Cadre scientifique"><div class="plant-hero-main"><span class="plant-eyebrow">État des connaissances · ${esc(plantData.date_verification ?? '')}</span><h2>La plante répond.<br><em>La partition reste une question.</em></h2><p>Explorer les séquences, comprendre les expériences. Les effets des mélodies proposées sur les plantes restent à démontrer.</p><div class="plant-quicklinks"><a class="btn primary plant-load" href="#plant-explore-title">Choisir un dossier</a><a class="btn" href="#plant-sequences-title">Écouter une séquence</a></div><details class="plant-scope"><summary>Cadre scientifique et limites</summary><p>${esc(plantData.position ?? '')}</p></details></div><div class="plant-hero-side"><span class="plant-eyebrow">Deux gestes différents</span><div><strong>Sonifier</strong><p>Convertir les acides aminés d’une protéine en notes pour l’explorer.</p></div><div><strong>Tester</strong><p>Diffuser un son à des plantes avec témoins, mesures et conditions définies.</p></div></div></section>
    <section class="plant-section" aria-labelledby="plant-explore-title"><div class="plant-section-head"><div><span class="plant-eyebrow">01 / Les dossiers</span><h2 id="plant-explore-title">Des résultats précis, des limites visibles.</h2></div><p>Choisissez un sujet. Chaque résultat reste attaché à l’espèce et au protocole qui l’ont produit.</p></div>${plantDossier()}</section>
    <section class="plant-section" aria-labelledby="plant-sequences-title"><div class="plant-section-head"><div><span class="plant-eyebrow">02 / Écouter une séquence</span><h2 id="plant-sequences-title">Deux protéines d’Arabidopsis.</h2></div><p>Entrées Swiss-Prot complètes, vérifiées lettre par lettre avec RefSeq. Les notes du studio sont une représentation des données.</p></div><div class="plant-sequence-grid">${plantSequences.map(plantSequenceCard).join('')}</div><p class="plant-note">Les séquences d’exemple ne sont pas les fragments ni les partitions diffusés dans l’étude de Prévost. Aucune efficacité biologique de leur écoute n’est établie.</p></section>
    <section class="plant-section" aria-labelledby="plant-sources-title"><div class="plant-section-head"><div><span class="plant-eyebrow">03 / Publications</span><h2 id="plant-sources-title">Lire les études à leur juste portée.</h2></div><p>${esc(plantData.portee ?? '')}</p></div><div class="plant-study-list">${plantSources.map(item => plantReference(item, true)).join('')}</div><details class="plant-method"><summary>Recherche et vérification des séquences</summary><p>${esc(plantData.methode ?? '')}</p></details></section>
  </div>`;
}

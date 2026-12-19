export const VEGETAL_RESEARCH = {
  "rubrique": "Végétal",
  "date_verification": "2026-10-04",
  "portee": "Sélection ciblée de six publications expérimentales primaires et de deux notices Swiss-Prot contrôlées contre RefSeq. Ce n'est pas une revue systématique ni une validation agronomique.",
  "position": "La sonification permet d'écouter une représentation d'une séquence protéique. Des expériences acoustiques sur des plantes rapportent des réponses dans des protocoles précis. L'une d'elles teste des fragments de déhydrines transformés en notes chez le pois; les autres utilisent des sons ou ultrasons physiques. Aucun résultat présenté ne démontre que les séquences d'exemple du studio améliorent une culture ou remplacent des produits phytosanitaires.",
  "dossiers": [
    {
      "id": "stress-hydrique",
      "numero": "01",
      "etiquette": "Stress hydrique",
      "titre": "Déhydrines et manque d'eau",
      "modele": "Pois (Pisum sativum) et Arabidopsis thaliana, en conditions contrôlées",
      "observation": "Chez le pois soumis à un stress hydrique, Prévost et al. ont comparé des notes tirées de fragments de déhydrines à un ordre aléatoire des mêmes notes. Le fragment DHN-cog de 25 acides aminés est associé à un poids frais supérieur; le fragment consensus de 19 acides aminés n'a pas augmenté le poids, mais certaines bandes de déhydrines ont augmenté. Une autre étude rapporte une meilleure survie d'Arabidopsis après bruit blanc, sans codage protéique.",
      "limite": "Deux fragments de pois et des conditions de laboratoire ne suffisent pas à prédire un effet au champ. ERD10 d'Arabidopsis dans le studio est une autre séquence, d'une autre espèce; son écoute n'a pas été testée dans ces expériences.",
      "sources": [
        "V01",
        "V02"
      ],
      "accessions": [
        "P42759"
      ]
    },
    {
      "id": "defenses",
      "numero": "02",
      "etiquette": "Défenses",
      "titre": "Des réponses à des vibrations définies",
      "modele": "Arabidopsis face à Botrytis ou Ralstonia; tomate et riz face à leurs pathogènes",
      "observation": "Des essais ont mesuré moins de symptômes ou des marqueurs de défense après exposition à des fréquences et niveaux sonores définis. Des ultrasons ont réduit deux maladies dans certains essais sur tomate et riz, mais deux autres maladies testées n'ont pas été supprimées.",
      "limite": "Ce sont des stimulations physiques, pas des partitions issues d'une protéine. Le résultat dépend du pathogène, de l'espèce et du protocole; aucune substitution générale à une protection phytosanitaire n'est établie.",
      "sources": [
        "V03",
        "V04",
        "V05"
      ],
      "accessions": []
    },
    {
      "id": "photosynthese",
      "numero": "03",
      "etiquette": "Photosynthèse",
      "titre": "Protéines observées, fonction distincte",
      "modele": "Feuilles d'Arabidopsis exposées à des sons purs de 250 ou 500 Hz",
      "observation": "Une analyse protéomique a relevé 38 spots de protéines dont l'abondance différait après exposition sonore; certains appartiennent aux voies de la photosynthèse. L'étude mesure des protéines, pas une amélioration de rendement ou de fixation du carbone par l'écoute de leur propre séquence.",
      "limite": "La petite sous-unité de Rubisco RBCS-2B proposée à l'écoute illustre une protéine de photosynthèse; elle n'est ni la partition diffusée ni une cible d'effet prouvée dans l'étude.",
      "sources": [
        "V06"
      ],
      "accessions": [
        "P10797"
      ]
    }
  ],
  "sources": [
    {
      "id": "V01",
      "auteurs": "Prévost et al.",
      "annee": 2020,
      "titre": "Diffusions of sound frequencies designed to target dehydrins induce hydric stress tolerance in Pisum sativum seedlings",
      "type": "expérience de protéodies, Heliyon",
      "modele": "Pois Primavil, 8 jours de culture sous stress hydrique; fragments DHN-cog 25 aa et consensus poly-K 19 aa; sons diffusés 5 min chaque nuit; témoin avec mêmes notes réordonnées",
      "doi": "10.1016/j.heliyon.2020.e04991",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7511810/",
      "conclusion": "Poids frais plus élevé avec DHN-cog (0,37 contre 0,33 g dans l'essai obscur; 1,13 contre 0,84 g à la lumière). Aucun gain de poids avec le fragment consensus (1,03 contre 1,04 g), mais une bande de déhydrine à 37 kDa plus abondante.",
      "ne_permet_pas_de_conclure": "Aucun essai de la séquence complète ERD10 d'Arabidopsis, aucune preuve de rendement au champ ni de remplacement d'un traitement. Les auteurs décrivent leurs résultats comme préliminaires; deux auteurs étaient affiliés à Genodics."
    },
    {
      "id": "V02",
      "auteurs": "López-Ribera et Vicient",
      "annee": 2017,
      "titre": "Drought tolerance induced by sound in Arabidopsis plants",
      "type": "expérience de bruit blanc, Plant Signaling & Behavior",
      "modele": "Arabidopsis adulte sous privation d'eau après traitement sonore non protéodique",
      "doi": "10.1080/15592324.2017.1368938",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5647969/",
      "conclusion": "Survie de 24,8 % chez les plantes traitées contre 13,3 % chez les témoins silencieux; 87 gènes surexprimés, dont des gènes liés au stress.",
      "ne_permet_pas_de_conclure": "Le bruit blanc ne code aucune déhydrine; l'effet de séquences musicales spécifiques ou au champ n'a pas été testé."
    },
    {
      "id": "V03",
      "auteurs": "Choi et al.",
      "annee": 2017,
      "titre": "Positive regulatory role of sound vibration treatment in Arabidopsis thaliana against Botrytis cinerea infection",
      "type": "expérience de stimulation sonore, Scientific Reports",
      "modele": "Arabidopsis pré-exposé à 1 000 Hz, 100 dB, 3 h/jour pendant 10 jours, puis inoculé avec Botrytis cinerea",
      "doi": "10.1038/s41598-017-02556-9",
      "url": "https://pubmed.ncbi.nlm.nih.gov/28559545/",
      "conclusion": "Moins de symptômes observés et hausse de réponses liées à l'acide salicylique dans ce protocole.",
      "ne_permet_pas_de_conclure": "Ne teste ni protéodie ni contrôle généralisable des maladies des cultures."
    },
    {
      "id": "V04",
      "auteurs": "Jung et al.",
      "annee": 2020,
      "titre": "Sound Vibration-Triggered Epigenetic Modulation Induces Plant Root Immunity Against Ralstonia solanacearum",
      "type": "expérience de stimulation sonore, Frontiers in Microbiology",
      "modele": "Arabidopsis exposé à 10 kHz et 90 dB avant inoculation avec Ralstonia solanacearum",
      "doi": "10.3389/fmicb.2020.01978",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7472266/",
      "conclusion": "Sévérité réduite et changements de transcription, chromatine et microARN liés aux défenses racinaires dans le protocole.",
      "ne_permet_pas_de_conclure": "Ne démontre pas un effet propre aux notes d'une protéine ni une efficacité de terrain contre le flétrissement bactérien."
    },
    {
      "id": "V05",
      "auteurs": "Kawakami et al.",
      "annee": 2019,
      "titre": "Induction of resistance to diseases in plant by aerial ultrasound irradiation",
      "type": "expérience d'ultrasons, Journal of Pesticide Science",
      "modele": "Tomate et riz exposés à 40,5 kHz, environ 100 dB pendant 2 semaines avant inoculation; chou et laitue aussi évalués",
      "doi": "10.1584/jpestics.D18-064",
      "url": "https://pubmed.ncbi.nlm.nih.gov/30820172/",
      "conclusion": "Incidence réduite de fusariose de tomate et pyriculariose du riz dans ces essais; la jaunisse du chou et l'oïdium de la laitue n'ont pas été supprimés.",
      "ne_permet_pas_de_conclure": "Ultrasons et protéodies sont des interventions différentes; ces essais n'établissent ni remplacement universel de pesticides ni sécurité/efficacité agricole durable."
    },
    {
      "id": "V06",
      "auteurs": "Kwon et al.",
      "annee": 2012,
      "titre": "Comparative proteomic analysis of plant responses to sound waves in Arabidopsis",
      "type": "analyse protéomique expérimentale, Journal of Plant Biotechnology",
      "modele": "Feuilles d'Arabidopsis exposées à 250 ou 500 Hz, analysées 8 et 24 h après traitement",
      "doi": "10.5010/JPB.2012.39.4.261",
      "url": "https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART001729890",
      "conclusion": "38 spots différentiels identifiés; catégories de protéines dont photosynthèse, stress et défense.",
      "ne_permet_pas_de_conclure": "Ni gain de photosynthèse ou de rendement, ni effet de la sonification de RBCS-2B ou d'une autre protéine."
    }
  ],
  "sequences": [
    {
      "accession": "P42759",
      "nom": "Déhydrine ERD10",
      "gene": "ERD10",
      "espece": "Arabidopsis thaliana",
      "longueur": 260,
      "usage": "Protéine impliquée dans les réponses au manque d'eau et au froid. Séquence intégrale à écouter comme donnée biologique.",
      "attention": "L'étude de Prévost utilise deux fragments de déhydrines de pois, pas cette séquence ERD10 d'Arabidopsis.",
      "url": "https://www.uniprot.org/uniprotkb/P42759/entry"
    },
    {
      "accession": "P10797",
      "nom": "Petite sous-unité 2B de Rubisco",
      "gene": "RBCS-2B",
      "espece": "Arabidopsis thaliana",
      "longueur": 181,
      "usage": "Sous-unité de l'enzyme Rubisco, associée à la fixation du carbone dans la photosynthèse. Séquence précurseur canonique à écouter comme donnée.",
      "attention": "La séquence comprend un peptide de transit chloroplastique. L'étude protéomique citée ne teste pas son écoute.",
      "url": "https://www.uniprot.org/uniprotkb/P10797/entry"
    }
  ],
  "methode": "Requêtes ciblées dans PubMed/PMC et chez les éditeurs : Prévost proteodie Pisum dehydrin; Arabidopsis sound drought; Botrytis sound vibration; Ralstonia sound vibration; plant ultrasound disease; Arabidopsis sound proteomics photosynthesis. Pour les exemples, téléchargement de deux notices UniProtKB/Swiss-Prot puis comparaison lettre par lettre avec les FASTA NCBI RefSeq associés. Aucun examen exhaustif des essais agronomiques, études non indexées ou données commerciales.",
  "protection_agricole": "Ces essais ciblés ouvrent des pistes de recherche, mais ne démontrent pas qu’une diffusion sonore remplace les produits phytosanitaires en conditions agricoles. Espèce, maladie, niveau sonore, durée, effets indésirables et efficacité au champ restent à évaluer. Ils ne justifient pas l’arrêt d’un traitement ou d’une surveillance sanitaire."
};
export const PLANT_PROTEINS = [
  {
    "accession": "P42759",
    "name": "Déhydrine ERD10",
    "gene": "ERD10",
    "organism": "Arabidopsis thaliana",
    "taxonId": 3702,
    "reviewed": true,
    "sequence": "MAEEYKNTVPEQETPKVATEESSAPEIKERGMFDFLKKKEEVKPQETTTLASEFEHKTQISEPESFVAKHEEEEHKPTLLEQLHQKHEEEEENKPSLLDKLHRSNSSSSSSSDEEGEDGEKKKKEKKKKIVEGDHVKTVEEENQGVMDRIKEKFPLGEKPGGDDVPVVTTMPAPHSVEDHKPEEEEKKGFMDKIKEKLPGHSKKPEDSQVVNTTPLVETATPIADIPEEKKGFMDKIKEKLPGYHAKTTGEEEKKEKVSD",
    "sequenceVersion": 1,
    "entryVersion": 158,
    "lastSequenceUpdate": "1995-11-01",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/P42759/entry",
    "retrievedAt": "2026-10-04T10:49:49.866441+00:00",
    "checksum": "8F671C85E16DB7939C5808FF6AE9CC79",
    "features": [
      {
        "type": "Chain",
        "description": "Dehydrin ERD10",
        "start": 2,
        "end": 260
      }
    ],
    "role": "Protéine impliquée dans les réponses au manque d'eau et au froid. Séquence intégrale à écouter comme donnée biologique.",
    "scope": "L'étude de Prévost utilise deux fragments de déhydrines de pois, pas cette séquence ERD10 d'Arabidopsis.",
    "flag": "",
    "referenceSequenceSHA256": "3fcf9d1dc986e99126f867b3a4ddb4f250a72ba24ae147e4f69bb5c59835fd3e",
    "referenceAccessions": {
      "refseq": [
        "NP_850947.1"
      ]
    },
    "verificationLabel": "Swiss-Prot / RefSeq concordants · 4 oct. 2026"
  },
  {
    "accession": "P10797",
    "name": "Petite sous-unité 2B de Rubisco",
    "gene": "RBCS-2B",
    "organism": "Arabidopsis thaliana",
    "taxonId": 3702,
    "reviewed": true,
    "sequence": "MASSMFSSTAVVTSPAQATMVAPFTGLKSSASFPVTRKANNDITSITSNGGRVSCMKVWPPIGKKKFETLSYLPDLSDVELAKEVDYLLRNKWIPCVEFELEHGFVYREHGNTPGYYDGRYWTMWKLPLFGCTDSAQVLKEVEECKKEYPGAFIRIIGFDNTRQVQCISFIAYKPPSFTEA",
    "sequenceVersion": 2,
    "entryVersion": 182,
    "lastSequenceUpdate": "2003-01-10",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/P10797/entry",
    "retrievedAt": "2026-10-04T10:49:49.999594+00:00",
    "checksum": "998EE80EE97E99FBD9A3E48FF20DC8CE",
    "features": [
      {
        "type": "Transit peptide",
        "description": "Chloroplast",
        "start": 1,
        "end": 54
      },
      {
        "type": "Chain",
        "description": "Ribulose bisphosphate carboxylase small subunit 2B, chloroplastic",
        "start": 55,
        "end": 181
      }
    ],
    "role": "Sous-unité de l'enzyme Rubisco, associée à la fixation du carbone dans la photosynthèse. Séquence précurseur canonique à écouter comme donnée.",
    "scope": "La séquence comprend un peptide de transit chloroplastique. L'étude protéomique citée ne teste pas son écoute.",
    "flag": "Precursor",
    "referenceSequenceSHA256": "8084a35e321bd4ef44278cb0fe57bc191c7ed3e6e66137920ae22cad76c61967",
    "referenceAccessions": {
      "refseq": [
        "NP_198658.1"
      ]
    },
    "verificationLabel": "Swiss-Prot / RefSeq concordants · 4 oct. 2026"
  }
];
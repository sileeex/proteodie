// Données vérifiées ; provenance et limites complètes dans recherche/catalogue-*.json.
export const ATLAS_TOPICS = [
  {
    "id": "collagene",
    "family": "humain",
    "title": "Collagène",
    "subtitle": "Deux chaînes, une structure à comprendre.",
    "aliases": [
      "peau",
      "tendon",
      "os",
      "COL1A1",
      "COL1A2",
      "P02452",
      "P08123"
    ],
    "lead": "Le collagène est une famille de protéines. Ce dossier part du collagène de type I, et permet d’explorer séparément les deux chaînes qui entrent dans sa composition.",
    "known": "Le collagène I associe deux chaînes alpha1 et une chaîne alpha2. Leurs précurseurs sont transformés et assemblés ; la chaîne d’acides aminés ne décrit donc pas, à elle seule, la fibre mature.",
    "unknown": "Aucune preuve dans les sources examinées ne permet de dire que l’écoute de ces séquences stimule le collagène ou modifie la peau, les tendons ou les os.",
    "proteinIds": [
      "P02452",
      "P08123"
    ],
    "refs": [
      "ncbi_col1a1",
      "ncbi_col1a2",
      "sternheimer_fr"
    ]
  },
  {
    "id": "dmt",
    "family": "humain",
    "title": "DMT & enzymes",
    "subtitle": "Une molécule, deux protéines associées.",
    "aliases": [
      "DMT",
      "tryptamine",
      "INMT",
      "DDC",
      "AADC",
      "O95050",
      "P20711"
    ],
    "lead": "La DMT n’est pas une protéine : elle n’a pas de séquence d’acides aminés à traduire. On peut explorer INMT et DDC, des enzymes associées à une voie biochimique étudiée.",
    "known": "INMT humaine peut produire des molécules N-méthylées dans certains essais biochimiques. DDC/AADC transforme plusieurs substrats. Les travaux disponibles distinguent données humaines, expériences chez le rat et essais in vitro.",
    "unknown": "Sonifier ces enzymes ne démontre ni production accrue de DMT, ni modification des rêves, de la conscience ou d’un symptôme. Les résultats in vitro ne donnent pas l’effet dans un organisme vivant.",
    "proteinIds": [
      "O95050",
      "P20711"
    ],
    "refs": [
      "ncbi_inmt",
      "ncbi_ddc",
      "dean2019",
      "glynos2023"
    ]
  },
  {
    "id": "endocannabinoides",
    "family": "humain",
    "title": "Cannabinoïdes",
    "subtitle": "CB1, CB2 et leurs ligands.",
    "aliases": [
      "endocannabinoïdes",
      "endocannabinoides",
      "cannabis",
      "cannabinoïdes",
      "cannabinoides",
      "anandamide",
      "AEA",
      "2-AG",
      "CNR1",
      "CNR2",
      "CB1",
      "CB2"
    ],
    "lead": "Le système endocannabinoïde associe des récepteurs protéiques et des molécules lipidiques. Le studio peut sonifier CB1 et CB2, pas attribuer une chaîne protéique à l’anandamide ou au 2-AG.",
    "known": "CNR1 et CNR2 codent les récepteurs CB1 et CB2. L’anandamide et le 2-AG sont des ligands lipidiques ; ils sont distincts des protéines auxquelles ils se lient.",
    "unknown": "La fonction du récepteur ne permet pas de prédire un effet de son écoute. Aucune stimulation du système endocannabinoïde ou amélioration d’un symptôme n’est établie pour ces sons.",
    "proteinIds": [
      "P21554",
      "P34972"
    ],
    "refs": [
      "ncbi_cnr",
      "ncbi_cnr_2",
      "devane1992",
      "mechoulam1995"
    ]
  },
  {
    "id": "cytochrome_c",
    "family": "humain",
    "title": "Cytochrome c",
    "subtitle": "Respiration cellulaire et contexte mitochondrial.",
    "aliases": [
      "cytochrome",
      "cytoc",
      "CYCS",
      "mitochondrie",
      "respiration",
      "énergie",
      "energie",
      "apoptose",
      "P99999"
    ],
    "lead": "Le cytochrome c est une protéine mitochondriale transportant des électrons. Son rôle dépend aussi de sa localisation : sa présence dans le cytosol participe à l’initiation de l’apoptose.",
    "known": "La référence humaine CYCS contient 105 résidus. La chaîne mature annotée va de 2 à 105, après retrait de la méthionine initiale. Son cofacteur hème et son état cellulaire ne sont pas représentés par les seules lettres.",
    "unknown": "Aucune preuve dans ce dossier n’établit qu’une écoute augmente l’énergie cellulaire, protège les mitochondries ou agit sur l’apoptose. Ces fonctions biologiques ne constituent pas des effets musicaux.",
    "proteinIds": [
      "P99999"
    ],
    "refs": [
      "ncbi_cycs",
      "liu1996",
      "sternheimer_fr"
    ]
  },
  {
    "id": "melatonine",
    "family": "humain",
    "title": "Mélatonine & MT2",
    "subtitle": "Retrouver la séquence du projet d’origine.",
    "aliases": [
      "mélatonine",
      "melatonine",
      "sommeil",
      "MT2",
      "MTNR1B",
      "P49286"
    ],
    "lead": "La séquence MT2 a servi de point de départ au projet. Il s’agit du récepteur de la mélatonine, une protéine humaine, et non de la molécule mélatonine elle-même.",
    "known": "MT2 est un récepteur à haute affinité de la mélatonine. Le fichier MP3 fourni a été comparé à la séquence de référence : les 362 événements concordent avec la table A française dans la tolérance de l’analyse.",
    "unknown": "Une concordance de notes ne prouve aucun effet de l’écoute sur le sommeil ou sur l’activité du récepteur. La durée et le timbre restent des choix de sonification.",
    "proteinIds": [
      "P49286"
    ],
    "refs": [
      "mt2",
      "sternheimer_fr"
    ]
  },
  {
    "id": "abeille_immunite",
    "family": "abeille",
    "title": "Immunité de l’abeille",
    "subtitle": "Vitellogénine et peptides antimicrobiens.",
    "aliases": [
      "abeille",
      "immunité",
      "immunite",
      "vitellogénine",
      "vitellogenine",
      "défensine",
      "defensine",
      "apidaecine"
    ],
    "lead": "Explorer des protéines liées à l’immunité d’Apis mellifera, avec une attention particulière au niveau de preuve et aux limites des séquences disponibles.",
    "known": "Des travaux portent sur le transfert de signaux immunitaires associé à la vitellogénine. Défensine 2 et apidaecines sont proposées comme séquences à étudier ; leurs annotations demandent des précautions spécifiques.",
    "unknown": "Les études biologiques ne montrent pas qu’écouter ces séquences renforce l’immunité des abeilles. Défensine 2 est documentée au niveau du transcrit ; l’entrée des apidaecines est un fragment/précurseur.",
    "proteinIds": [
      "Q868N5",
      "Q5MQL3",
      "Q06602"
    ],
    "refs": [
      "bee_S01",
      "bee_S02",
      "protein_Q5MQL3",
      "protein_Q06602"
    ]
  },
  {
    "id": "abeille_nutrition",
    "family": "abeille",
    "title": "Nutrition & gelée royale",
    "subtitle": "Du pollen aux protéines de la colonie.",
    "aliases": [
      "abeille",
      "nutrition",
      "pollen",
      "gelée royale",
      "gelee royale",
      "MRJP1",
      "vitellogénine",
      "vitellogenine"
    ],
    "lead": "Les publications étudient nutrition, métabolisme et stress des abeilles. Deux protéines permettent d’explorer ce contexte par leurs séquences : la vitellogénine et MRJP1.",
    "known": "La nutrition influence différents marqueurs physiologiques et immunitaires dans les modèles étudiés. MRJP1 est une protéine majeure de la gelée royale ; sa fiche UniProt décrit une entrée de 432 résidus.",
    "unknown": "Aucune amélioration de la nutrition, du miel, de la résistance au stress ou de la santé de la colonie n’est démontrée pour l’écoute de ces sonifications.",
    "proteinIds": [
      "Q868N5",
      "O18330"
    ],
    "refs": [
      "bee_S06",
      "bee_S07",
      "protein_O18330"
    ]
  },
  {
    "id": "vegetal_stress-hydrique",
    "family": "vegetal",
    "title": "Stress hydrique",
    "subtitle": "Déhydrines et manque d'eau",
    "aliases": [
      "plante",
      "vegetal",
      "végétal",
      "eau",
      "sécheresse",
      "dehydrine",
      "déhydrine",
      "ERD10",
      "P42759"
    ],
    "lead": "Pois (Pisum sativum) et Arabidopsis thaliana, en conditions contrôlées",
    "known": "Chez le pois soumis à un stress hydrique, Prévost et al. ont comparé des notes tirées de fragments de déhydrines à un ordre aléatoire des mêmes notes. Le fragment DHN-cog de 25 acides aminés est associé à un poids frais supérieur; le fragment consensus de 19 acides aminés n'a pas augmenté le poids, mais certaines bandes de déhydrines ont augmenté. Une autre étude rapporte une meilleure survie d'Arabidopsis après bruit blanc, sans codage protéique.",
    "unknown": "Deux fragments de pois et des conditions de laboratoire ne suffisent pas à prédire un effet au champ. ERD10 d'Arabidopsis dans le studio est une autre séquence, d'une autre espèce; son écoute n'a pas été testée dans ces expériences.",
    "proteinIds": [
      "P42759"
    ],
    "refs": [
      "plant_V01",
      "plant_V02"
    ],
    "rhythm": "Les protocoles acoustiques publiés ne déterminent pas le rythme de nos exemples. Le studio utilise des croches à 120 BPM, ajustables pour l’écoute ; les séquences végétales proposées ne reproduisent pas les partitions des études."
  },
  {
    "id": "vegetal_defenses",
    "family": "vegetal",
    "title": "Défenses",
    "subtitle": "Des réponses à des vibrations définies",
    "aliases": [
      "plante",
      "vegetal",
      "végétal",
      "défenses",
      "phytosanitaires",
      "maladies",
      "protection"
    ],
    "lead": "Arabidopsis face à Botrytis ou Ralstonia; tomate et riz face à leurs pathogènes",
    "known": "Des essais ont mesuré moins de symptômes ou des marqueurs de défense après exposition à des fréquences et niveaux sonores définis. Des ultrasons ont réduit deux maladies dans certains essais sur tomate et riz, mais deux autres maladies testées n'ont pas été supprimées.",
    "unknown": "Ce sont des stimulations physiques, pas des partitions issues d'une protéine. Le résultat dépend du pathogène, de l'espèce et du protocole; aucune substitution générale à une protection phytosanitaire n'est établie.",
    "proteinIds": [],
    "refs": [
      "plant_V03",
      "plant_V04",
      "plant_V05"
    ],
    "rhythm": "Les protocoles acoustiques publiés ne déterminent pas le rythme de nos exemples. Le studio utilise des croches à 120 BPM, ajustables pour l’écoute ; les séquences végétales proposées ne reproduisent pas les partitions des études."
  },
  {
    "id": "vegetal_photosynthese",
    "family": "vegetal",
    "title": "Photosynthèse",
    "subtitle": "Protéines observées, fonction distincte",
    "aliases": [
      "plante",
      "vegetal",
      "végétal",
      "Rubisco",
      "RBCS-2B",
      "P10797",
      "carbone"
    ],
    "lead": "Feuilles d'Arabidopsis exposées à des sons purs de 250 ou 500 Hz",
    "known": "Une analyse protéomique a relevé 38 spots de protéines dont l'abondance différait après exposition sonore; certains appartiennent aux voies de la photosynthèse. L'étude mesure des protéines, pas une amélioration de rendement ou de fixation du carbone par l'écoute de leur propre séquence.",
    "unknown": "La petite sous-unité de Rubisco RBCS-2B proposée à l'écoute illustre une protéine de photosynthèse; elle n'est ni la partition diffusée ni une cible d'effet prouvée dans l'étude.",
    "proteinIds": [
      "P10797"
    ],
    "refs": [
      "plant_V06"
    ],
    "rhythm": "Les protocoles acoustiques publiés ne déterminent pas le rythme de nos exemples. Le studio utilise des croches à 120 BPM, ajustables pour l’écoute ; les séquences végétales proposées ne reproduisent pas les partitions des études."
  }
];
export const ATLAS_PROTEINS = [
  {
    "accession": "P02452",
    "name": "collagène I, chaîne alpha-1",
    "originalName": "collagène I, chaîne alpha-1",
    "gene": "COL1A1",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MFSFVDLRLLLLLAATALLTHGQEEGQVEGQDEDIPPITCVQNGLRYHDRDVWKPEPCRICVCDNGKVLCDDVICDETKNCPGAEVPEGECCPVCPDGSESPTDQETTGVEGPKGDTGPRGPRGPAGPPGRDGIPGQPGLPGPPGPPGPPGPPGLGGNFAPQLSYGYDEKSTGGISVPGPMGPSGPRGLPGPPGAPGPQGFQGPPGEPGEPGASGPMGPRGPPGPPGKNGDDGEAGKPGRPGERGPPGPQGARGLPGTAGLPGMKGHRGFSGLDGAKGDAGPAGPKGEPGSPGENGAPGQMGPRGLPGERGRPGAPGPAGARGNDGATGAAGPPGPTGPAGPPGFPGAVGAKGEAGPQGPRGSEGPQGVRGEPGPPGPAGAAGPAGNPGADGQPGAKGANGAPGIAGAPGFPGARGPSGPQGPGGPPGPKGNSGEPGAPGSKGDTGAKGEPGPVGVQGPPGPAGEEGKRGARGEPGPTGLPGPPGERGGPGSRGFPGADGVAGPKGPAGERGSPGPAGPKGSPGEAGRPGEAGLPGAKGLTGSPGSPGPDGKTGPPGPAGQDGRPGPPGPPGARGQAGVMGFPGPKGAAGEPGKAGERGVPGPPGAVGPAGKDGEAGAQGPPGPAGPAGERGEQGPAGSPGFQGLPGPAGPPGEAGKPGEQGVPGDLGAPGPSGARGERGFPGERGVQGPPGPAGPRGANGAPGNDGAKGDAGAPGAPGSQGAPGLQGMPGERGAAGLPGPKGDRGDAGPKGADGSPGKDGVRGLTGPIGPPGPAGAPGDKGESGPSGPAGPTGARGAPGDRGEPGPPGPAGFAGPPGADGQPGAKGEPGDAGAKGDAGPPGPAGPAGPPGPIGNVGAPGAKGARGSAGPPGATGFPGAAGRVGPPGPSGNAGPPGPPGPAGKEGGKGPRGETGPAGRPGEVGPPGPPGPAGEKGSPGADGPAGAPGTPGPQGIAGQRGVVGLPGQRGERGFPGLPGPSGEPGKQGPSGASGERGPPGPMGPPGLAGPPGESGREGAPGAEGSPGRDGSPGAKGDRGETGPAGPPGAPGAPGAPGPVGPAGKSGDRGETGPAGPAGPVGPVGARGPAGPQGPRGDKGETGEQGDRGIKGHRGFSGLQGPPGPPGSPGEQGPSGASGPAGPRGPPGSAGAPGKDGLNGLPGPIGPPGPRGRTGDAGPVGPPGPPGPPGPPGPPSAGFDFSFLPQPPQEKAHDGGRYYRADDANVVRDRDLEVDTTLKSLSQQIENIRSPEGSRKNPARTCRDLKMCHSDWKSGEYWIDPNQGCNLDAIKVFCNMETGETCVYPTQPSVAQKNWYISKNPKDKRHVWFGESMTDGFQFEYGGQGSDPADVAIQLTFLRLMSTEASQNITYHCKNSVAYMDQQTGNLKKALLLQGSNEIEIRAEGNSRFTYSVTVDGCTSHTGAWGKTVIEYKTTKTSRLPIIDVAPLDVGAPDQEFGFDVGPVCFL",
    "sequenceVersion": 6,
    "entryVersion": null,
    "reviewed": true,
    "features": [],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_000079.2",
    "referenceAccessions": {
      "swissprot": "sp|P02452.6|CO1A1_HUMAN",
      "refseq": "NP_000079.2"
    },
    "referenceSequenceSHA256": "9e6f3ccbb2f55bd0b0955073c0153e5473ec4c033ed1df0e3ff762cb1b3a9d0c",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "Chaîne pro-alpha1 du collagène I. Deux chaînes alpha1 participent à son assemblage.",
    "scope": "préproprotéine : la chaîne mature est transformée",
    "flag": "Precursor"
  },
  {
    "accession": "P08123",
    "name": "collagène I, chaîne alpha-2",
    "originalName": "collagène I, chaîne alpha-2",
    "gene": "COL1A2",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MLSFVDTRTLLLLAVTLCLATCQSLQEETVRKGPAGDRGPRGERGPPGPPGRDGEDGPTGPPGPPGPPGPPGLGGNFAAQYDGKGVGLGPGPMGLMGPRGPPGAAGAPGPQGFQGPAGEPGEPGQTGPAGARGPAGPPGKAGEDGHPGKPGRPGERGVVGPQGARGFPGTPGLPGFKGIRGHNGLDGLKGQPGAPGVKGEPGAPGENGTPGQTGARGLPGERGRVGAPGPAGARGSDGSVGPVGPAGPIGSAGPPGFPGAPGPKGEIGAVGNAGPAGPAGPRGEVGLPGLSGPVGPPGNPGANGLTGAKGAAGLPGVAGAPGLPGPRGIPGPVGAAGATGARGLVGEPGPAGSKGESGNKGEPGSAGPQGPPGPSGEEGKRGPNGEAGSAGPPGPPGLRGSPGSRGLPGADGRAGVMGPPGSRGASGPAGVRGPNGDAGRPGEPGLMGPRGLPGSPGNIGPAGKEGPVGLPGIDGRPGPIGPAGARGEPGNIGFPGPKGPTGDPGKNGDKGHAGLAGARGAPGPDGNNGAQGPPGPQGVQGGKGEQGPPGPPGFQGLPGPSGPAGEVGKPGERGLHGEFGLPGPAGPRGERGPPGESGAAGPTGPIGSRGPSGPPGPDGNKGEPGVVGAVGTAGPSGPSGLPGERGAAGIPGGKGEKGEPGLRGEIGNPGRDGARGAPGAVGAPGPAGATGDRGEAGAAGPAGPAGPRGSPGERGEVGPAGPNGFAGPAGAAGQPGAKGERGAKGPKGENGVVGPTGPVGAAGPAGPNGPPGPAGSRGDGGPPGMTGFPGAAGRTGPPGPSGISGPPGPPGPAGKEGLRGPRGDQGPVGRTGEVGAVGPPGFAGEKGPSGEAGTAGPPGTPGPQGLLGAPGILGLPGSRGERGLPGVAGAVGEPGPLGIAGPPGARGPPGAVGSPGVNGAPGEAGRDGNPGNDGPPGRDGQPGHKGERGYPGNIGPVGAAGAPGPHGPVGPAGKHGNRGETGPSGPVGPAGAVGPRGPSGPQGIRGDKGEPGEKGPRGLPGLKGHNGLQGLPGIAGHHGDQGAPGSVGPAGPRGPAGPSGPAGKDGRTGHPGTVGPAGIRGPQGHQGPAGPPGPPGPPGPPGVSGGGYDFGYDGDFYRADQPRSAPSLRPKDYEVDATLKSLNNQIETLLTPEGSRKNPARTCRDLRLSHPEWSSGYYWIDPNQGCTMDAIKVYCDFSTGETCIRAQPENIPAKNWYRSSKDKKHVWLGETINAGSQFEYNVEGVTSKEMATQLAFMRLLANYASQNITYHCKNSIAYMDEETGNLKKAVILQGSNDVELVAEGNSRFTYTVLVDGCSKKTNEWGKTIIEYKTNKPSRLPFLDIAPLDIGGADQEFFVDIGPVCFK",
    "sequenceVersion": 7,
    "entryVersion": null,
    "reviewed": true,
    "features": [],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_000080.2",
    "referenceAccessions": {
      "swissprot": "sp|P08123.7|CO1A2_HUMAN",
      "refseq": "NP_000080.2"
    },
    "referenceSequenceSHA256": "8ff76c5f4c93911a603bb7c1a0111633918998a259c581889864d2325c7eaf5a",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "Chaîne pro-alpha2 du collagène I. Une chaîne alpha2 participe à son assemblage.",
    "scope": "précurseur : la chaîne mature est transformée",
    "flag": "Precursor"
  },
  {
    "accession": "O95050",
    "name": "indoléthylamine N-méthyltransférase",
    "originalName": "indoléthylamine N-méthyltransférase",
    "gene": "INMT",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MKGGFTGGDEYQKHFLPRDYLATYYSFDGSPSPEAEMLKFNLECLHKTFGPGGLQGDTLIDIGSGPTIYQVLAACDSFQDITLSDFTDRNREELEKWLKKEPGAYDWTPAVKFACELEGNSGRWEEKEEKLRAAVKRVLKCDVHLGNPLAPAVLPLADCVLTLLAMECACCSLDAYRAALCNLASLLKPGGHLVTTVTLRLPSYMVGKREFSCVALEKEEVEQAVLDAGFDIEQLLHSPQSYSVTNAANNGVCFIVARKKPGP",
    "sequenceVersion": 3,
    "entryVersion": null,
    "reviewed": true,
    "features": [],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_006765.4",
    "referenceAccessions": {
      "swissprot": "sp|O95050.3|INMT_HUMAN",
      "refseq": "NP_006765.4"
    },
    "referenceSequenceSHA256": "dfb41d9e0412cece73d287f35bf40b1917727f18eb828c9aec9044041097cf23",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "Enzyme étudiée dans la méthylation de la tryptamine. Une activité en éprouvette ne décrit pas toute la synthèse dans un organisme.",
    "scope": "isoforme humaine de référence ; ne pas substituer une isoforme de 262 aa",
    "flag": ""
  },
  {
    "accession": "P20711",
    "name": "décarboxylase des acides aminés aromatiques / AADC",
    "originalName": "décarboxylase des acides aminés aromatiques / AADC",
    "gene": "DDC",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MNASEFRRRGKEMVDYMANYMEGIEGRQVYPDVEPGYLRPLIPAAAPQEPDTFEDIINDVEKIIMPGVTHWHSPYFFAYFPTASSYPAMLADMLCGAIGCIGFSWAASPACTELETVMMDWLGKMLELPKAFLNEKAGEGGGVIQGSASEATLVALLAARTKVIHRLQAASPELTQAAIMEKLVAYSSDQAHSSVERAGLIGGVKLKAIPSDGNFAMRASALQEALERDKAAGLIPFFMVATLGTTTCCSFDNLLEVGPICNKEDIWLHVDAAYAGSAFICPEFRHLLNGVEFADSFNFNPHKWLLVNFDCSAMWVKKRTDLTGAFRLDPTYLKHSHQDSGLITDYRHWQIPLGRRFRSLKMWFVFRMYGVKGLQAYIRKHVQLSHEFESLVRQDPRFEICVEVILGLVCFRLKGSNKVNEALLQRINSAKKIHLVPCHLRDKFVLRFAICSRTVESAHVQRAWEHIKELAADVLRAERE",
    "sequenceVersion": 2,
    "entryVersion": null,
    "reviewed": true,
    "features": [],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_000781.2",
    "referenceAccessions": {
      "swissprot": "sp|P20711.2|DDC_HUMAN",
      "refseq": "NP_000781.2"
    },
    "referenceSequenceSHA256": "b58d47b64e57c2bcc0ce08c90525cc9827590c4c915163a5664c66f25057eb86",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "Décarboxylase des acides aminés aromatiques, aussi appelée AADC. Enzyme multi-substrats liée à la voie étudiée de la DMT.",
    "scope": "enzyme multi-substrats, non spécifique du DMT",
    "flag": ""
  },
  {
    "accession": "P21554",
    "name": "récepteur cannabinoïde CB1",
    "originalName": "récepteur cannabinoïde CB1",
    "gene": "CNR1",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MKSILDGLADTTFRTITTDLLYVGSNDIQYEDIKGDMASKLGYFPQKFPLTSFRGSPFQEKMTAGDNPQLVPADQVNITEFYNKSLSSFKENEENIQCGENFMDIECFMVLNPSQQLAIAVLSLTLGTFTVLENLLVLCVILHSRSLRCRPSYHFIGSLAVADLLGSVIFVYSFIDFHVFHRKDSRNVFLFKLGGVTASFTASVGSLFLTAIDRYISIHRPLAYKRIVTRPKAVVAFCLMWTIAIVIAVLPLLGWNCEKLQSVCSDIFPHIDETYLMFWIGVTSVLLLFIVYAYMYILWKAHSHAVRMIQRGTQKSIIIHTSEDGKVQVTRPDQARMDIRLAKTLVLILVVLIICWGPLLAIMVYDVFGKMNKLIKTVFAFCSMLCLLNSTVNPIIYALRSKDLRHAFRSMFPSCEGTAQPLDNSMGDSDCLHKHANNAASVHRAAESCIKSTVKIAKVTMSVSTDTSAEAL",
    "sequenceVersion": 1,
    "entryVersion": null,
    "reviewed": true,
    "features": [],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_001153698.1",
    "referenceAccessions": {
      "swissprot": "sp|P21554.1|CNR1_HUMAN",
      "refseq": "NP_001153698.1"
    },
    "referenceSequenceSHA256": "4cf523e4f20641bd9bbbe1036fb5a523dba1b2bf3127cd5b69b0a6d2e2cc6314",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "CB1 : récepteur protéique des cannabinoïdes. Sa séquence est distincte de ses ligands.",
    "scope": "isoforme a ; les autres isoformes ne sont pas interchangeables",
    "flag": ""
  },
  {
    "accession": "P34972",
    "name": "récepteur cannabinoïde CB2",
    "originalName": "récepteur cannabinoïde CB2",
    "gene": "CNR2",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MEECWVTEIANGSKDGLDSNPMKDYMILSGPQKTAVAVLCTLLGLLSALENVAVLYLILSSHQLRRKPSYLFIGSLAGADFLASVVFACSFVNFHVFHGVDSKAVFLLKIGSVTMTFTASVGSLLLTAIDRYLCLRYPPSYKALLTRGRALVTLGIMWVLSALVSYLPLMGWTCCPRPCSELFPLIPNDYLLSWLLFIAFLFSGIIYTYGHVLWKAHQHVASLSGHQDRQVPGMARMRLDVRLAKTLGLVLAVLLICWFPVLALMAHSLATTLSDQVKKAFAFCSMLCLINSMVNPVIYALRSGEIRSSAHHCLAHWKKCVRGLGSEAKEEAPRSSVTETEADGKITPWPDSRDLDLSDC",
    "sequenceVersion": 1,
    "entryVersion": null,
    "reviewed": true,
    "features": [],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_001832.1",
    "referenceAccessions": {
      "swissprot": "sp|P34972.1|CNR2_HUMAN",
      "refseq": "NP_001832.1"
    },
    "referenceSequenceSHA256": "c497f29417b886ff019812f69b1ed95fa872225c9180283496bec6d9ca65f664",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "CB2 : autre récepteur protéique des cannabinoïdes. Le récepteur et la molécule qui s’y lie sont deux objets différents.",
    "scope": "séquence humaine de référence",
    "flag": ""
  },
  {
    "accession": "P99999",
    "name": "cytochrome c somatique",
    "originalName": "cytochrome c somatique",
    "gene": "CYCS",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "sequence": "MGDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE",
    "sequenceVersion": 2,
    "entryVersion": null,
    "reviewed": true,
    "features": [
      {
        "type": "Chain",
        "description": "Cytochrome c mature · annotation Swiss-Prot via NCBI",
        "start": 2,
        "end": 105
      }
    ],
    "source": "NCBI Protein",
    "retrievedAt": "2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/protein/NP_061820.1",
    "referenceAccessions": {
      "swissprot": "sp|P99999.2|CYC_HUMAN",
      "refseq": "NP_061820.1"
    },
    "referenceSequenceSHA256": "5e0b0254ee34f62546efdffc29fcf59e44b184deee0bce126d0a7541dccd6c13",
    "verificationLabel": "Swiss-Prot / RefSeq concordants via NCBI · 4 oct. 2026",
    "role": "Transporteur d’électrons mitochondrial. Sa libération dans le cytosol intervient dans un autre processus, l’apoptose.",
    "scope": "Référence complète : 105 aa. Chaîne mature annotée : 2–105 (104 aa). Hème et état cellulaire non représentés. Aucun découpage automatique.",
    "flag": ""
  },
  {
    "accession": "P49286",
    "name": "Récepteur de la mélatonine MT2",
    "gene": "MTNR1B",
    "organism": "Homo sapiens",
    "taxonId": 9606,
    "reviewed": true,
    "sequence": "MSENGSFANCCEAGGWAVRPGWSGAGSARPSRTPRPPWVAPALSAVLIVTTAVDVVGNLLVILSVLRNRKLRNAGNLFLVSLALADLVVAFYPYPLILVAIFYDGWALGEEHCKASAFVMGLSVIGSVFNITAIAINRYCYICHSMAYHRIYRRWHTPLHICLIWLLTVVALLPNFFVGSLEYDPRIYSCTFIQTASTQYTAAVVVIHFLLPIAVVSFCYLRIWVLVLQARRKAKPESRLCLKPSDLRSFLTMFVVFVIFAICWAPLNCIGLAVAINPQEMAPQIPEGLFVTSYLLAYFNSCLNAIVYGLLNQNFRREYKRILLALWNPRHCIQDASKGSHAEGLQSPAPPIIGVQHQADAL",
    "sequenceVersion": 1,
    "entryVersion": 192,
    "lastSequenceUpdate": "1996-02-01",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/P49286/entry",
    "retrievedAt": "2026-10-03",
    "checksum": "7E921A73A3078880865D34F13AD632EA",
    "features": [
      {
        "type": "Chain",
        "description": "Melatonin receptor type 1B",
        "start": 1,
        "end": 362
      }
    ],
    "role": "Récepteur à haute affinité de la mélatonine. La protéine MT2 et la molécule mélatonine sont distinctes.",
    "scope": "Entrée complète du récepteur humain, 362 résidus. Aucun effet de l’écoute sur le sommeil n’est établi.",
    "verificationLabel": "Copie UniProt vérifiée le 3 oct. 2026",
    "flag": "",
    "proteinEvidence": "1: Evidence at protein level"
  },
  {
    "accession": "Q868N5",
    "name": "Vitellogénine",
    "gene": "Vg",
    "organism": "Apis mellifera",
    "taxonId": 7460,
    "reviewed": true,
    "sequence": "MLLLLTLLLFAGTVAADFQHNWQVGNEYTYLVRSRTLTSLGDLSDVHTGILIKALLTVQAKDSNVLAAKVWNGQYARVQQSMPDGWETEISDQMLELRDLPISGKPFQIRMKHGLIRDLIVDRDVPTWEVNILKSIVGQLQVDTQGENAVKVNSVQVPTDDEPYASFKAMEDSVGGKCEVLYDIAPLSDFVIHRSPELVPMPTLKGDGRHMEVIKIKNFDNCDQRINYHFGMTDNSRLEPGTNKNGKFFSRSSTSRIVISESLKHFTIQSSVTTSKMMVSPRLYDRQNGLVLSRMNLTLAKMEKTSKPLPMVDNPESTGNLVYIYNNPFSDVEERRVSKTAMNSNQIVSDNSLSSSEEKLKQDILNLRTDISSSSSSISSSEENDFWQPKPTLEDAPQNSLLPNFVGYKGKHIGKSGKVDVINAAKELIFQIANELEDASNIPVHATLEKFMILCNLMRTMNRKQISELESNMQISPNELKPNDKSQVIKQNTWTVFRDAITQTGTGPAFLTIKEWIERGTTKSMEAANIMSKLPKTVRTPTDSYIRSFFELLQNPKVSNEQFLNTAATLSFCEMIHNAQVNKRSIHNNYPVHTFGRLTSKHDNSLYDEYIPFLERELRKAHQEKDSPRIQTYIMALGMIGEPKILSVFEPYLEGKQQMTVFQRTLMVGSLGKLTETNPKLARSVLYKIYLNTMESHEVRCTAVFLLMKTNPPLSMLQRMAEFTKLDTNRQVNSAVKSTIQSLMKLKSPEWKDLAKKARSVNHLLTHHEYDYELSRGYIDEKILENQNIITHMILNYVGSEDSVIPRILYLTWYSSNGDIKVPSTKVLAMISSVKSFMELSLRSVKDRETIISAAEKIAEELKIVPEELVPLEGNLMINNKYALKFFPFDKHILDKLPTLISNYIEAVKEGKFMNVNMLDTYESVHSFPTETGLPFVYTFNVIKLTKTSGTVQAQINPDFAFIVNSNLRLTFSKNVQGRVGFVTPFEHRHFISGIDSNLHVYAPLKISLDVNTPKGNMQWKIWPMKGEEKSRLFHYSVVPFVSNHDILNLRPLSMEKGTRPMIPDDNTSLALPKNEGPFRLNVETAKTNEEMWELIDTEKLTDRLPYPWTMDNERYVKVDMYMNLEGEQKDPVIFSTSFDSKVMTRPDTDSENWTPKMMAVEPTDKQANSKTRRQEMMREAGRGIESAKSYVVDVRVHVPGESESETVLTLAWSESNVESKGRLLGFWRVEMPRSNADYEVCIGSQIMVSPETLLSYDEKMDQKPKMDFNVDIRYGKNCGKGERIDMNGKLRQSPRLKELVGATSIIKDCVEDMKRGNKILRTCQKAVVLSMLLDEVDISMEVPSDALIALYSQGLFSLSEIDNLDVSLDVSNPKNAGKKKIDVRAKLNEYLDKADVIVNTPIMDAHFKDVKLSDFGFSTEDILDTADEDLLINNVFYEDETSCMLDKTRAQTFDGKDYPLRLGPCWHAVMTTYPRINPDNHNEKLHIPKDKSVSVLSRENEAGQKEVKVLLGSDKIKFVPGTTSQPEVFVNGEKIVVSRNKAYQKVEENEIIFEIYKMGDRFIGLTSDKFDVSLALDGERVMLKASEDYRYSVRGLCGNFDHDSTNDFVGPKNCLFRKPEHFVASYALISNQCEGDSLNVAKSLQDHDCIRQERTQQRNVISDSESGRLDTEMSTWGYHHNVNKHCTIHRTQVKETDDKICFTMRPVVSCASGCTAVETKSKPYKFHCMEKNEAAMKLKKRIEKGANPDLSQKPVSTTEELTVPFVCKA",
    "sequenceVersion": 1,
    "entryVersion": 92,
    "lastSequenceUpdate": "2003-06-01",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/Q868N5/entry",
    "retrievedAt": "2026-10-03",
    "checksum": "47EA526BDE2EFD273FF93C4F2C3082D9",
    "features": [
      {
        "type": "Signal",
        "description": "Signal",
        "start": 1,
        "end": 16
      },
      {
        "type": "Chain",
        "description": "Vitellogenin",
        "start": 17,
        "end": 1770
      }
    ],
    "role": "Illustrer une séquence associée au stockage nutritif et au transfert d'éléments immunitaires; ne pas la présenter comme une stimulation de l'immunité.",
    "scope": "Ne pas choisir G5D3W1, fragment TrEMBL de 225 aa annoncé pour retrait.",
    "verificationLabel": "Copie UniProt vérifiée le 3 oct. 2026",
    "flag": "Precursor",
    "proteinEvidence": "1: Evidence at protein level"
  },
  {
    "accession": "O18330",
    "name": "Protéine majeure de la gelée royale 1",
    "gene": "Mrjp1",
    "organism": "Apis mellifera",
    "taxonId": 7460,
    "reviewed": true,
    "sequence": "MTRLFMLVCLGIVCQGTTGNILRGESLNKSLPILHEWKFFDYDFGSDERRQDAILSGEYDYKNNYPSDIDQWHDKIFVTMLRYNGVPSSLNVISKKVGDGGPLLQPYPDWSFAKYDDCSGIVSASKLAIDKCDRLWVLDSGLVNNTQPMCSPKLLTFDLTTSQLLKQVEIPHDVAVNATTGKGRLSSLAVQSLDCNTNSDTMVYIADEKGEGLIVYHNSDDSFHRLTSNTFDYDPKFTKMTIDGESYTAQDGISGMALSPMTNNLYYSPVASTSLYYVNTEQFRTSDYQQNDIHYEGVQNILDTQSSAKVVSKSGVLFFGLVGDSALGCWNEHRTLERHNIRTVAQSDETLQMIASMKIKEALPHVPIFDRYINREYILVLSNKMQKMVNNDFNFDDVNFRIMNANVNELILNTRCENPDNDRTPFKISIHL",
    "sequenceVersion": 1,
    "entryVersion": 124,
    "lastSequenceUpdate": "1998-01-01",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/O18330/entry",
    "retrievedAt": "2026-10-03",
    "checksum": "1218FF8DF1B2C2392720BC77A2F07419",
    "features": [
      {
        "type": "Signal",
        "description": "Signal",
        "start": 1,
        "end": 19
      },
      {
        "type": "Chain",
        "description": "Major royal jelly protein 1",
        "start": 20,
        "end": 432
      },
      {
        "type": "Peptide",
        "description": "Jellein-2",
        "start": 424,
        "end": 432
      },
      {
        "type": "Peptide",
        "description": "Jellein-4",
        "start": 424,
        "end": 431
      },
      {
        "type": "Peptide",
        "description": "Jellein-1",
        "start": 425,
        "end": 432
      }
    ],
    "role": "Illustrer une protéine majeure des sécrétions des nourrices et du lien entre nutrition et développement du couvain.",
    "scope": "La sonification de MRJP1 n'est pas démontrée capable de modifier la gelée royale.",
    "verificationLabel": "Copie UniProt vérifiée le 3 oct. 2026",
    "flag": "Precursor",
    "proteinEvidence": "1: Evidence at protein level"
  },
  {
    "accession": "Q5MQL3",
    "name": "Défensine 2",
    "gene": "",
    "organism": "Apis mellifera",
    "taxonId": 7460,
    "reviewed": true,
    "sequence": "MKFFVLFAILIAIVHASCASVPKVVYDGPIYELRQIEEENIEPDTELMDSNEPLLPLRHRRVTCDVLSWQSKWLSINHSACAIRCLAQRRKGGSCRNGVCICRK",
    "sequenceVersion": 1,
    "entryVersion": 64,
    "lastSequenceUpdate": "2005-02-01",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/Q5MQL3/entry",
    "retrievedAt": "2026-10-03",
    "checksum": "BE56E5EA5CE06FA360D2651A24BC5821",
    "features": [
      {
        "type": "Signal",
        "description": "Signal",
        "start": 1,
        "end": 19
      },
      {
        "type": "Chain",
        "description": "Defensin-2",
        "start": 20,
        "end": 104
      }
    ],
    "role": "Exemple de peptide antimicrobien pour expliquer la différence entre annotation de fonction et effet d'une diffusion sonore.",
    "scope": "Ne pas confondre avec defensin-1 Q5J8R1, rattachée à la sous-espèce A. mellifera carnica; ne pas promettre d'effet antiviral anti-DWV.",
    "verificationLabel": "Copie UniProt vérifiée le 3 oct. 2026",
    "flag": "Precursor",
    "proteinEvidence": "2: Evidence at transcript level"
  },
  {
    "accession": "Q06602",
    "name": "Apidaecines de type 73",
    "gene": "APID73",
    "organism": "Apis mellifera",
    "taxonId": 7460,
    "reviewed": true,
    "sequence": "KNFALAILVVTFVVAVFGNTNLDPPTRPTRLRREAKPEAEPGNNRPVYIPQPRPPHPRLRREAEPEAEPGNNRPVYIPQPRPPHPRLRREAELEAEPGNNRPVYISQPRPPHPRLRREAEPEAEPGNNRPVYIPQPRPPHPRLRREAELEAEPGNNRPVYISQPRPPHPRLRREAEPEAEPGNNRPVYIPQPRPPHPRLRREAEPEAEPGNNRPVYIPQPRPPHPRLRREAEPEAEPGNNRPVYIPQPRPPHPRLRREAKPEAKPGNNRPVYIPQPRPPHPRI",
    "sequenceVersion": 1,
    "entryVersion": 91,
    "lastSequenceUpdate": "1994-06-01",
    "source": "UniProtKB",
    "url": "https://www.uniprot.org/uniprotkb/Q06602/entry",
    "retrievedAt": "2026-10-03",
    "checksum": "02909D249725572C31FB40060DD283E5",
    "features": [
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 19,
        "end": 41
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1B",
        "start": 42,
        "end": 59
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 62,
        "end": 69
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1B",
        "start": 70,
        "end": 87
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 90,
        "end": 97
      },
      {
        "type": "Peptide",
        "description": "Apidaecin",
        "start": 98,
        "end": 115
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 118,
        "end": 125
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1B",
        "start": 126,
        "end": 143
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 146,
        "end": 153
      },
      {
        "type": "Peptide",
        "description": "Apidaecin",
        "start": 154,
        "end": 171
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 174,
        "end": 181
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1B",
        "start": 182,
        "end": 199
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 202,
        "end": 209
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1B",
        "start": 210,
        "end": 227
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 230,
        "end": 237
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1B",
        "start": 238,
        "end": 255
      },
      {
        "type": "Propeptide",
        "description": "Propeptide",
        "start": 258,
        "end": 265
      },
      {
        "type": "Peptide",
        "description": "Apidaecin-1A",
        "start": 266,
        "end": 283
      }
    ],
    "role": "Comparer précurseur et peptide mature pour montrer qu'une même fonction biologique ne correspond pas automatiquement à une mélodie unique.",
    "scope": "L'entrée est un fragment; préciser l'objet sonifié et préférer une séquence complète si l'application exige une protéine entière.",
    "verificationLabel": "Copie UniProt vérifiée le 3 oct. 2026",
    "flag": "Fragment,Precursor",
    "proteinEvidence": "1: Evidence at protein level"
  },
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
export const ATLAS_SOURCES = [
  {
    "id": "ncbi_col1a1",
    "title": "NCBI Gene — COL1A1 (Homo sapiens)",
    "date": "fiche actualisée 2026-09-13",
    "url": "https://www.ncbi.nlm.nih.gov/gene/1277",
    "section": "Summary ; NCBI Reference Sequences",
    "type": "base primaire curée",
    "supports": "COL1A1 code la chaîne pro-alpha1 du collagène I ; hélice de type I = deux chaînes alpha1 et une alpha2 ; RefSeq NP_000079.2.",
    "limits": "Une séquence de préproprotéine ne représente pas à elle seule la fibre mature, sa modification et son assemblage."
  },
  {
    "id": "ncbi_col1a2",
    "title": "NCBI Gene — COL1A2 (Homo sapiens)",
    "date": "consulté 2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/gene/1278",
    "section": "Summary ; NCBI Reference Sequences",
    "type": "base primaire curée",
    "supports": "COL1A2 code la chaîne pro-alpha2 du collagène I ; RefSeq NP_000080.2.",
    "limits": "Collagène est une famille ; collagène I comporte plusieurs chaînes."
  },
  {
    "id": "ncbi_inmt",
    "title": "NCBI Gene — INMT (Homo sapiens)",
    "date": "fiche actualisée 2026-08-05",
    "url": "https://www.ncbi.nlm.nih.gov/gene/11185",
    "section": "Summary ; NCBI Reference Sequences",
    "type": "base primaire curée",
    "supports": "INMT code une enzyme N-méthylant notamment la tryptamine ; isoforme 1 RefSeq NP_006765.4.",
    "limits": "Expression du gène et capacité enzymatique ne mesurent pas une production endogène humaine de DMT."
  },
  {
    "id": "ncbi_ddc",
    "title": "NCBI Gene — DDC (Homo sapiens)",
    "date": "consulté 2026-10-04",
    "url": "https://www.ncbi.nlm.nih.gov/gene/1644",
    "section": "Summary ; Reference Sequences",
    "type": "base primaire curée",
    "supports": "DDC/AADC est une enzyme protéique multi-substrats ; séquence isoforme 1 RefSeq NP_000781.2.",
    "limits": "L’annotation de DDC ne fait pas de cette enzyme une cible propre au DMT."
  },
  {
    "id": "dean2019",
    "title": "Dean et al. — Biosynthesis and Extracellular Concentrations of N,N-dimethyltryptamine (DMT) in Mammalian Brain",
    "date": "2019",
    "url": "https://pubmed.ncbi.nlm.nih.gov/31249368/",
    "section": "Abstract ; résultats humains/rat",
    "type": "étude primaire expérimentale",
    "supports": "Étudie les transcrits AADC/DDC et INMT dans des tissus cérébraux humains ; les mesures extracellulaires de DMT et l’arrêt cardiaque concernent le rat.",
    "limits": "Ne démontre pas des concentrations ou effets de DMT dans un cerveau humain vivant, encore moins une action du son."
  },
  {
    "id": "glynos2023",
    "title": "Glynos et al. — Indolethylamine N-methyltransferase (INMT) is not essential for endogenous tryptamine-dependent methylation activity in rats",
    "date": "2023",
    "url": "https://pubmed.ncbi.nlm.nih.gov/36609666/",
    "section": "Results ; Discussion",
    "type": "étude primaire expérimentale",
    "supports": "INMT humaine recombinante produit NMT et DMT dans des essais in vitro ; chez les rats knock-out Inmt, la méthylation cérébrale/pulmonaire de tryptamine mesurée n’a pas été abolie.",
    "limits": "N’attribue pas l’ensemble de la synthèse in vivo à INMT et ne valide aucune intervention sonore."
  },
  {
    "id": "ncbi_cnr",
    "title": "NCBI PubChem Protein Target — CNR1/CB1 et CNR2/CB2 humains · CB1",
    "date": "fiches actualisées 2026-09",
    "urls": [
      "https://pubchem.ncbi.nlm.nih.gov/protein/P21554",
      "https://pubchem.ncbi.nlm.nih.gov/protein/P34972"
    ],
    "section": "Description ; Identifiers ; RefSeq",
    "type": "base primaire curée",
    "supports": "CNR1 et CNR2 codent des récepteurs protéiques cannabinoïdes ; accès P21554 et P34972 ; liens RefSeq respectifs NP_001153698.1 et NP_001832.1.",
    "limits": "Les ligands cannabinoïdes et endocannabinoïdes sont des molécules distinctes des séquences de ces récepteurs.",
    "url": "https://pubchem.ncbi.nlm.nih.gov/protein/P21554"
  },
  {
    "id": "ncbi_cnr_2",
    "title": "NCBI PubChem Protein Target — CNR1/CB1 et CNR2/CB2 humains · CB2",
    "date": "fiches actualisées 2026-09",
    "urls": [
      "https://pubchem.ncbi.nlm.nih.gov/protein/P21554",
      "https://pubchem.ncbi.nlm.nih.gov/protein/P34972"
    ],
    "section": "Description ; Identifiers ; RefSeq",
    "type": "base primaire curée",
    "supports": "CNR1 et CNR2 codent des récepteurs protéiques cannabinoïdes ; accès P21554 et P34972 ; liens RefSeq respectifs NP_001153698.1 et NP_001832.1.",
    "limits": "Les ligands cannabinoïdes et endocannabinoïdes sont des molécules distinctes des séquences de ces récepteurs.",
    "url": "https://pubchem.ncbi.nlm.nih.gov/protein/P34972"
  },
  {
    "id": "devane1992",
    "title": "Devane et al. — Isolation and structure of a brain constituent that binds to the cannabinoid receptor",
    "date": "1992",
    "url": "https://pubmed.ncbi.nlm.nih.gov/1470919/",
    "section": "Abstract",
    "type": "étude primaire expérimentale",
    "supports": "Identifie l’anandamide (arachidonyléthanolamide), dérivé lipidique, par analyses chimiques et liaison au récepteur.",
    "limits": "Identification du ligand ; aucun son ni effet d’écoute testé."
  },
  {
    "id": "mechoulam1995",
    "title": "Mechoulam et al. — Identification of an endogenous 2-monoglyceride, present in canine gut, that binds to cannabinoid receptors",
    "date": "1995",
    "url": "https://pubmed.ncbi.nlm.nih.gov/7605349/",
    "section": "Abstract",
    "type": "étude primaire expérimentale",
    "supports": "Identifie le 2-AG dans l’intestin canin et sa liaison à CB1/CB2 dans des cellules transfectées.",
    "limits": "Le prélèvement initial est canin et les tests de liaison ne démontrent aucun effet de protéodie."
  },
  {
    "id": "sternheimer_fr",
    "title": "Sternheimer — brevet FR2691976A1",
    "date": "publication 1993",
    "url": "https://patents.google.com/patent/FR2691976A1/fr",
    "section": "Description, opérations de décodage 1 à 4 (périodes, durées, style rythmique)",
    "type": "brevet, méthode proposée",
    "supports": "Le brevet décrit une interprétation de périodes, phrasé, mesures et usage des codons pour fixer les durées ; la seule table de hauteurs ne calcule pas le rythme.",
    "limits": "Un brevet ne démontre pas efficacité biologique ; aucune partition validée de COL1A1/COL1A2, INMT/DDC, CNR1/CNR2 n’a été trouvée dans les sources examinées."
  },
  {
    "id": "ncbi_cycs",
    "title": "NCBI Gene — CYCS cytochrome c somatique (Homo sapiens)",
    "date": "fiche actualisée 2026-09-13",
    "url": "https://www.ncbi.nlm.nih.gov/gene/54205",
    "section": "Summary ; NCBI Reference Sequences",
    "type": "base primaire curée",
    "supports": "CYCS code un cytochrome c humain, transporteur d’électrons mitochondrial et protéine impliquée dans l’initiation de l’apoptose ; RefSeq NP_061820.1. Le miroir Swiss-Prot NCBI P99999.2 annote la chaîne mature en 2–105 et un hème c covalent.",
    "limits": "Le même nom couvre deux contextes cellulaires distincts ; la séquence ne contient ni cofacteur hème ni état de localisation.",
    "feature_url": "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=protein&id=P99999&rettype=gp&retmode=text"
  },
  {
    "id": "liu1996",
    "title": "Liu et al. — Induction of apoptotic program in cell-free extracts: requirement for dATP and cytochrome c",
    "date": "1996",
    "url": "https://pubmed.ncbi.nlm.nih.gov/8689682/",
    "section": "Abstract",
    "type": "étude primaire expérimentale",
    "supports": "Montre dans des extraits acellulaires le rôle du cytochrome c avec le dATP dans l’initiation d’un programme apoptotique.",
    "limits": "Expérience en extraits, non effet d’un signal sonore ni réglage rythmique de CYCS."
  },
  {
    "id": "mt2",
    "title": "UniProt — MTNR1B / P49286",
    "url": "https://www.uniprot.org/uniprotkb/P49286/entry",
    "supports": "Séquence et annotation de fonction du récepteur humain de la mélatonine MT2. Le dossier conserve la réponse source datée."
  },
  {
    "id": "bee_S01",
    "title": "Transfer of Immunity from Mother to Offspring Is Mediated via Egg-Yolk Protein Vitellogenin",
    "url": "https://pubmed.ncbi.nlm.nih.gov/26230630/",
    "supports": "Vg lie bactéries et motifs microbiens; le transfert de fragments bactériens dans les œufs dépend de Vg dans le système étudié."
  },
  {
    "id": "bee_S02",
    "title": "Ingestion of heat-killed pathogens confers transgenerational immunity to the pathogens via the vitellogenin-hypopharyngeal gland axis in honeybees",
    "url": "https://pubmed.ncbi.nlm.nih.gov/37031709/",
    "supports": "Hausse de Vg/defensin-1 et résistance accrue de jeunes larves à P. larvae dans ce protocole d'alimentation."
  },
  {
    "id": "bee_S06",
    "title": "Nutrigenomics in honey bees: digital gene expression analysis of pollen's nutritive effects on healthy and varroa-parasitized bees",
    "url": "https://pubmed.ncbi.nlm.nih.gov/21985689/",
    "supports": "Le pollen modifie des voies métaboliques et immunitaires, mais n'inverse pas les effets métaboliques négatifs du parasitisme dans ce protocole."
  },
  {
    "id": "bee_S07",
    "title": "Decoupling the effects of nutrition, age, and behavioral caste on honey bee physiology, immunity, and colony health",
    "url": "https://pubmed.ncbi.nlm.nih.gov/36994419/",
    "supports": "Le rôle comportemental pesait fortement sur l'expression génique et les titres viraux; l'effet nutritionnel variait selon le contexte."
  },
  {
    "id": "protein_Q5MQL3",
    "title": "UniProt — Défensine 2 / Q5MQL3",
    "url": "https://www.uniprot.org/uniprotkb/Q5MQL3/entry",
    "supports": "Ne pas confondre avec defensin-1 Q5J8R1, rattachée à la sous-espèce A. mellifera carnica; ne pas promettre d'effet antiviral anti-DWV."
  },
  {
    "id": "protein_Q06602",
    "title": "UniProt — Apidaecines de type 73 / Q06602",
    "url": "https://www.uniprot.org/uniprotkb/Q06602/entry",
    "supports": "L'entrée est un fragment; préciser l'objet sonifié et préférer une séquence complète si l'application exige une protéine entière."
  },
  {
    "id": "protein_O18330",
    "title": "UniProt — Protéine majeure de la gelée royale 1 / O18330",
    "url": "https://www.uniprot.org/uniprotkb/O18330/entry",
    "supports": "La sonification de MRJP1 n'est pas démontrée capable de modifier la gelée royale."
  },
  {
    "id": "plant_V01",
    "title": "Diffusions of sound frequencies designed to target dehydrins induce hydric stress tolerance in Pisum sativum seedlings",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7511810/",
    "supports": "Poids frais plus élevé avec DHN-cog (0,37 contre 0,33 g dans l'essai obscur; 1,13 contre 0,84 g à la lumière). Aucun gain de poids avec le fragment consensus (1,03 contre 1,04 g), mais une bande de déhydrine à 37 kDa plus abondante."
  },
  {
    "id": "plant_V02",
    "title": "Drought tolerance induced by sound in Arabidopsis plants",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5647969/",
    "supports": "Survie de 24,8 % chez les plantes traitées contre 13,3 % chez les témoins silencieux; 87 gènes surexprimés, dont des gènes liés au stress."
  },
  {
    "id": "plant_V03",
    "title": "Positive regulatory role of sound vibration treatment in Arabidopsis thaliana against Botrytis cinerea infection",
    "url": "https://pubmed.ncbi.nlm.nih.gov/28559545/",
    "supports": "Moins de symptômes observés et hausse de réponses liées à l'acide salicylique dans ce protocole."
  },
  {
    "id": "plant_V04",
    "title": "Sound Vibration-Triggered Epigenetic Modulation Induces Plant Root Immunity Against Ralstonia solanacearum",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7472266/",
    "supports": "Sévérité réduite et changements de transcription, chromatine et microARN liés aux défenses racinaires dans le protocole."
  },
  {
    "id": "plant_V05",
    "title": "Induction of resistance to diseases in plant by aerial ultrasound irradiation",
    "url": "https://pubmed.ncbi.nlm.nih.gov/30820172/",
    "supports": "Incidence réduite de fusariose de tomate et pyriculariose du riz dans ces essais; la jaunisse du chou et l'oïdium de la laitue n'ont pas été supprimés."
  },
  {
    "id": "plant_V06",
    "title": "Comparative proteomic analysis of plant responses to sound waves in Arabidopsis",
    "url": "https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART001729890",
    "supports": "38 spots différentiels identifiés; catégories de protéines dont photosynthèse, stress et défense."
  }
];
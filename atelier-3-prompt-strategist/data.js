/* ============================================
   Atelier 3 - Le Stratège du Prompt
   Données : missions, nœuds, réponses par tier
   ============================================ */

const MISSIONS = [
  {
    id: 'mission1',
    title: 'Rapport Annuel de Performance',
    description: 'Préparez un rapport annuel de performance complet pour votre direction. Chaque étape produit un livrable qui alimente la suivante.',
    icon: '📊',
    nodes: [
      {
        id: 'n1',
        title: 'Collecte des données',
        description: 'Rédigez un prompt pour extraire et structurer les données clés de performance à partir du texte brut suivant.',
        inputText: `Données brutes du service (2025) : Le service a traité 15 420 dossiers cette année contre 12 800 l'an dernier. Le délai moyen de traitement est passé de 18 jours à 14 jours. 3 agents ont été recrutés portant l'effectif à 45. Le budget consommé est de 2,1M€ sur 2,3M€ alloués. Le taux de satisfaction usagers mesuré par enquête est de 82% (contre 74% en 2024). 12% des dossiers ont fait l'objet d'une réclamation (contre 18% en 2024). 38 agents ont suivi au moins une formation.`,
        techniques: ['role', 'instruction', 'format'],
        outputTiers: {
          high: `DONNÉES DE PERFORMANCE STRUCTURÉES – Service 2025

| Indicateur | 2024 | 2025 | Évolution |
|-----------|------|------|-----------|
| Dossiers traités | 12 800 | 15 420 | +20,5% |
| Délai moyen traitement | 18 jours | 14 jours | -22,2% |
| Effectif | 42 | 45 | +3 agents |
| Budget consommé / alloué | - | 2,1M€ / 2,3M€ | 91,3% |
| Satisfaction usagers | 74% | 82% | +8 pts |
| Taux de réclamation | 18% | 12% | -6 pts |
| Agents formés | - | 38/45 | 84,4% |

Points saillants : Progression significative sur tous les indicateurs. Productivité en hausse (+20,5%) avec un délai réduit (-22,2%). Satisfaction en nette amélioration.`,
          medium: `Données du service 2025 :
- 15 420 dossiers traités (plus que l'an dernier)
- Délai de traitement : 14 jours
- 45 agents, budget de 2,1M€
- Satisfaction : 82%
- Réclamations : 12%
- 38 agents formés`,
          low: `Le service a bien fonctionné en 2025 avec beaucoup de dossiers traités et une bonne satisfaction des usagers. Le budget a été presque entièrement consommé et les agents ont été formés.`
        }
      },
      {
        id: 'n2',
        title: 'Analyse des tendances',
        description: 'Rédigez un prompt pour analyser les données structurées et identifier les tendances clés, en utilisant une approche de raisonnement étape par étape.',
        techniques: ['role', 'context', 'instruction', 'chainOfThought'],
        outputTiers: {
          high: `ANALYSE DES TENDANCES – Raisonnement structuré

1. PRODUCTIVITÉ : La hausse de 20,5% du volume de dossiers traités, combinée à une réduction de 22,2% du délai moyen, indique une amélioration significative de l'efficience. Rapporté à l'effectif (+7,1%), la productivité par agent a augmenté d'environ 12,5%.

2. QUALITÉ DE SERVICE : Le taux de satisfaction progresse de 8 points (74%→82%) tandis que les réclamations baissent de 6 points (18%→12%). Ces deux indicateurs convergent vers une amélioration qualitative tangible.

3. GESTION BUDGÉTAIRE : Le taux de consommation de 91,3% traduit une bonne exécution budgétaire avec une marge résiduelle de 200K€, potentiellement mobilisable pour des investissements complémentaires.

4. CAPITAL HUMAIN : 84,4% des agents formés témoigne d'un investissement fort dans la montée en compétences, facteur explicatif probable des gains de productivité.

TENDANCE GLOBALE : Le service est dans une dynamique vertueuse où l'investissement formation se traduit en gains de productivité et de qualité.`,
          medium: `L'analyse montre des tendances positives :
- La productivité a augmenté grâce aux recrutements
- La satisfaction s'améliore
- Le budget est bien géré
- Les formations semblent porter leurs fruits

Dans l'ensemble, le service progresse sur tous les fronts.`,
          low: `Les données montrent que le service va bien. Tous les chiffres sont en amélioration par rapport à l'année précédente. C'est positif.`
        }
      },
      {
        id: 'n3',
        title: 'Rédaction du résumé',
        description: 'Rédigez un prompt pour produire le résumé exécutif du rapport, destiné au directeur général. Appuyez-vous sur l\'analyse précédente.',
        techniques: ['role', 'context', 'instruction', 'format', 'constraints'],
        outputTiers: {
          high: `RÉSUMÉ EXÉCUTIF – Rapport de Performance 2025

Madame la Directrice générale,

L'année 2025 marque une progression remarquable pour notre direction. Les résultats traduisent l'efficacité des investissements humains et organisationnels engagés.

FAITS MARQUANTS
• Volume d'activité en hausse de 20,5% (15 420 dossiers), avec un délai de traitement réduit de 4 jours
• Satisfaction usagers à 82% (+8 points), réclamations en baisse à 12% (-6 points)
• Exécution budgétaire maîtrisée à 91,3% avec une marge de 200K€
• 84% des agents formés, contribuant directement aux gains de performance

PERSPECTIVE
Ces résultats confortent la trajectoire définie dans notre projet de service. Les axes d'effort pour 2026 porteront sur la consolidation des acquis et l'accélération de la dématérialisation.`,
          medium: `Résumé du rapport 2025 :

Le service a connu une bonne année avec plus de dossiers traités, une meilleure satisfaction et un budget bien géré. Les agents ont été formés et cela se voit dans les résultats.

Pour 2026, il faudra continuer sur cette lancée.`,
          low: `Le service a bien travaillé en 2025. Les résultats sont bons.`
        }
      },
      {
        id: 'n4',
        title: 'Recommandations',
        description: 'Rédigez un prompt pour générer des recommandations stratégiques pour l\'année suivante, basées sur l\'analyse.',
        techniques: ['role', 'context', 'instruction', 'format'],
        outputTiers: {
          high: `RECOMMANDATIONS STRATÉGIQUES 2026

1. CONSOLIDER LA PRODUCTIVITÉ
   • Objectif : maintenir le délai de traitement sous 14 jours malgré la hausse prévisible du volume (+10%)
   • Action : déployer un outil de workflow numérique pour automatiser les tâches à faible valeur ajoutée
   • Indicateur : délai moyen ≤ 13 jours à fin 2026

2. VISER L'EXCELLENCE DANS LA RELATION USAGER
   • Objectif : atteindre 88% de satisfaction et passer sous les 8% de réclamations
   • Action : mettre en place un dispositif de suivi proactif des dossiers (notification SMS/email aux usagers)
   • Indicateur : enquête satisfaction semestrielle

3. OPTIMISER LA GESTION BUDGÉTAIRE
   • Objectif : affecter la marge résiduelle (200K€) à des investissements structurants
   • Action : prioriser la dématérialisation des 3 procédures les plus volumineuses
   • Indicateur : taux de dématérialisation ≥ 60% à fin 2026

4. POURSUIVRE L'INVESTISSEMENT FORMATION
   • Objectif : 100% des agents formés, avec un focus sur les compétences numériques
   • Action : programme de certification numérique interne
   • Indicateur : taux de certification ≥ 70%`,
          medium: `Recommandations pour 2026 :
1. Continuer à améliorer les délais de traitement
2. Former les agents restants
3. Travailler sur la satisfaction des usagers
4. Mieux utiliser le budget restant`,
          low: `Il faudrait continuer les efforts et essayer de faire encore mieux l'année prochaine.`
        }
      },
      {
        id: 'n5',
        title: 'Mise en forme finale',
        description: 'Rédigez un prompt pour compiler tous les éléments en un rapport structuré et professionnel avec sommaire.',
        techniques: ['role', 'context', 'instruction', 'format', 'constraints'],
        outputTiers: {
          high: `RAPPORT ANNUEL DE PERFORMANCE 2025
Direction des Services aux Usagers

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SOMMAIRE
1. Résumé exécutif
2. Données de performance
3. Analyse des tendances
4. Recommandations stratégiques 2026
5. Annexes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ce rapport présente la synthèse complète de l'activité 2025 de notre direction. L'ensemble des indicateurs confirme une dynamique positive portée par l'investissement dans le capital humain et l'optimisation des processus.

Les sections détaillées ci-dessus constituent un document prêt à être présenté en comité de direction.

[Document complet et professionnel intégrant toutes les sections précédentes]`,
          medium: `Rapport de performance 2025

Voici le rapport compilant les différentes sections :
- Résumé
- Données
- Analyse
- Recommandations

[Les sections sont reprises mais sans mise en forme professionnelle]`,
          low: `Rapport 2025 : Le service a bien fonctionné. Voir les détails dans les sections précédentes.`
        }
      }
    ]
  },
  {
    id: 'mission2',
    title: 'Consultation Citoyenne',
    description: 'Organisez une consultation citoyenne sur l\'aménagement d\'un nouveau quartier. Chaque étape construit la suivante.',
    icon: '🏛️',
    nodes: [
      {
        id: 'm2n1',
        title: 'Cadrage de la consultation',
        description: 'Définissez le périmètre et les questions clés de la consultation citoyenne.',
        inputText: `Contexte : La ville de Villenouvelle (35 000 habitants) va aménager une friche industrielle de 5 hectares en nouveau quartier. Le conseil municipal souhaite consulter les habitants. Enjeux identifiés : logement (besoin de 500 logements), espaces verts, mobilité douce, commerces de proximité, équipements publics (crèche, école). Budget global : 45M€. Calendrier : consultation sur 2 mois, début des travaux prévu fin 2027.`,
        techniques: ['role', 'context', 'instruction', 'format'],
        outputTiers: {
          high: `CADRAGE DE LA CONSULTATION CITOYENNE
"Ensemble, imaginons le quartier de demain"

PÉRIMÈTRE
• Objet : aménagement de la friche industrielle des Anciens Ateliers (5 ha)
• Public : habitants de Villenouvelle et usagers du territoire
• Durée : 8 semaines (15 septembre – 10 novembre 2026)

THÉMATIQUES ET QUESTIONS CLÉS

Thème 1 – Habitat et cadre de vie
• Quels types de logements souhaitez-vous voir dans ce quartier ?
• Quelle importance accordez-vous à la mixité sociale ?

Thème 2 – Espaces verts et environnement
• Quels usages souhaitez-vous pour les espaces verts (jardins partagés, aire de jeux, parc) ?
• Quelles actions environnementales vous semblent prioritaires ?

Thème 3 – Mobilités
• Comment souhaitez-vous vous déplacer dans et vers ce quartier ?
• Quels aménagements cyclables et piétons sont prioritaires ?

Thème 4 – Services et commerces
• Quels commerces et services manquent aujourd'hui à proximité ?
• Quels équipements publics sont prioritaires (crèche, école, maison de quartier) ?

MODALITÉS DE PARTICIPATION
• Plateforme en ligne de contribution
• 3 ateliers publics thématiques en présentiel
• Registre en mairie et dans les mairies annexes
• Balade urbaine commentée sur le site`,
          medium: `Consultation sur le nouveau quartier :

Questions à poser aux habitants :
1. Que souhaitez-vous comme logements ?
2. Voulez-vous des espaces verts ?
3. Comment voulez-vous vous déplacer ?
4. Quels commerces voulez-vous ?

La consultation durera 2 mois.`,
          low: `On va demander aux habitants ce qu'ils pensent du nouveau quartier. Il faudra poser des questions sur les logements et les espaces verts.`
        }
      },
      {
        id: 'm2n2',
        title: 'Communication aux citoyens',
        description: 'Rédigez la communication officielle invitant les citoyens à participer à la consultation.',
        techniques: ['role', 'context', 'instruction', 'format', 'constraints'],
        outputTiers: {
          high: `VOTRE AVIS COMPTE – Participez à la construction du quartier des Ateliers !

Chères Villeneuvoises, chers Villenouvois,

La Ville lance une grande consultation citoyenne pour imaginer ensemble le futur quartier des Anciens Ateliers. Sur ces 5 hectares, c'est un morceau de ville qui va naître — et nous voulons qu'il vous ressemble.

🗓 DU 15 SEPTEMBRE AU 10 NOVEMBRE 2026

📌 COMMENT PARTICIPER ?
• EN LIGNE : plateforme consultation.villenouvelle.fr (accessible 24h/24)
• EN PRÉSENTIEL :
  - Atelier "Habitat" → samedi 28 septembre, 10h, salle des fêtes
  - Atelier "Mobilités & Environnement" → samedi 12 octobre, 10h
  - Atelier "Services & Commerces" → samedi 26 octobre, 10h
• BALADE URBAINE sur le site → dimanche 6 octobre, 14h (RDV entrée rue des Forges)
• EN MAIRIE : registre de contributions disponible à l'accueil

👥 QUI PEUT PARTICIPER ?
Tous les habitants, commerçants, associations et usagers du territoire.

💡 VOS IDÉES COMPTENT
Chaque contribution sera analysée et intégrée dans le cahier des charges du projet. Un rapport de synthèse public sera diffusé en décembre 2026.

📩 Contact : consultation@villenouvelle.fr | 01 23 45 67 89`,
          medium: `Consultation citoyenne – Nouveau quartier

La mairie organise une consultation sur le nouveau quartier. Vous pouvez participer en ligne ou en venant aux ateliers. Vos avis seront pris en compte.

Dates et lieux à venir.`,
          low: `La mairie fait une consultation. Venez donner votre avis.`
        }
      },
      {
        id: 'm2n3',
        title: 'Grille d\'analyse des réponses',
        description: 'Créez un framework d\'analyse pour traiter les contributions citoyennes.',
        techniques: ['role', 'instruction', 'format', 'constraints'],
        outputTiers: {
          high: `GRILLE D'ANALYSE DES CONTRIBUTIONS CITOYENNES

1. CATÉGORISATION THÉMATIQUE
Chaque contribution est classée selon les 4 thèmes + catégorie "Autre" :
| Code | Thème | Sous-catégories |
|------|-------|-----------------|
| HAB | Habitat | Logement social, accession, mixité, densité |
| ENV | Environnement | Espaces verts, biodiversité, énergie, déchets |
| MOB | Mobilités | Vélo, piéton, transports, stationnement |
| SER | Services | Commerces, équipements, culture, santé |

2. GRILLE DE PONDÉRATION
• Fréquence de mention (nombre de contributions sur le sujet)
• Niveau de consensus (convergence des avis : fort/moyen/faible)
• Faisabilité technique et budgétaire (notation 1 à 5)
• Impact sur la qualité de vie (notation 1 à 5)

3. INDICATEURS DE SUIVI
• Nombre total de contributions : objectif > 500
• Taux de participation : objectif > 5% de la population
• Représentativité : suivi par quartier, âge, statut (propriétaire/locataire)
• Diversité thématique : répartition équilibrée entre les 4 thèmes`,
          medium: `Grille d'analyse :
- Classer les réponses par thème (logement, environnement, mobilité, services)
- Compter les réponses par catégorie
- Identifier les idées les plus fréquentes
- Faire un résumé par thème`,
          low: `Il faudra lire les réponses et les trier par sujet.`
        }
      },
      {
        id: 'm2n4',
        title: 'Synthèse des résultats',
        description: 'Rédigez une synthèse des résultats simulés de la consultation.',
        techniques: ['role', 'context', 'instruction', 'format', 'chainOfThought'],
        outputTiers: {
          high: `SYNTHÈSE DE LA CONSULTATION CITOYENNE
"Quartier des Ateliers" – Résultats

📊 PARTICIPATION
• 687 contributions reçues (plateforme : 412, ateliers : 189, registre : 86)
• Taux de participation : 6,2% de la population (objectif dépassé)
• Profil : 58% actifs, 22% retraités, 12% jeunes 18-25 ans, 8% commerçants

🏆 PRIORITÉS EXPRIMÉES (par fréquence de mention)

1. ESPACES VERTS (78% des contributions)
   Consensus fort : parc central d'au moins 1 hectare, jardins partagés
   Citation fréquente : "Un quartier vert, pas un quartier béton"

2. MOBILITÉS DOUCES (71%)
   Consensus fort : pistes cyclables connectées au centre-ville, quartier apaisé (zone 30)
   Demande récurrente : parking-relais en périphérie

3. MIXITÉ DES LOGEMENTS (65%)
   Consensus moyen : 30% logement social accepté, demande forte de logements familiaux
   Point de vigilance : crainte de la densité excessive

4. COMMERCES DE PROXIMITÉ (61%)
   Consensus fort : boulangerie, épicerie, café, marché hebdomadaire
   Rejet des grandes enseignes commerciales

5. ÉQUIPEMENTS PUBLICS (54%)
   Priorité n°1 : crèche (forte demande)
   Priorité n°2 : maison de quartier multifonctionnelle`,
          medium: `Résultats de la consultation :
- Les habitants veulent des espaces verts
- Ils demandent des pistes cyclables
- Le logement social est accepté avec modération
- Les commerces de proximité sont souhaités
- Une crèche est très demandée

687 personnes ont participé.`,
          low: `Les gens veulent un quartier agréable avec des espaces verts et des commerces.`
        }
      },
      {
        id: 'm2n5',
        title: 'Recommandations au conseil',
        description: 'Rédigez les recommandations finales pour le conseil municipal.',
        techniques: ['role', 'context', 'instruction', 'format', 'constraints'],
        outputTiers: {
          high: `RECOMMANDATIONS AU CONSEIL MUNICIPAL
Projet d'aménagement – Quartier des Ateliers

Sur la base des 687 contributions citoyennes, nous recommandons les orientations suivantes :

1. AMÉNAGEMENT PAYSAGER (budget estimé : 8M€)
   ✅ Créer un parc central de 1,2 hectare avec espaces de jeux et repos
   ✅ Aménager 500m² de jardins partagés (20 parcelles)
   ✅ Planter 350 arbres et créer des corridors de biodiversité

2. PROGRAMME DE LOGEMENTS (budget : 22M€)
   ✅ 500 logements répartis : 30% social, 25% accession aidée, 45% libre
   ✅ Hauteur limitée à R+4, architecture bioclimatique
   ✅ 40% de logements familiaux (T3-T4)

3. MOBILITÉS (budget : 6M€)
   ✅ Quartier en zone 30, rues partagées piétons-vélos
   ✅ 2 km de pistes cyclables connectées au réseau existant
   ✅ Parking-relais de 200 places en entrée de quartier

4. SERVICES (budget : 9M€)
   ✅ Crèche de 40 berceaux
   ✅ Maison de quartier (salle polyvalente, espace coworking)
   ✅ Rez-de-chaussée commerciaux : boulangerie, épicerie, café
   ✅ Place de marché pour marché hebdomadaire

📅 CALENDRIER PROPOSÉ
• T1 2027 : études techniques détaillées
• T3 2027 : début des travaux de viabilisation
• 2028-2030 : construction par phases
• 2030 : livraison des premiers logements`,
          medium: `Recommandations :
- Faire un grand parc
- Construire des logements variés
- Aménager des pistes cyclables
- Prévoir une crèche et des commerces

Budget total : 45M€`,
          low: `Le conseil devrait suivre les souhaits des habitants et faire un bon quartier.`
        }
      }
    ]
  }
];

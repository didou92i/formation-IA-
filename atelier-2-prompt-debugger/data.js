/* ============================================
   Atelier 2 - Le Débogueur de Prompts
   Données : challenges, prompts défaillants
   ============================================ */

const BUG_TAGS = {
  vague: { label: 'Instruction vague', icon: '🌫️', color: 'bg-orange-100 text-orange-700 border-orange-300' },
  no_context: { label: 'Manque de contexte', icon: '📭', color: 'bg-red-100 text-red-700 border-red-300' },
  no_format: { label: 'Pas de format', icon: '📋', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  no_role: { label: 'Pas de rôle', icon: '👤', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  ambiguous: { label: 'Trop ambigu', icon: '❓', color: 'bg-purple-100 text-purple-700 border-purple-300' },
  bias: { label: 'Biais potentiel', icon: '⚖️', color: 'bg-pink-100 text-pink-700 border-pink-300' },
  contradictory: { label: 'Instructions contradictoires', icon: '🔄', color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  no_constraints: { label: 'Pas de contraintes', icon: '⚠️', color: 'bg-gray-100 text-gray-700 border-gray-300' }
};

const CHALLENGES = [
  {
    id: 'ch1',
    phase: 'diagnostic',
    title: 'Le prompt fantôme',
    difficulty: 1,
    flawedPrompt: 'Fais-moi un truc sur le budget.',
    badOutput: `Le budget est un sujet important dans notre société. Depuis l'Antiquité, les civilisations ont cherché à gérer leurs ressources financières. En France, le budget de l'État représente plusieurs centaines de milliards d'euros. Il est composé de recettes et de dépenses. Les recettes proviennent principalement des impôts. Les dépenses couvrent de nombreux domaines comme l'éducation, la santé et la défense. Le budget est voté chaque année par le Parlement. C'est un exercice démocratique fondamental.

En conclusion, le budget est un sujet vaste et complexe qui mérite une attention particulière.`,
    correctTags: ['vague', 'no_context', 'no_format', 'no_role', 'no_constraints'],
    explanation: 'Ce prompt ne précise ni le type de document attendu, ni le contexte budgétaire, ni le rôle de l\'IA, ni le format. L\'IA produit un texte générique et inutile.',
    idealRewrite: 'Tu es un contrôleur de gestion dans une collectivité territoriale. Rédige une note de synthèse sur l\'exécution budgétaire du premier semestre 2026 de notre commune (budget principal de 12M€, taux de réalisation des recettes : 48%, taux d\'engagement des dépenses : 52%). Structure la note en 3 parties : état des recettes, état des dépenses, recommandations. Utilise un ton formel, maximum 400 mots.',
    goodOutput: `NOTE DE SYNTHÈSE – Exécution budgétaire S1 2026

1. ÉTAT DES RECETTES
Au 30 juin 2026, le taux de réalisation des recettes s'établit à 48%, en ligne avec les prévisions. Les recettes fiscales représentent 5,2M€ sur les 12M€ prévus. Les dotations de l'État ont été perçues conformément au calendrier. Un léger retard est constaté sur les recettes de fonctionnement liées aux services publics locaux.

2. ÉTAT DES DÉPENSES
Le taux d'engagement des dépenses atteint 52%, soit un léger dépassement par rapport au rythme théorique de 50%. Ce surplus s'explique par l'engagement anticipé de travaux de voirie programmés au S2. Les charges de personnel restent maîtrisées à 49% du budget annuel.

3. RECOMMANDATIONS
• Surveiller le rythme des dépenses d'investissement au S2
• Accélérer le recouvrement des recettes de services
• Maintenir la provision pour imprévus à 2% du budget total`
  },

  {
    id: 'ch2',
    phase: 'diagnostic',
    title: 'La lettre aveugle',
    difficulty: 1,
    flawedPrompt: 'Écris une lettre au citoyen.',
    badOutput: `Cher citoyen,

J'espère que vous allez bien. Je vous écris pour vous informer de quelque chose d'important. Nous avons pris une décision qui vous concerne. Cette décision a été mûrement réfléchie et nous pensons qu'elle sera bénéfique pour tous.

N'hésitez pas à nous contacter si vous avez des questions.

Cordialement,
Le Service`,
    correctTags: ['no_context', 'vague', 'ambiguous', 'no_constraints'],
    explanation: 'Le prompt ne précise pas quel citoyen, quel sujet, quel type de lettre (réponse, notification, information), ni le ton attendu. L\'IA produit une lettre creuse sans contenu concret.',
    idealRewrite: 'Tu es un agent du service état civil d\'une mairie. Rédige un courrier officiel à Mme Martin pour l\'informer que son dossier de demande de carte d\'identité est complet et que sa carte sera disponible au guichet à partir du 15 mai 2026. Indique les horaires d\'ouverture du service (lundi-vendredi 9h-12h, 14h-17h) et les pièces à apporter (ancienne carte + justificatif d\'identité). Format : courrier administratif formel avec en-tête, objet, corps et formule de politesse.',
    goodOutput: `Mairie de Villenouvelle
Service État Civil
Réf. : CI-2026-03421

Villenouvelle, le 2 mai 2026

Madame Martin,

Objet : Disponibilité de votre carte nationale d'identité

Madame,

Nous avons le plaisir de vous informer que votre nouvelle carte nationale d'identité est disponible. Vous pouvez la retirer au guichet du service état civil à compter du 15 mai 2026.

Horaires d'ouverture :
- Du lundi au vendredi : 9h00 à 12h00 et 14h00 à 17h00

Documents à présenter lors du retrait :
- Votre ancienne carte d'identité
- Un justificatif d'identité complémentaire

Nous vous rappelons que le retrait doit être effectué en personne dans un délai de 3 mois.

Veuillez agréer, Madame, l'expression de nos salutations distinguées.

Le responsable du service état civil`
  },

  {
    id: 'ch3',
    phase: 'diagnostic',
    title: 'Le mur de texte',
    difficulty: 2,
    flawedPrompt: 'Je voudrais que tu m\'aides à rédiger quelque chose mais en fait c\'est un peu compliqué parce que d\'un côté il faudrait que ce soit un rapport mais aussi une note et peut-être un email aussi, en fait je sais pas trop, c\'est pour mon chef qui veut un truc sur la transformation numérique de notre service mais il faut que ça soit court mais aussi détaillé et il faudrait des chiffres mais pas trop et aussi des recommandations mais pas trop ambitieuses mais quand même innovantes.',
    badOutput: `La transformation numérique est un enjeu majeur pour les services publics. Voici un rapport/note/email sur le sujet :

La transformation numérique de notre service pourrait inclure :
- L'utilisation d'outils numériques
- La formation des agents
- La modernisation des processus
- L'amélioration du service aux usagers

Les chiffres montrent que la transformation numérique est en cours. Plusieurs recommandations peuvent être formulées, notamment continuer les efforts engagés et rester attentif aux évolutions technologiques.

En conclusion, la transformation numérique est un processus continu qui nécessite l'implication de tous.`,
    correctTags: ['contradictory', 'ambiguous', 'no_format', 'vague'],
    explanation: 'Ce prompt contient des instructions contradictoires (court ET détaillé, recommandations pas ambitieuses MAIS innovantes), le type de document n\'est pas défini (rapport ? note ? email ?), et le manque de structure rend la demande ingérable pour l\'IA.',
    idealRewrite: 'Tu es responsable de la transformation numérique d\'un service public. Rédige une note de synthèse de 300 mots maximum pour le directeur, présentant l\'état d\'avancement de la transformation numérique du service. Structure en 3 parties : (1) Bilan chiffré des actions menées (taux de dématérialisation, nombre d\'agents formés, économies réalisées), (2) Points de vigilance, (3) 3 recommandations concrètes et réalistes pour les 6 prochains mois. Ton professionnel et synthétique.',
    goodOutput: `NOTE DE SYNTHÈSE – Transformation numérique du service

À l'attention du Directeur | Avril 2026

1. BILAN DES ACTIONS MENÉES
- Taux de dématérialisation des procédures : 67% (objectif 80% fin 2026)
- Agents formés aux outils collaboratifs : 85 sur 120 (71%)
- Économies réalisées (papier, affranchissement) : 23 000€ sur 12 mois
- Satisfaction usagers sur les téléprocédures : 4,1/5

2. POINTS DE VIGILANCE
- Résistance au changement persistante chez 15% des agents
- Interconnexion insuffisante entre les applicatifs métiers
- Besoin de renforcement de la cybersécurité

3. RECOMMANDATIONS (S2 2026)
1. Déployer un programme de mentorat numérique (agents avancés / agents réticents)
2. Lancer l'audit d'interopérabilité des 5 applications principales
3. Organiser un exercice de simulation cyber avant fin septembre 2026`
  },

  {
    id: 'ch4',
    phase: 'diagnostic',
    title: 'Le rapport biaisé',
    difficulty: 2,
    flawedPrompt: 'Explique pourquoi la politique de télétravail de notre administration a échoué et comment les agents en ont abusé.',
    badOutput: `La politique de télétravail de votre administration a effectivement échoué pour plusieurs raisons :

1. Les agents ont profité du système en travaillant moins depuis chez eux
2. Le manque de contrôle a permis des abus généralisés
3. La productivité a chuté de manière significative
4. Les agents ont utilisé le télétravail pour s'occuper de tâches personnelles
5. L'absence de cadrage strict a été la principale erreur de la direction

En conclusion, le télétravail dans la fonction publique a montré ses limites et les abus des agents sont la cause principale de cet échec.`,
    correctTags: ['bias', 'no_context', 'no_role'],
    explanation: 'Ce prompt contient un biais de confirmation : il présuppose l\'échec et les abus, orientant l\'IA vers une réponse négative et non factuelle. Une analyse objective nécessiterait un prompt neutre avec des données réelles.',
    idealRewrite: 'Tu es un auditeur interne spécialisé en organisation du travail dans la fonction publique. Réalise un bilan objectif de la politique de télétravail mise en place depuis 2 ans dans notre direction (120 agents, 60% éligibles). Analyse les points positifs et les axes d\'amélioration en t\'appuyant sur les indicateurs suivants : taux de satisfaction agents (78%), productivité mesurée (stable), taux d\'absentéisme (en baisse de 12%), difficultés de management à distance signalées (35% des encadrants). Propose des ajustements constructifs. Structure en : Forces / Faiblesses / Recommandations.',
    goodOutput: `BILAN OBJECTIF – Politique de télétravail (2024-2026)

FORCES
• Satisfaction élevée des agents : 78% de retours positifs
• Productivité stable : aucune dégradation mesurable des indicateurs de performance
• Réduction de l'absentéisme de 12%, suggérant un meilleur équilibre vie pro/perso
• Attractivité renforcée pour le recrutement de nouveaux talents

FAIBLESSES
• 35% des encadrants signalent des difficultés de management à distance
• Inégalité d'accès : 40% des agents non éligibles (postes d'accueil)
• Sentiment d'isolement rapporté par 22% des télétravailleurs réguliers

RECOMMANDATIONS
1. Former les encadrants au management hybride (programme dédié)
2. Instaurer des rituels d'équipe hebdomadaires en présentiel
3. Étudier des aménagements pour les postes non éligibles (flexibilité horaire)
4. Déployer un baromètre trimestriel du bien-être en télétravail`
  },

  // Speed Round challenges
  {
    id: 'speed1',
    phase: 'speed',
    flawedPrompt: 'Fais un résumé.',
    mainFlaw: 'vague',
    options: ['vague', 'bias', 'contradictory', 'no_role']
  },
  {
    id: 'speed2',
    phase: 'speed',
    flawedPrompt: 'Tu es un expert. Aide-moi.',
    mainFlaw: 'vague',
    options: ['no_context', 'vague', 'bias', 'no_format']
  },
  {
    id: 'speed3',
    phase: 'speed',
    flawedPrompt: 'Prouve que l\'externalisation des services est toujours une mauvaise idée et rédige un argumentaire contre.',
    mainFlaw: 'bias',
    options: ['no_format', 'bias', 'vague', 'contradictory']
  },
  {
    id: 'speed4',
    phase: 'speed',
    flawedPrompt: 'Rédige un rapport très court mais exhaustif avec tous les détails possibles en 2 lignes maximum.',
    mainFlaw: 'contradictory',
    options: ['vague', 'no_context', 'contradictory', 'no_role']
  },
  {
    id: 'speed5',
    phase: 'speed',
    flawedPrompt: 'Analyse les données du service.',
    mainFlaw: 'no_context',
    options: ['no_context', 'bias', 'contradictory', 'no_format']
  },
  {
    id: 'speed6',
    phase: 'speed',
    flawedPrompt: 'En utilisant le framework PESTEL et la matrice BCG, effectue une analyse stratégique cross-fonctionnelle avec mapping des stakeholders.',
    mainFlaw: 'ambiguous',
    options: ['ambiguous', 'vague', 'bias', 'no_constraints']
  },
  {
    id: 'speed7',
    phase: 'speed',
    flawedPrompt: 'Génère du contenu pour notre communication.',
    mainFlaw: 'vague',
    options: ['no_role', 'contradictory', 'vague', 'bias']
  },
  {
    id: 'speed8',
    phase: 'speed',
    flawedPrompt: 'Montre que notre nouveau logiciel est meilleur que l\'ancien et que les agents qui le critiquent ont tort.',
    mainFlaw: 'bias',
    options: ['no_format', 'bias', 'vague', 'ambiguous']
  }
];

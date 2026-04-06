/* ============================================
   Atelier 1 - L'Architecte du Prompt
   Données : scénarios, blocs, réponses simulées
   ============================================ */

const CATEGORIES = {
  role: { label: 'Rôle', color: 'bg-blue-100 text-blue-700 border-blue-300', icon: '👤' },
  context: { label: 'Contexte', color: 'bg-emerald-100 text-emerald-700 border-emerald-300', icon: '📋' },
  instruction: { label: 'Instruction', color: 'bg-purple-100 text-purple-700 border-purple-300', icon: '🎯' },
  format: { label: 'Format', color: 'bg-amber-100 text-amber-700 border-amber-300', icon: '📐' },
  constraints: { label: 'Contraintes', color: 'bg-rose-100 text-rose-700 border-rose-300', icon: '⚠️' },
  examples: { label: 'Exemples', color: 'bg-cyan-100 text-cyan-700 border-cyan-300', icon: '💡' }
};

const SCENARIOS = [
  // --- TUTORIEL (scénario 0) ---
  {
    id: 'tuto',
    phase: 'tutorial',
    title: 'Note de synthèse sur le télétravail',
    description: 'Votre direction des ressources humaines met en place de nouvelles règles de télétravail. Vous devez rédiger une note de synthèse claire pour l\'ensemble des agents du service.',
    slots: ['role', 'context', 'instruction', 'format', 'constraints'],
    blocks: [
      { id: 'b1', category: 'role', text: 'Tu es un rédacteur administratif expérimenté de la fonction publique.', isCorrect: true, points: 30 },
      { id: 'b2', category: 'role', text: 'Tu es un poète romantique du XIXe siècle.', isCorrect: false, points: 0 },
      { id: 'b3', category: 'context', text: 'La direction des ressources humaines met en place de nouvelles règles de télétravail à partir de septembre 2026. Les agents pourront télétravailler jusqu\'à 3 jours par semaine.', isCorrect: true, points: 30 },
      { id: 'b4', category: 'context', text: 'Le marché immobilier parisien connaît une forte hausse des prix.', isCorrect: false, points: 0 },
      { id: 'b5', category: 'instruction', text: 'Rédige une note de synthèse présentant les nouvelles modalités de télétravail, les conditions d\'éligibilité et les démarches pour en bénéficier.', isCorrect: true, points: 30 },
      { id: 'b6', category: 'instruction', text: 'Fais-moi un truc sur le travail.', isCorrect: false, points: 0 },
      { id: 'b7', category: 'format', text: 'Structure la note avec : un objet, une introduction, 3 parties numérotées et une conclusion. Maximum 500 mots.', isCorrect: true, points: 25 },
      { id: 'b8', category: 'format', text: 'Écris un poème en alexandrins.', isCorrect: false, points: 0 },
      { id: 'b9', category: 'constraints', text: 'Utilise un ton formel et professionnel. Évite le jargon technique. La note doit être compréhensible par tous les agents.', isCorrect: true, points: 20 },
      { id: 'b10', category: 'constraints', text: 'Utilise un maximum d\'emojis et d\'abréviations SMS.', isCorrect: false, points: 0 }
    ],
    tooltips: {
      role: 'Le RÔLE définit l\'identité que l\'IA doit adopter. Un rôle pertinent oriente le ton et l\'expertise de la réponse.',
      context: 'Le CONTEXTE fournit les informations de fond nécessaires. Sans contexte, l\'IA invente ou reste trop générique.',
      instruction: 'L\'INSTRUCTION précise ce que vous attendez. Plus elle est spécifique, meilleur sera le résultat.',
      format: 'Le FORMAT structure la sortie. Préciser le format évite les réponses désorganisées.',
      constraints: 'Les CONTRAINTES limitent le champ de la réponse et garantissent l\'adéquation au besoin.'
    },
    simulatedResponse: `OBJET : Nouvelles modalités de télétravail – Mise en application septembre 2026

Mesdames, Messieurs,

La présente note a pour objet de vous informer des nouvelles dispositions relatives au télétravail au sein de notre direction.

1. NOUVELLES MODALITÉS
À compter du 1er septembre 2026, les agents titulaires et contractuels pourront bénéficier du télétravail jusqu'à 3 jours par semaine, contre 2 jours actuellement. Cette évolution s'inscrit dans le cadre de la modernisation des conditions de travail dans la fonction publique.

2. CONDITIONS D'ÉLIGIBILITÉ
Sont éligibles au télétravail les agents :
- Ayant validé leur période d'essai
- Occupant un poste compatible avec le travail à distance
- Disposant d'un équipement informatique conforme aux exigences de sécurité

3. DÉMARCHES
Les agents souhaitant bénéficier de ces nouvelles modalités sont invités à :
- Compléter le formulaire de demande disponible sur l'intranet
- Obtenir l'accord de leur responsable hiérarchique
- Transmettre leur dossier à la DRH avant le 15 juillet 2026

Pour toute question, le bureau de la DRH se tient à votre disposition.`
  },

  // --- PRATIQUE (scénarios 1-4) ---
  {
    id: 'scenario1',
    phase: 'practice',
    title: 'Réponse à une réclamation citoyen',
    description: 'Un citoyen a déposé une réclamation concernant le retard dans le traitement de son dossier de permis de construire (déposé il y a 4 mois, délai légal : 2 mois). Vous devez rédiger une réponse officielle.',
    slots: ['role', 'context', 'instruction', 'format', 'constraints'],
    blocks: [
      { id: 's1b1', category: 'role', text: 'Tu es un agent du service urbanisme, spécialisé dans les relations avec les usagers.', isCorrect: true, points: 30 },
      { id: 's1b2', category: 'role', text: 'Tu es un avocat spécialisé en droit pénal.', isCorrect: false, points: 0 },
      { id: 's1b3', category: 'context', text: 'Un citoyen, M. Dupont, a déposé un permis de construire il y a 4 mois. Le délai légal d\'instruction est de 2 mois. Le retard est dû à un manque d\'effectifs au service instructeur. Le dossier sera traité sous 3 semaines.', isCorrect: true, points: 30 },
      { id: 's1b4', category: 'context', text: 'La météo de cette semaine annonce de la pluie sur toute la France.', isCorrect: false, points: 0 },
      { id: 's1b5', category: 'instruction', text: 'Rédige un courrier de réponse reconnaissant le retard, présentant des excuses au nom du service, expliquant la raison du retard et indiquant le nouveau délai de traitement.', isCorrect: true, points: 30 },
      { id: 's1b6', category: 'instruction', text: 'Écris un email rigolo pour détendre l\'atmosphère.', isCorrect: false, points: 0 },
      { id: 's1b7', category: 'format', text: 'Courrier administratif officiel avec : en-tête, objet, formule d\'appel, corps structuré en 3 paragraphes, formule de politesse.', isCorrect: true, points: 25 },
      { id: 's1b8', category: 'format', text: 'Un tweet de 280 caractères maximum.', isCorrect: false, points: 0 },
      { id: 's1b9', category: 'constraints', text: 'Ton empathique mais professionnel. Ne pas rejeter la faute sur d\'autres services. Rester factuel sur les délais.', isCorrect: true, points: 20 },
      { id: 's1b10', category: 'constraints', text: 'Utiliser un vocabulaire juridique complexe incompréhensible.', isCorrect: false, points: 0 }
    ],
    simulatedResponse: `Monsieur Dupont,

Objet : Votre demande de permis de construire – Réf. PC-2026-04521

Monsieur,

Nous accusons réception de votre réclamation en date du 15 mars 2026 concernant le délai de traitement de votre demande de permis de construire. Nous comprenons votre inquiétude et vous prions de bien vouloir accepter nos excuses pour ce retard.

Le service urbanisme a connu ces derniers mois une activité exceptionnelle qui a entraîné un allongement des délais d'instruction au-delà du délai réglementaire de deux mois. Votre dossier, complet et conforme, fait actuellement l'objet d'un traitement prioritaire.

Nous vous informons que la décision relative à votre permis de construire vous sera notifiée au plus tard le 28 avril 2026, soit dans un délai de trois semaines. Le service reste à votre disposition pour tout renseignement complémentaire.

Veuillez agréer, Monsieur, l'expression de nos salutations distinguées.`
  },

  {
    id: 'scenario2',
    phase: 'practice',
    title: 'Plan de formation aux outils numériques',
    description: 'Votre direction souhaite former 120 agents aux nouveaux outils numériques collaboratifs (suite bureautique en ligne, messagerie instantanée, visioconférence). Vous devez proposer un plan de formation.',
    slots: ['role', 'context', 'instruction', 'format', 'constraints', 'examples'],
    blocks: [
      { id: 's2b1', category: 'role', text: 'Tu es un responsable de formation dans la fonction publique, expert en transformation numérique.', isCorrect: true, points: 25 },
      { id: 's2b2', category: 'role', text: 'Tu es un influenceur tech sur YouTube.', isCorrect: false, points: 0 },
      { id: 's2b3', category: 'context', text: 'Notre direction de 120 agents migre vers de nouveaux outils collaboratifs numériques. Les niveaux sont hétérogènes : 30% débutants, 50% intermédiaires, 20% avancés. Budget : 15 000€. Délai : 3 mois.', isCorrect: true, points: 25 },
      { id: 's2b4', category: 'context', text: 'Apple vient de lancer un nouveau MacBook Pro.', isCorrect: false, points: 0 },
      { id: 's2b5', category: 'instruction', text: 'Propose un plan de formation structuré couvrant les 3 outils, adapté aux 3 niveaux, avec un calendrier de déploiement sur 3 mois.', isCorrect: true, points: 25 },
      { id: 's2b6', category: 'instruction', text: 'Fais un plan de formation.', isCorrect: false, points: 0 },
      { id: 's2b7', category: 'format', text: 'Tableau structuré avec colonnes : Module, Public cible, Durée, Modalité (présentiel/distanciel), Date prévisionnelle. Suivi d\'un paragraphe sur les indicateurs de réussite.', isCorrect: true, points: 20 },
      { id: 's2b8', category: 'constraints', text: 'Respecter le budget de 15 000€. Privilégier les formations en petits groupes de 15 personnes maximum. Prévoir des créneaux compatibles avec la continuité de service.', isCorrect: true, points: 18 },
      { id: 's2b9', category: 'examples', text: 'Exemple de module : "Module 1 – Prise en main de la suite bureautique en ligne – Public : débutants – 2h en présentiel – Semaine 2"', isCorrect: true, points: 15 },
      { id: 's2b10', category: 'examples', text: 'Exemple : "Apprendre à coder en Python en 24h"', isCorrect: false, points: 0 }
    ],
    simulatedResponse: `PLAN DE FORMATION AUX OUTILS NUMÉRIQUES COLLABORATIFS

| Module | Public | Durée | Modalité | Période |
|--------|--------|-------|----------|---------|
| Prise en main suite bureautique | Débutants (36 agents) | 3h | Présentiel | Mois 1, S1-S2 |
| Suite bureautique avancée | Intermédiaires (60 agents) | 2h | Distanciel | Mois 1, S3-S4 |
| Messagerie instantanée - bases | Débutants | 2h | Présentiel | Mois 2, S1 |
| Messagerie instantanée - usages pro | Tous niveaux | 1h30 | Distanciel | Mois 2, S2 |
| Visioconférence - animer une réunion | Intermédiaires + Avancés | 2h | Présentiel | Mois 2, S3 |
| Ateliers pratiques transversaux | Avancés (24 agents - tuteurs) | 3h | Présentiel | Mois 3, S1 |
| Sessions de tutorat par les pairs | Tous niveaux | 1h/semaine | Présentiel | Mois 3 |

INDICATEURS DE RÉUSSITE :
- Taux de participation : objectif 90%
- Score de satisfaction post-formation : objectif 4/5
- Taux d'adoption des outils à M+3 : objectif 80%`
  },

  {
    id: 'scenario3',
    phase: 'practice',
    title: 'Communication interne sur un changement de politique',
    description: 'La direction générale a décidé de passer à la semaine de 4 jours en expérimentation sur 6 mois. Vous devez rédiger une communication interne pour annoncer cette expérimentation.',
    slots: ['role', 'context', 'instruction', 'format', 'constraints'],
    blocks: [
      { id: 's3b1', category: 'role', text: 'Tu es chargé(e) de communication interne dans une administration publique.', isCorrect: true, points: 30 },
      { id: 's3b2', category: 'role', text: 'Tu es un journaliste d\'investigation.', isCorrect: false, points: 0 },
      { id: 's3b3', category: 'context', text: 'La direction générale lance une expérimentation de la semaine de 4 jours (lundi-jeudi, 8h30-18h) pour 6 mois à partir d\'octobre 2026. Participation volontaire. Les services d\'accueil du public maintiendront une permanence le vendredi.', isCorrect: true, points: 30 },
      { id: 's3b4', category: 'context', text: 'Le gouvernement a annoncé une réforme des retraites.', isCorrect: false, points: 0 },
      { id: 's3b5', category: 'instruction', text: 'Rédige une communication interne engageante qui présente l\'expérimentation, ses modalités pratiques, les conditions de participation et les bénéfices attendus.', isCorrect: true, points: 30 },
      { id: 's3b6', category: 'instruction', text: 'Écris un communiqué de presse pour les médias nationaux.', isCorrect: false, points: 0 },
      { id: 's3b7', category: 'format', text: 'Email interne avec : objet accrocheur, introduction motivante, liste des points clés en puces, encadré "Questions fréquentes" (3 questions), et mention du contact pour s\'inscrire.', isCorrect: true, points: 25 },
      { id: 's3b8', category: 'format', text: 'Présentation PowerPoint de 50 slides.', isCorrect: false, points: 0 },
      { id: 's3b9', category: 'constraints', text: 'Ton positif et motivant, sans minimiser les ajustements nécessaires. Rester transparent sur le caractère expérimental. Maximum 400 mots.', isCorrect: true, points: 20 },
      { id: 's3b10', category: 'constraints', text: 'Rédiger en anglais technique.', isCorrect: false, points: 0 }
    ],
    simulatedResponse: `Objet : 🗓️ Expérimentation semaine de 4 jours – Êtes-vous prêt(e) ?

Chers collègues,

Nous avons le plaisir de vous annoncer le lancement d'une expérimentation inédite : la semaine de 4 jours, du lundi au jeudi, à partir du 1er octobre 2026 et pour une durée de 6 mois.

📌 CE QUI CHANGE :
• Journées de travail : lundi au jeudi, de 8h30 à 18h00
• Le vendredi devient un jour non travaillé pour les volontaires
• Les services d'accueil du public maintiennent une permanence le vendredi par roulement

📌 QUI PEUT PARTICIPER ?
• Tous les agents volontaires, sous réserve de validation par le responsable de service
• Inscription avant le 15 septembre 2026

📌 POURQUOI CETTE EXPÉRIMENTATION ?
• Améliorer l'équilibre vie professionnelle / vie personnelle
• Réduire l'empreinte carbone (moins de trajets domicile-travail)
• Évaluer l'impact sur la productivité et le bien-être

❓ QUESTIONS FRÉQUENTES
Q : Mon temps de travail hebdomadaire change-t-il ? R : Non, il reste identique, réparti sur 4 jours.
Q : Puis-je revenir à la semaine de 5 jours ? R : Oui, à tout moment avec un préavis de 2 semaines.
Q : Et si mon service ne peut pas participer ? R : Un aménagement spécifique sera étudié.

📩 Pour vous inscrire ou poser vos questions : semaine4jours@direction.gouv.fr

L'avenir du travail se construit ensemble !`
  },

  {
    id: 'scenario4',
    phase: 'practice',
    title: 'Analyse comparative de prestataires',
    description: 'Votre service doit choisir entre 3 prestataires pour la refonte du site internet de votre administration. Vous devez produire une analyse comparative pour aider à la décision.',
    slots: ['role', 'context', 'instruction', 'format', 'constraints'],
    blocks: [
      { id: 's4b1', category: 'role', text: 'Tu es un analyste au sein de la direction des systèmes d\'information d\'une administration publique.', isCorrect: true, points: 30 },
      { id: 's4b2', category: 'role', text: 'Tu es un développeur web freelance qui cherche des clients.', isCorrect: false, points: 0 },
      { id: 's4b3', category: 'context', text: 'Trois prestataires ont répondu à l\'appel d\'offres pour la refonte du site : TechGouv (85 000€, 6 mois, spécialiste secteur public), WebAgency (62 000€, 4 mois, start-up innovante), DigiService (78 000€, 5 mois, certifié RGAA). Budget max : 90 000€. Critères : accessibilité, délai, prix, références secteur public.', isCorrect: true, points: 30 },
      { id: 's4b4', category: 'context', text: 'L\'intelligence artificielle révolutionne le développement web.', isCorrect: false, points: 0 },
      { id: 's4b5', category: 'instruction', text: 'Produis une analyse comparative des 3 prestataires selon les critères définis, avec une recommandation argumentée pour la commission de choix.', isCorrect: true, points: 30 },
      { id: 's4b6', category: 'instruction', text: 'Dis-moi lequel est le meilleur.', isCorrect: false, points: 0 },
      { id: 's4b7', category: 'format', text: 'Tableau comparatif multicritères avec notation sur 5, suivi d\'une synthèse en 3 paragraphes et d\'une recommandation finale.', isCorrect: true, points: 25 },
      { id: 's4b8', category: 'format', text: 'Un simple classement du meilleur au pire.', isCorrect: false, points: 0 },
      { id: 's4b9', category: 'constraints', text: 'Rester objectif et factuel. Justifier chaque notation. L\'accessibilité numérique (RGAA) doit être un critère prioritaire conformément à la réglementation.', isCorrect: true, points: 20 },
      { id: 's4b10', category: 'constraints', text: 'Choisir le moins cher dans tous les cas.', isCorrect: false, points: 0 }
    ],
    simulatedResponse: `ANALYSE COMPARATIVE – Refonte du site internet

| Critère (pondération) | TechGouv | WebAgency | DigiService |
|----------------------|----------|-----------|-------------|
| Accessibilité RGAA (30%) | ⭐⭐⭐⭐ 4/5 | ⭐⭐⭐ 3/5 | ⭐⭐⭐⭐⭐ 5/5 |
| Délai de livraison (25%) | ⭐⭐⭐ 3/5 | ⭐⭐⭐⭐⭐ 5/5 | ⭐⭐⭐⭐ 4/5 |
| Prix (25%) | ⭐⭐⭐ 3/5 | ⭐⭐⭐⭐⭐ 5/5 | ⭐⭐⭐⭐ 4/5 |
| Références secteur public (20%) | ⭐⭐⭐⭐⭐ 5/5 | ⭐⭐ 2/5 | ⭐⭐⭐⭐ 4/5 |
| **Score pondéré** | **3,7/5** | **3,8/5** | **4,3/5** |

SYNTHÈSE :
DigiService se distingue par sa certification RGAA, critère réglementaire prioritaire, et offre un bon équilibre entre prix et qualité. TechGouv possède la meilleure expérience du secteur public mais son délai et son prix sont les plus élevés. WebAgency propose le tarif et le délai les plus avantageux, mais ses lacunes en accessibilité et en références secteur public constituent un risque.

RECOMMANDATION :
Nous recommandons DigiService (78 000€, 5 mois) qui obtient le meilleur score pondéré et répond pleinement à l'exigence d'accessibilité RGAA.`
  },

  // --- CONSTRUCTION LIBRE (scénario 5) ---
  {
    id: 'free_build',
    phase: 'free',
    title: 'Construction libre',
    description: 'Choisissez l\'un des contextes ci-dessous et rédigez votre prompt complet dans la zone de texte. Le système analysera en temps réel la qualité de votre prompt.',
    freePrompts: [
      'Vous devez préparer un compte-rendu de réunion de service pour votre directeur.',
      'Vous devez rédiger une fiche de poste pour recruter un chargé de mission numérique.',
      'Vous devez créer un guide d\'accueil pour les nouveaux agents de votre service.'
    ]
  }
];

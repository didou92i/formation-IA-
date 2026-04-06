/* ============================================
   Formation IA - Utilitaires Partagés
   ============================================ */

// --- LocalStorage Helpers ---
const Storage = {
  get(key, defaultValue = null) {
    try {
      const val = localStorage.getItem(`formationIA_${key}`);
      return val ? JSON.parse(val) : defaultValue;
    } catch { return defaultValue; }
  },
  set(key, value) {
    try { localStorage.setItem(`formationIA_${key}`, JSON.stringify(value)); } catch {}
  },
  remove(key) {
    try { localStorage.removeItem(`formationIA_${key}`); } catch {}
  },
  resetAll() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('formationIA_'));
    keys.forEach(k => localStorage.removeItem(k));
  }
};

// --- Badge System ---
const Badges = {
  definitions: {
    premier_pas: { name: 'Premier Pas', icon: '🎯', description: 'Compléter le tutoriel de l\'Atelier 1' },
    architecte_junior: { name: 'Architecte Junior', icon: '🏗️', description: 'Obtenir 500+ pts à l\'Atelier 1' },
    architecte_senior: { name: 'Architecte Senior', icon: '🏛️', description: 'Obtenir 900+ pts à l\'Atelier 1' },
    chasseur_bugs: { name: 'Chasseur de Bugs', icon: '🐛', description: 'Identifier tous les bugs correctement dans l\'Atelier 2' },
    prompt_parfait: { name: 'Prompt Parfait', icon: '✨', description: 'Score qualité 100% sur une réécriture' },
    eclair: { name: 'Éclair', icon: '⚡', description: '7/8 ou mieux au Speed Round' },
    stratege: { name: 'Stratège', icon: '🧠', description: 'Compléter une mission de l\'Atelier 3' },
    maitre_prompt: { name: 'Maître du Prompt', icon: '👑', description: 'Obtenir 2500+ pts au total' }
  },

  getEarned() {
    return Storage.get('badges', []);
  },

  earn(badgeId) {
    const earned = this.getEarned();
    if (!earned.includes(badgeId)) {
      earned.push(badgeId);
      Storage.set('badges', earned);
      Toast.show(`Badge débloqué : ${this.definitions[badgeId]?.icon} ${this.definitions[badgeId]?.name}`, 'success');
      return true;
    }
    return false;
  },

  has(badgeId) {
    return this.getEarned().includes(badgeId);
  }
};

// --- Scoring ---
const Scoring = {
  getWorkshopScore(workshopNum) {
    return Storage.get(`workshop${workshopNum}_score`, 0);
  },

  setWorkshopScore(workshopNum, score) {
    Storage.set(`workshop${workshopNum}_score`, Math.min(score, 1000));
    this.checkMasterBadge();
  },

  addWorkshopScore(workshopNum, points) {
    const current = this.getWorkshopScore(workshopNum);
    this.setWorkshopScore(workshopNum, current + points);
  },

  getTotalScore() {
    return this.getWorkshopScore(1) + this.getWorkshopScore(2) + this.getWorkshopScore(3);
  },

  checkMasterBadge() {
    if (this.getTotalScore() >= 2500) {
      Badges.earn('maitre_prompt');
    }
  }
};

// --- Prompt Quality Analyzer ---
const PromptAnalyzer = {
  checks: {
    role: {
      label: 'Rôle',
      regex: /tu es|agis comme|en tant que|r[oô]le de|vous [eê]tes/i,
      weight: 20
    },
    context: {
      label: 'Contexte',
      test(text) { return /contexte|situation|dans le cadre|actuellement|notre service|notre direction/i.test(text) && text.length > 80; },
      weight: 20
    },
    instruction: {
      label: 'Instruction',
      regex: /r[eé]dige|[eé]cris|analyse|propose|g[eé]n[eè]re|cr[eé]e|explique|liste|compare|r[eé]sume|synth[eé]tise/i,
      weight: 20
    },
    format: {
      label: 'Format',
      regex: /sous forme de|en \d+ points|tableau|liste|paragraphe|structur[eé]|bullet|puce|markdown|plan/i,
      weight: 15
    },
    constraints: {
      label: 'Contraintes',
      regex: /maximum|minimum|ne pas|[eé]vite|limite|ton .*(formel|professionnel|neutre)|environ \d+|pas plus de/i,
      weight: 10
    },
    examples: {
      label: 'Exemples',
      regex: /exemple|par exemple|comme ceci|voici un mod[eè]le|illustr/i,
      weight: 8
    },
    chainOfThought: {
      label: 'Chaîne de pensée',
      regex: /d'abord|ensuite|puis|enfin|[eé]tape|premi[eè]rement|deuxi[eè]mement/i,
      weight: 7
    }
  },

  analyze(text) {
    const results = {};
    let totalScore = 0;
    let maxScore = 0;

    for (const [key, check] of Object.entries(this.checks)) {
      let passed = false;
      if (check.test) {
        passed = check.test(text);
      } else if (check.regex) {
        passed = check.regex.test(text);
      }
      results[key] = { passed, label: check.label, weight: check.weight };
      if (passed) totalScore += check.weight;
      maxScore += check.weight;
    }

    return {
      results,
      score: Math.round((totalScore / maxScore) * 100),
      totalPoints: totalScore,
      maxPoints: maxScore
    };
  },

  getQualityLevel(score) {
    if (score >= 85) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 35) return 'medium';
    return 'low';
  },

  getOutputTier(score) {
    if (score >= 70) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  }
};

// --- Toast Notifications ---
const Toast = {
  init() {
    if (!document.querySelector('.toast-container')) {
      const container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  },

  show(message, type = 'info', duration = 3000) {
    this.init();
    const container = document.querySelector('.toast-container');
    const toast = document.createElement('div');

    const colors = {
      success: 'bg-emerald-500',
      error: 'bg-red-500',
      info: 'bg-indigo-500',
      warning: 'bg-amber-500'
    };

    const icons = {
      success: '✓',
      error: '✗',
      info: 'ℹ',
      warning: '⚠'
    };

    toast.className = `toast flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white ${colors[type] || colors.info}`;
    toast.innerHTML = `<span class="text-lg font-bold">${icons[type] || icons.info}</span><span class="text-sm font-medium">${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('hiding');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

// --- Confetti ---
const Confetti = {
  launch(count = 50) {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = Math.random() * 2 + 's';
      piece.style.animationDuration = (2 + Math.random() * 2) + 's';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      piece.style.width = (6 + Math.random() * 8) + 'px';
      piece.style.height = (6 + Math.random() * 8) + 'px';
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 5000);
    }
  }
};

// --- Modal ---
const Modal = {
  show(contentHtml, options = {}) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-content bg-white rounded-2xl shadow-2xl p-6 mx-4 w-full ${options.maxWidth || 'max-w-2xl'}">
        ${options.showClose !== false ? '<button class="modal-close absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl">&times;</button>' : ''}
        <div class="relative">${contentHtml}</div>
      </div>
    `;

    if (options.showClose !== false) {
      backdrop.querySelector('.modal-close')?.addEventListener('click', () => this.close(backdrop));
    }
    if (options.closeOnBackdrop !== false) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) this.close(backdrop);
      });
    }

    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';
    return backdrop;
  },

  close(backdrop) {
    if (!backdrop) backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.style.opacity = '0';
      setTimeout(() => {
        backdrop.remove();
        if (!document.querySelector('.modal-backdrop')) {
          document.body.style.overflow = '';
        }
      }, 200);
    }
  }
};

// --- Progress Helpers ---
const Progress = {
  getWorkshopProgress(workshopNum) {
    return Storage.get(`workshop${workshopNum}_progress`, { completed: false, percentage: 0 });
  },

  setWorkshopProgress(workshopNum, data) {
    Storage.set(`workshop${workshopNum}_progress`, data);
  },

  getGlobalPercentage() {
    let total = 0;
    for (let i = 1; i <= 3; i++) {
      total += this.getWorkshopProgress(i).percentage || 0;
    }
    return Math.round(total / 3);
  }
};

// --- Shared Header ---
function renderHeader(currentWorkshop = null) {
  const header = document.createElement('header');
  header.className = 'bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50';
  header.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
      <a href="../index.html" class="flex items-center gap-3 text-gray-800 hover:text-indigo-600 transition-colors">
        <svg class="w-8 h-8 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
        <span class="font-bold text-lg">Formation IA</span>
      </a>
      <nav class="flex items-center gap-4">
        <a href="../atelier-1-prompt-architect/index.html" class="text-sm font-medium ${currentWorkshop === 1 ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'} transition-colors">Atelier 1</a>
        <a href="../atelier-2-prompt-debugger/index.html" class="text-sm font-medium ${currentWorkshop === 2 ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'} transition-colors">Atelier 2</a>
        <a href="../atelier-3-prompt-strategist/index.html" class="text-sm font-medium ${currentWorkshop === 3 ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'} transition-colors">Atelier 3</a>
        <div class="ml-2 pl-4 border-l border-gray-200">
          <span class="text-sm font-bold text-indigo-600">${Scoring.getTotalScore()}</span>
          <span class="text-xs text-gray-400"> pts</span>
        </div>
      </nav>
    </div>
  `;
  document.body.prepend(header);
}

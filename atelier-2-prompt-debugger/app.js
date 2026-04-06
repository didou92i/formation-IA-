/* ============================================
   Atelier 2 - Le Débogueur de Prompts
   Logique interactive
   ============================================ */

(function() {
  renderHeader(2);

  const diagnosticChallenges = CHALLENGES.filter(c => c.phase === 'diagnostic');
  const speedChallenges = CHALLENGES.filter(c => c.phase === 'speed');

  let state = {
    score: Scoring.getWorkshopScore(2),
    phase: 'diagnostic', // diagnostic, rewrite, speed, complete
    currentChallengeIndex: 0,
    selectedTags: [],
    diagnosticValidated: false,
    speedIndex: 0,
    speedCorrect: 0,
    speedTimer: null,
    speedTimeLeft: 15,
    allBugsCorrect: true
  };

  const content = document.getElementById('workshop-content');
  const scoreEl = document.getElementById('current-score');
  const phaseLabel = document.getElementById('phase-label');

  function updateScore() {
    scoreEl.textContent = state.score;
  }

  function updatePhaseLabel() {
    const labels = { diagnostic: 'Phase 1 : Diagnostic', rewrite: 'Phase 2 : Correction', speed: 'Phase 3 : Speed Round', complete: 'Terminé !' };
    phaseLabel.textContent = labels[state.phase] || '';
  }

  // =====================
  // PHASE 1: DIAGNOSTIC
  // =====================
  function renderDiagnostic() {
    const challenge = diagnosticChallenges[state.currentChallengeIndex];
    state.selectedTags = [];
    state.diagnosticValidated = false;

    content.innerHTML = `
      <div class="animate-fade-in">
        <!-- Challenge header -->
        <div class="flex items-center gap-3 mb-4">
          <span class="text-xs font-bold text-gray-400">${state.currentChallengeIndex + 1}/${diagnosticChallenges.length}</span>
          <h2 class="font-bold text-lg text-gray-900">${challenge.title}</h2>
          <span class="text-xs px-2 py-0.5 rounded-full ${challenge.difficulty === 1 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}">
            ${'★'.repeat(challenge.difficulty)}${'☆'.repeat(3 - challenge.difficulty)}
          </span>
        </div>

        <!-- Split screen -->
        <div class="grid lg:grid-cols-2 gap-4 mb-6">
          <!-- Flawed prompt -->
          <div class="bg-gray-900 rounded-xl p-5">
            <div class="flex items-center gap-2 mb-3">
              <span class="w-3 h-3 rounded-full bg-red-500"></span>
              <span class="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span class="w-3 h-3 rounded-full bg-green-500"></span>
              <span class="text-xs text-gray-500 ml-2 font-mono">prompt_soumis.txt</span>
            </div>
            <div class="text-amber-300 font-mono text-sm leading-relaxed">${challenge.flawedPrompt}</div>
          </div>

          <!-- Bad output -->
          <div class="bg-gray-800 rounded-xl p-5">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-6 h-6 bg-red-500/20 rounded-full flex items-center justify-center">
                <span class="text-red-400 text-xs">✗</span>
              </div>
              <span class="text-xs text-gray-400 font-mono">sortie_ia.txt</span>
            </div>
            <pre class="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">${challenge.badOutput}</pre>
          </div>
        </div>

        <!-- Bug tags -->
        <div class="bg-white rounded-xl border p-5 mb-4">
          <h3 class="font-semibold text-gray-800 mb-3">Identifiez les problèmes de ce prompt :</h3>
          <div class="flex flex-wrap gap-2" id="bug-tags">
            ${Object.entries(BUG_TAGS).map(([key, tag]) => `
              <button class="bug-tag px-4 py-2 rounded-lg border-2 ${tag.color} text-sm font-medium flex items-center gap-2"
                      data-tag="${key}">
                <span>${tag.icon}</span> ${tag.label}
              </button>
            `).join('')}
          </div>
        </div>

        <button id="btn-validate-diag" class="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg disabled:opacity-40" disabled>
          Valider mon diagnostic
        </button>

        <div id="diagnostic-result"></div>
      </div>
    `;

    // Tag selection
    document.querySelectorAll('.bug-tag').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.diagnosticValidated) return;
        const tag = btn.dataset.tag;
        if (state.selectedTags.includes(tag)) {
          state.selectedTags = state.selectedTags.filter(t => t !== tag);
          btn.classList.remove('selected', 'ring-2', 'ring-offset-2', 'ring-amber-400');
        } else {
          state.selectedTags.push(tag);
          btn.classList.add('selected', 'ring-2', 'ring-offset-2', 'ring-amber-400');
        }
        document.getElementById('btn-validate-diag').disabled = state.selectedTags.length === 0;
      });
    });

    document.getElementById('btn-validate-diag').addEventListener('click', () => validateDiagnostic(challenge));
  }

  function validateDiagnostic(challenge) {
    state.diagnosticValidated = true;
    let correctCount = 0;
    let wrongCount = 0;

    document.querySelectorAll('.bug-tag').forEach(btn => {
      const tag = btn.dataset.tag;
      const isCorrect = challenge.correctTags.includes(tag);
      const isSelected = state.selectedTags.includes(tag);

      if (isSelected && isCorrect) {
        btn.classList.add('correct');
        correctCount++;
      } else if (isSelected && !isCorrect) {
        btn.classList.add('incorrect');
        wrongCount++;
      } else if (!isSelected && isCorrect) {
        btn.style.outline = '3px dashed #10b981';
        btn.style.outlineOffset = '2px';
      }
      btn.style.pointerEvents = 'none';
    });

    const totalCorrectTags = challenge.correctTags.length;
    const points = Math.max(0, Math.round((correctCount / totalCorrectTags) * 50) - (wrongCount * 10));
    state.score += points;
    Scoring.setWorkshopScore(2, state.score);
    updateScore();

    if (correctCount < totalCorrectTags) state.allBugsCorrect = false;

    const resultEl = document.getElementById('diagnostic-result');
    resultEl.innerHTML = `
      <div class="mt-4 animate-slide-in-up">
        <div class="bg-white rounded-xl border p-5 mb-4">
          <div class="flex items-center justify-between mb-2">
            <span class="font-bold text-gray-800">Diagnostic</span>
            <span class="font-bold ${correctCount === totalCorrectTags && wrongCount === 0 ? 'text-emerald-600' : 'text-amber-600'}">
              ${correctCount}/${totalCorrectTags} bugs trouvés — +${points} pts
            </span>
          </div>
          <p class="text-sm text-gray-600">${challenge.explanation}</p>
        </div>

        <button id="btn-to-rewrite" class="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg">
          Passer à la correction →
        </button>
      </div>
    `;

    document.getElementById('btn-validate-diag').style.display = 'none';
    document.getElementById('btn-to-rewrite').addEventListener('click', () => renderRewrite(challenge));
  }

  // =====================
  // PHASE 2: REWRITE
  // =====================
  function renderRewrite(challenge) {
    state.phase = 'rewrite';
    updatePhaseLabel();

    content.innerHTML = `
      <div class="animate-fade-in">
        <div class="flex items-center gap-3 mb-4">
          <span class="text-xs font-bold text-gray-400">${state.currentChallengeIndex + 1}/${diagnosticChallenges.length}</span>
          <h2 class="font-bold text-lg text-gray-900">${challenge.title} — Correction</h2>
        </div>

        <div class="grid lg:grid-cols-2 gap-6">
          <!-- Original prompt reminder -->
          <div>
            <h3 class="text-sm font-semibold text-gray-500 mb-2">Prompt original (défaillant)</h3>
            <div class="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
              <p class="text-sm text-red-800 font-mono">${challenge.flawedPrompt}</p>
            </div>

            <h3 class="text-sm font-semibold text-gray-500 mb-2">Réécrivez le prompt :</h3>
            <textarea id="rewrite-input"
              class="w-full h-48 p-4 border-2 border-gray-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none resize-none transition-all"
              placeholder="Réécrivez un prompt amélioré ici..."></textarea>
            <div class="flex justify-between mt-2">
              <span class="text-xs text-gray-400" id="rewrite-chars">0 caractères</span>
              <button id="btn-validate-rewrite" class="px-6 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-sm transition-all">
                Soumettre ma correction
              </button>
            </div>
          </div>

          <!-- Real-time quality meter -->
          <div>
            <h3 class="text-sm font-semibold text-gray-500 mb-2">Indicateur de qualité</h3>
            <div class="bg-white rounded-xl border p-4 space-y-3" id="quality-panel">
              ${Object.entries(PromptAnalyzer.checks).map(([key, check]) => `
                <div class="flex items-center gap-3">
                  <div class="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center text-xs transition-all" id="rw-check-${key}"></div>
                  <span class="text-sm text-gray-600">${check.label}</span>
                  <span class="text-xs text-gray-400 ml-auto">${check.weight} pts</span>
                </div>
              `).join('')}
              <hr class="border-gray-100">
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="font-semibold text-gray-700">Qualité</span>
                  <span class="font-bold" id="rw-quality-score">0%</span>
                </div>
                <div class="quality-meter">
                  <div class="quality-meter-fill level-low" id="rw-quality-fill" style="width: 0%"></div>
                </div>
              </div>
            </div>

            <!-- Show ideal after validation -->
            <div id="ideal-section" class="hidden mt-4"></div>
          </div>
        </div>
      </div>
    `;

    const textarea = document.getElementById('rewrite-input');

    textarea.addEventListener('input', () => {
      document.getElementById('rewrite-chars').textContent = textarea.value.length + ' caractères';
      const analysis = PromptAnalyzer.analyze(textarea.value);
      updateQualityMeter(analysis, 'rw-');
    });

    document.getElementById('btn-validate-rewrite').addEventListener('click', () => {
      const text = textarea.value.trim();
      if (text.length < 30) {
        Toast.show('Votre prompt est trop court.', 'warning');
        return;
      }
      validateRewrite(challenge, text);
    });
  }

  function updateQualityMeter(analysis, prefix) {
    Object.entries(analysis.results).forEach(([key, result]) => {
      const el = document.getElementById(`${prefix}check-${key}`);
      if (!el) return;
      if (result.passed) {
        el.className = 'w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs transition-all';
        el.textContent = '✓';
      } else {
        el.className = 'w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center text-xs transition-all';
        el.textContent = '';
      }
    });

    document.getElementById(`${prefix}quality-score`).textContent = analysis.score + '%';
    const fill = document.getElementById(`${prefix}quality-fill`);
    fill.style.width = analysis.score + '%';
    fill.className = `quality-meter-fill level-${PromptAnalyzer.getQualityLevel(analysis.score)}`;
  }

  function validateRewrite(challenge, text) {
    const analysis = PromptAnalyzer.analyze(text);
    const points = Math.round(analysis.score * 0.6); // Max ~60 pts per rewrite
    state.score += points;
    Scoring.setWorkshopScore(2, state.score);
    updateScore();

    if (analysis.score >= 95) Badges.earn('prompt_parfait');

    // Show ideal solution
    const idealSection = document.getElementById('ideal-section');
    idealSection.classList.remove('hidden');
    idealSection.innerHTML = `
      <div class="animate-slide-in-up">
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
          <div class="flex items-center justify-between mb-2">
            <h4 class="font-bold text-emerald-800 text-sm">Votre score : ${analysis.score}%</h4>
            <span class="font-bold text-emerald-600">+${points} pts</span>
          </div>
        </div>
        <div class="bg-white border rounded-xl p-4 mb-4">
          <h4 class="font-bold text-gray-800 text-sm mb-2">Solution experte :</h4>
          <p class="text-sm text-gray-600 font-mono bg-gray-50 p-3 rounded-lg">${challenge.idealRewrite}</p>
        </div>
        <div class="bg-gray-900 rounded-xl p-4">
          <div class="flex items-center gap-2 mb-2">
            <div class="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center">
              <span class="text-emerald-400 text-xs">✓</span>
            </div>
            <span class="text-xs text-gray-400">Sortie IA améliorée</span>
          </div>
          <pre class="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">${challenge.goodOutput}</pre>
        </div>
        <button id="btn-next-challenge" class="mt-4 w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg">
          ${state.currentChallengeIndex < diagnosticChallenges.length - 1 ? 'Challenge suivant →' : 'Passer au Speed Round →'}
        </button>
      </div>
    `;

    document.getElementById('rewrite-input').disabled = true;
    document.getElementById('btn-validate-rewrite').style.display = 'none';

    document.getElementById('btn-next-challenge').addEventListener('click', () => {
      state.currentChallengeIndex++;
      if (state.currentChallengeIndex < diagnosticChallenges.length) {
        state.phase = 'diagnostic';
        updatePhaseLabel();
        renderDiagnostic();
      } else {
        if (state.allBugsCorrect) Badges.earn('chasseur_bugs');
        startSpeedRound();
      }
    });
  }

  // =====================
  // PHASE 3: SPEED ROUND
  // =====================
  function startSpeedRound() {
    state.phase = 'speed';
    state.speedIndex = 0;
    state.speedCorrect = 0;
    updatePhaseLabel();

    content.innerHTML = `
      <div class="text-center py-12 animate-fade-in">
        <div class="text-6xl mb-4">⚡</div>
        <h2 class="text-3xl font-extrabold text-gray-900 mb-2">Speed Round</h2>
        <p class="text-gray-500 mb-6">8 prompts défaillants. 15 secondes par prompt.<br>Identifiez la faille principale de chacun.</p>
        <button id="btn-start-speed" class="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg text-lg">
          C'est parti !
        </button>
      </div>
    `;

    document.getElementById('btn-start-speed').addEventListener('click', renderSpeedQuestion);
  }

  function renderSpeedQuestion() {
    if (state.speedIndex >= speedChallenges.length) {
      endSpeedRound();
      return;
    }

    const challenge = speedChallenges[state.speedIndex];
    state.speedTimeLeft = 15;

    content.innerHTML = `
      <div class="animate-fade-in">
        <!-- Timer -->
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-bold text-gray-400">${state.speedIndex + 1}/${speedChallenges.length}</span>
          <div class="flex items-center gap-2">
            <svg class="w-8 h-8" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" stroke-width="3"/>
              <circle id="timer-circle" cx="18" cy="18" r="15" fill="none" stroke="#f59e0b" stroke-width="3"
                stroke-dasharray="94.25" stroke-dashoffset="0" stroke-linecap="round"
                transform="rotate(-90 18 18)" class="timer-ring"/>
            </svg>
            <span class="text-xl font-bold text-amber-600" id="timer-text">15</span>
          </div>
          <span class="text-sm font-bold text-emerald-600">${state.speedCorrect} correct${state.speedCorrect > 1 ? 's' : ''}</span>
        </div>

        <!-- Prompt -->
        <div class="bg-gray-900 rounded-xl p-5 mb-6">
          <div class="text-amber-300 font-mono text-base leading-relaxed">${challenge.flawedPrompt}</div>
        </div>

        <!-- Options -->
        <h3 class="font-semibold text-gray-800 mb-3">Quelle est la faille principale ?</h3>
        <div class="grid grid-cols-2 gap-3" id="speed-options">
          ${challenge.options.map(opt => `
            <button class="speed-option p-4 rounded-xl border-2 border-gray-200 bg-white hover:border-amber-400 hover:bg-amber-50 transition-all text-left" data-option="${opt}">
              <span class="text-lg mr-2">${BUG_TAGS[opt].icon}</span>
              <span class="font-semibold text-sm">${BUG_TAGS[opt].label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    // Timer
    const timerCircle = document.getElementById('timer-circle');
    const timerText = document.getElementById('timer-text');
    const circumference = 94.25;

    state.speedTimer = setInterval(() => {
      state.speedTimeLeft--;
      timerText.textContent = state.speedTimeLeft;
      timerCircle.style.strokeDashoffset = ((15 - state.speedTimeLeft) / 15) * circumference;

      if (state.speedTimeLeft <= 5) {
        timerCircle.style.stroke = '#ef4444';
        timerText.classList.add('text-red-500');
        timerText.classList.remove('text-amber-600');
      }

      if (state.speedTimeLeft <= 0) {
        clearInterval(state.speedTimer);
        handleSpeedAnswer(challenge, null);
      }
    }, 1000);

    // Options
    document.querySelectorAll('.speed-option').forEach(btn => {
      btn.addEventListener('click', () => {
        clearInterval(state.speedTimer);
        handleSpeedAnswer(challenge, btn.dataset.option);
      });
    });
  }

  function handleSpeedAnswer(challenge, answer) {
    const correct = answer === challenge.mainFlaw;
    if (correct) {
      state.speedCorrect++;
      const timeBonus = Math.round(state.speedTimeLeft * 2);
      const points = 20 + timeBonus;
      state.score += points;
      Toast.show(`Correct ! +${points} pts (bonus vitesse : +${timeBonus})`, 'success');
    } else {
      Toast.show(answer ? `Incorrect. La bonne réponse : ${BUG_TAGS[challenge.mainFlaw].label}` : 'Temps écoulé !', 'error');
    }

    Scoring.setWorkshopScore(2, state.score);
    updateScore();

    // Highlight correct/incorrect
    document.querySelectorAll('.speed-option').forEach(btn => {
      btn.style.pointerEvents = 'none';
      if (btn.dataset.option === challenge.mainFlaw) {
        btn.classList.add('border-emerald-500', 'bg-emerald-50');
      } else if (btn.dataset.option === answer && !correct) {
        btn.classList.add('border-red-500', 'bg-red-50');
      }
    });

    state.speedIndex++;
    setTimeout(renderSpeedQuestion, 1200);
  }

  function endSpeedRound() {
    clearInterval(state.speedTimer);

    if (state.speedCorrect >= 7) Badges.earn('eclair');

    const pct = Math.round((state.speedCorrect / speedChallenges.length) * 100);

    content.innerHTML = `
      <div class="text-center py-12 animate-fade-in">
        <div class="text-6xl mb-4">${state.speedCorrect >= 7 ? '⚡' : state.speedCorrect >= 5 ? '👍' : '💪'}</div>
        <h2 class="text-3xl font-extrabold text-gray-900 mb-2">Speed Round terminé !</h2>
        <p class="text-lg text-gray-500 mb-2">${state.speedCorrect}/${speedChallenges.length} bonnes réponses (${pct}%)</p>
        <p class="text-gray-400 mb-8">Score total de l'atelier : <span class="font-bold text-amber-600">${state.score} points</span></p>

        <button id="btn-finish" class="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg">
          Voir le bilan →
        </button>
      </div>
    `;

    document.getElementById('btn-finish').addEventListener('click', showCompletion);
  }

  // =====================
  // COMPLETION
  // =====================
  function showCompletion() {
    state.phase = 'complete';
    updatePhaseLabel();
    Progress.setWorkshopProgress(2, { percentage: 100, completed: true });
    Confetti.launch();

    content.innerHTML = `
      <div class="text-center py-12 animate-fade-in">
        <div class="text-6xl mb-4">🔍</div>
        <h2 class="text-3xl font-extrabold text-gray-900 mb-2">Atelier terminé !</h2>
        <p class="text-lg text-gray-500 mb-6">Vous avez obtenu <span class="font-bold text-amber-600">${state.score} points</span></p>

        <div class="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h3 class="font-bold text-gray-800 mb-4">Compétences travaillées</h3>
          <div class="space-y-2 text-left">
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Identification des anti-patterns de prompting</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Analyse critique de la qualité d'un prompt</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Réécriture et amélioration de prompts</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Diagnostic rapide sous pression</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Compréhension cause-effet prompt/sortie</span></div>
          </div>
        </div>

        <div class="flex justify-center gap-4">
          <a href="../index.html" class="px-6 py-3 rounded-xl font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all">Retour à l'accueil</a>
          <a href="../atelier-3-prompt-strategist/index.html" class="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg">
            Atelier 3 : Le Stratège →
          </a>
        </div>
      </div>
    `;
  }

  // --- INIT ---
  updateScore();
  updatePhaseLabel();
  renderDiagnostic();
})();

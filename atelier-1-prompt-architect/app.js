/* ============================================
   Atelier 1 - L'Architecte du Prompt
   Logique interactive
   ============================================ */

(function() {
  renderHeader(1);

  let state = {
    currentScenarioIndex: 0,
    score: Scoring.getWorkshopScore(1),
    phase: 'tutorial',
    droppedBlocks: {},
    selectedFreePrompt: 0
  };

  const content = document.getElementById('workshop-content');
  const scoreEl = document.getElementById('current-score');
  const phaseLabel = document.getElementById('phase-label');

  function updateScore() {
    scoreEl.textContent = state.score;
  }

  function updatePhaseLabel() {
    const labels = { tutorial: 'Tutoriel guidé', practice: 'Pratique', free: 'Construction libre', complete: 'Terminé !' };
    phaseLabel.textContent = labels[state.phase] || '';
  }

  // --- RENDER SCENARIO (Tutorial & Practice) ---
  function renderScenario(scenario) {
    state.droppedBlocks = {};
    const isTutorial = scenario.phase === 'tutorial';
    const shuffledBlocks = [...scenario.blocks].sort(() => Math.random() - 0.5);

    content.innerHTML = `
      <div class="animate-fade-in">
        <!-- Scenario Card -->
        <div class="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-5 mb-6">
          <h2 class="font-bold text-lg text-gray-900 mb-2">${scenario.title}</h2>
          <p class="text-sm text-gray-600">${scenario.description}</p>
        </div>

        <div class="grid lg:grid-cols-5 gap-6">
          <!-- Block Palette (left) -->
          <div class="lg:col-span-2">
            <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Blocs disponibles</h3>
            <div class="space-y-2" id="block-palette">
              ${shuffledBlocks.map(block => `
                <div class="draggable-block p-3 rounded-lg border-2 ${CATEGORIES[block.category].color} text-sm font-medium cursor-grab select-none"
                     draggable="true" data-block-id="${block.id}" data-category="${block.category}">
                  <span class="mr-1">${CATEGORIES[block.category].icon}</span>
                  <span class="text-xs font-bold uppercase mr-2">${CATEGORIES[block.category].label}</span>
                  <span class="font-normal">${block.text}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Construction Zone (right) -->
          <div class="lg:col-span-3">
            <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Zone de construction</h3>
            <div class="space-y-3" id="construction-zone">
              ${scenario.slots.map(slot => `
                <div class="drop-zone border-2 border-dashed border-gray-300 rounded-xl p-4 bg-white min-h-[70px] relative"
                     data-slot="${slot}" id="slot-${slot}">
                  <div class="slot-label text-xs font-bold uppercase text-gray-400 mb-1 flex items-center gap-1">
                    ${CATEGORIES[slot].icon} ${CATEGORIES[slot].label}
                    ${isTutorial && scenario.tooltips?.[slot] ? `<span class="tooltip-trigger ml-1 w-4 h-4 bg-blue-100 text-blue-500 rounded-full inline-flex items-center justify-center text-xs cursor-help" title="${scenario.tooltips[slot]}">?</span>` : ''}
                  </div>
                  <div class="slot-content text-sm text-gray-400 italic">Glissez un bloc ici...</div>
                </div>
              `).join('')}
            </div>

            <button id="btn-validate" class="mt-6 w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg hover:shadow-xl disabled:opacity-40 disabled:cursor-not-allowed" disabled>
              Construire le prompt
            </button>
          </div>
        </div>
      </div>
    `;

    initDragDrop(scenario);
    initTooltips();
  }

  // --- DRAG & DROP ---
  function initDragDrop(scenario) {
    const palette = document.getElementById('block-palette');
    const constructionZone = document.getElementById('construction-zone');
    const validateBtn = document.getElementById('btn-validate');

    // Drag start
    palette.addEventListener('dragstart', (e) => {
      const block = e.target.closest('.draggable-block');
      if (!block) return;
      block.classList.add('dragging');
      e.dataTransfer.setData('text/plain', block.dataset.blockId);
      e.dataTransfer.effectAllowed = 'move';
    });

    palette.addEventListener('dragend', (e) => {
      const block = e.target.closest('.draggable-block');
      if (block) block.classList.remove('dragging');
    });

    // Drop zones
    constructionZone.querySelectorAll('.drop-zone').forEach(zone => {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.classList.add('drag-over');
      });

      zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');

        const blockId = e.dataTransfer.getData('text/plain');
        const blockData = scenario.blocks.find(b => b.id === blockId);
        if (!blockData) return;

        const slotCategory = zone.dataset.slot;
        if (blockData.category !== slotCategory) {
          Toast.show('Ce bloc ne correspond pas à cette catégorie !', 'warning');
          zone.classList.add('animate-shake');
          setTimeout(() => zone.classList.remove('animate-shake'), 400);
          return;
        }

        // Remove previous block from this slot
        if (state.droppedBlocks[slotCategory]) {
          const prevBlockId = state.droppedBlocks[slotCategory];
          const prevEl = document.querySelector(`.draggable-block[data-block-id="${prevBlockId}"].hidden-in-palette`);
          if (prevEl) {
            prevEl.classList.remove('hidden-in-palette', 'opacity-30', 'pointer-events-none');
          }
        }

        // Place block
        state.droppedBlocks[slotCategory] = blockId;

        // Hide from palette
        const blockEl = palette.querySelector(`.draggable-block[data-block-id="${blockId}"]`);
        if (blockEl) {
          blockEl.classList.add('hidden-in-palette', 'opacity-30', 'pointer-events-none');
          blockEl.setAttribute('draggable', 'false');
        }

        // Show in zone
        zone.querySelector('.slot-content').innerHTML = `
          <div class="animate-bounce-in p-2 rounded-lg ${CATEGORIES[blockData.category].color} text-sm">
            ${CATEGORIES[blockData.category].icon} ${blockData.text}
          </div>
        `;

        // Check if all required slots are filled
        const allFilled = scenario.slots.every(s => state.droppedBlocks[s]);
        validateBtn.disabled = !allFilled;

        if (allFilled) {
          validateBtn.classList.add('animate-pulse-glow');
        }
      });

      // Click to remove from zone
      zone.addEventListener('click', (e) => {
        if (e.target.closest('.slot-label') || e.target.closest('.tooltip-trigger')) return;
        const slotCategory = zone.dataset.slot;
        const blockId = state.droppedBlocks[slotCategory];
        if (!blockId) return;

        delete state.droppedBlocks[slotCategory];
        zone.querySelector('.slot-content').innerHTML = '<span class="text-sm text-gray-400 italic">Glissez un bloc ici...</span>';

        const blockEl = palette.querySelector(`.draggable-block[data-block-id="${blockId}"]`);
        if (blockEl) {
          blockEl.classList.remove('hidden-in-palette', 'opacity-30', 'pointer-events-none');
          blockEl.setAttribute('draggable', 'true');
        }

        validateBtn.disabled = true;
        validateBtn.classList.remove('animate-pulse-glow');
      });
    });

    // Validate button
    validateBtn.addEventListener('click', () => validateScenario(scenario));
  }

  function initTooltips() {
    document.querySelectorAll('.tooltip-trigger').forEach(trigger => {
      trigger.addEventListener('mouseenter', (e) => {
        const tip = document.createElement('div');
        tip.className = 'absolute z-50 bg-gray-900 text-white text-xs rounded-lg p-3 max-w-xs shadow-lg animate-fade-in';
        tip.style.bottom = '100%';
        tip.style.left = '0';
        tip.style.marginBottom = '8px';
        tip.textContent = trigger.title;
        tip.id = 'active-tooltip';
        trigger.closest('.drop-zone').appendChild(tip);
      });
      trigger.addEventListener('mouseleave', () => {
        document.getElementById('active-tooltip')?.remove();
      });
    });
  }

  // --- VALIDATE SCENARIO ---
  function validateScenario(scenario) {
    let points = 0;
    let correct = 0;
    let total = scenario.slots.length;

    scenario.slots.forEach(slot => {
      const blockId = state.droppedBlocks[slot];
      const block = scenario.blocks.find(b => b.id === blockId);
      const zone = document.getElementById(`slot-${slot}`);

      if (block?.isCorrect) {
        points += block.points;
        correct++;
        zone.classList.add('border-emerald-400', 'bg-emerald-50');
        zone.querySelector('.slot-content').innerHTML += '<div class="text-xs text-emerald-600 font-semibold mt-1">✓ Correct</div>';
      } else {
        zone.classList.add('border-red-400', 'bg-red-50');
        zone.querySelector('.slot-content').innerHTML += '<div class="text-xs text-red-600 font-semibold mt-1">✗ Mauvais choix</div>';
        // Show correct answer
        const correctBlock = scenario.blocks.find(b => b.category === slot && b.isCorrect);
        if (correctBlock) {
          zone.querySelector('.slot-content').innerHTML += `<div class="text-xs text-gray-500 mt-1">Réponse attendue : "${correctBlock.text}"</div>`;
        }
      }
    });

    state.score += points;
    Scoring.setWorkshopScore(1, state.score);
    updateScore();

    // Disable further interaction
    document.getElementById('btn-validate').disabled = true;
    document.getElementById('btn-validate').classList.remove('animate-pulse-glow');

    // Show result + simulated response
    const resultHtml = `
      <div class="mt-6 animate-slide-in-up">
        <div class="bg-white rounded-xl border shadow-sm p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-gray-900">Résultat</h3>
            <span class="text-lg font-bold ${correct === total ? 'text-emerald-600' : 'text-amber-600'}">${correct}/${total} correct${correct > 1 ? 's' : ''} — +${points} pts</span>
          </div>
          <div class="w-full bg-gray-100 rounded-full h-2 mb-2">
            <div class="h-full rounded-full ${correct === total ? 'bg-emerald-500' : 'bg-amber-500'}" style="width: ${(correct/total)*100}%"></div>
          </div>
        </div>

        ${scenario.simulatedResponse ? `
        <div class="bg-gray-900 rounded-xl p-5 text-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center text-xs font-bold">IA</div>
            <span class="text-sm font-semibold text-gray-300">Réponse simulée de l'IA</span>
          </div>
          <pre class="text-sm whitespace-pre-wrap font-sans leading-relaxed">${scenario.simulatedResponse}</pre>
        </div>
        ` : ''}

        <button id="btn-next" class="mt-4 w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg">
          ${getNextButtonLabel()}
        </button>
      </div>
    `;

    content.insertAdjacentHTML('beforeend', resultHtml);

    // Badge check for tutorial
    if (scenario.phase === 'tutorial') {
      Badges.earn('premier_pas');
    }

    document.getElementById('btn-next').addEventListener('click', nextScenario);
  }

  function getNextButtonLabel() {
    const nextIndex = state.currentScenarioIndex + 1;
    if (nextIndex >= SCENARIOS.length - 1) return 'Passer à la construction libre →';
    if (SCENARIOS[nextIndex]?.phase === 'practice' && state.phase === 'tutorial') return 'Commencer la pratique →';
    return 'Scénario suivant →';
  }

  // --- NAVIGATION ---
  function nextScenario() {
    state.currentScenarioIndex++;

    if (state.currentScenarioIndex >= SCENARIOS.length) {
      showCompletion();
      return;
    }

    const scenario = SCENARIOS[state.currentScenarioIndex];
    state.phase = scenario.phase;
    updatePhaseLabel();

    // Update progress
    const pct = Math.round((state.currentScenarioIndex / SCENARIOS.length) * 100);
    Progress.setWorkshopProgress(1, { percentage: pct, completed: false });

    if (scenario.phase === 'free') {
      renderFreeMode(scenario);
    } else {
      renderScenario(scenario);
    }
  }

  // --- FREE BUILD MODE ---
  function renderFreeMode(scenario) {
    content.innerHTML = `
      <div class="animate-fade-in">
        <div class="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-5 mb-6">
          <h2 class="font-bold text-lg text-gray-900 mb-2">${scenario.title}</h2>
          <p class="text-sm text-gray-600 mb-4">${scenario.description}</p>
          <div class="flex flex-wrap gap-2">
            ${scenario.freePrompts.map((p, i) => `
              <button class="free-prompt-btn text-xs px-3 py-2 rounded-lg border-2 transition-all ${i === 0 ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300'}" data-index="${i}">
                ${p.substring(0, 60)}...
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid lg:grid-cols-3 gap-6">
          <!-- Text Editor -->
          <div class="lg:col-span-2">
            <label class="text-sm font-semibold text-gray-700 mb-2 block">Rédigez votre prompt complet :</label>
            <textarea id="free-prompt-input"
              class="w-full h-64 p-4 border-2 border-gray-200 rounded-xl text-sm font-mono focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-all"
              placeholder="Écrivez votre prompt ici... Pensez à inclure un rôle, du contexte, une instruction claire, un format de sortie..."></textarea>
            <div class="flex items-center justify-between mt-2">
              <span class="text-xs text-gray-400" id="char-count">0 caractères</span>
              <button id="btn-analyze" class="px-6 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all text-sm">
                Analyser mon prompt
              </button>
            </div>
          </div>

          <!-- Real-time Analysis -->
          <div>
            <h3 class="text-sm font-semibold text-gray-700 mb-3">Analyse en temps réel</h3>
            <div class="bg-white rounded-xl border p-4 space-y-3" id="analysis-panel">
              ${Object.entries(PromptAnalyzer.checks).map(([key, check]) => `
                <div class="flex items-center gap-3">
                  <div class="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center text-xs transition-all" id="check-${key}">
                  </div>
                  <span class="text-sm text-gray-600">${check.label}</span>
                </div>
              `).join('')}
              <hr class="border-gray-100">
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="font-semibold text-gray-700">Qualité globale</span>
                  <span class="font-bold" id="quality-score">0%</span>
                </div>
                <div class="quality-meter">
                  <div class="quality-meter-fill level-low" id="quality-fill" style="width: 0%"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const textarea = document.getElementById('free-prompt-input');
    const charCount = document.getElementById('char-count');

    // Free prompt selection
    document.querySelectorAll('.free-prompt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedFreePrompt = parseInt(btn.dataset.index);
        document.querySelectorAll('.free-prompt-btn').forEach(b => {
          b.classList.remove('border-blue-500', 'bg-blue-50', 'text-blue-700');
          b.classList.add('border-gray-200', 'bg-white', 'text-gray-600');
        });
        btn.classList.add('border-blue-500', 'bg-blue-50', 'text-blue-700');
        btn.classList.remove('border-gray-200', 'bg-white', 'text-gray-600');
      });
    });

    // Real-time analysis
    textarea.addEventListener('input', () => {
      const text = textarea.value;
      charCount.textContent = text.length + ' caractères';
      updateAnalysis(text);
    });

    // Analyze button
    document.getElementById('btn-analyze').addEventListener('click', () => {
      const text = textarea.value.trim();
      if (text.length < 20) {
        Toast.show('Votre prompt est trop court. Développez-le davantage.', 'warning');
        return;
      }
      showFreeResult(text);
    });
  }

  function updateAnalysis(text) {
    const analysis = PromptAnalyzer.analyze(text);

    Object.entries(analysis.results).forEach(([key, result]) => {
      const el = document.getElementById(`check-${key}`);
      if (!el) return;
      if (result.passed) {
        el.className = 'w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs transition-all';
        el.textContent = '✓';
      } else {
        el.className = 'w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center text-xs transition-all';
        el.textContent = '';
      }
    });

    const scoreEl = document.getElementById('quality-score');
    const fillEl = document.getElementById('quality-fill');
    scoreEl.textContent = analysis.score + '%';
    fillEl.style.width = analysis.score + '%';
    fillEl.className = `quality-meter-fill level-${PromptAnalyzer.getQualityLevel(analysis.score)}`;
  }

  function showFreeResult(text) {
    const analysis = PromptAnalyzer.analyze(text);
    const points = Math.round(analysis.score * 1.35); // Max ~135 pts for free build

    state.score += points;
    Scoring.setWorkshopScore(1, state.score);
    updateScore();

    // Build radar data
    const radarItems = Object.entries(analysis.results).map(([key, r]) => ({
      label: r.label,
      value: r.passed ? 100 : 0
    }));

    const resultModal = `
      <div class="text-center mb-6">
        <div class="text-5xl mb-2">${analysis.score >= 70 ? '🏆' : analysis.score >= 40 ? '👍' : '💪'}</div>
        <h3 class="text-xl font-bold text-gray-900">Score : ${analysis.score}%</h3>
        <p class="text-sm text-gray-500">+${points} points</p>
      </div>

      <div class="grid grid-cols-2 gap-3 mb-6">
        ${radarItems.map(item => `
          <div class="flex items-center gap-2 p-2 rounded-lg ${item.value ? 'bg-emerald-50' : 'bg-red-50'}">
            <span class="text-lg">${item.value ? '✅' : '❌'}</span>
            <span class="text-sm font-medium ${item.value ? 'text-emerald-700' : 'text-red-700'}">${item.label}</span>
          </div>
        `).join('')}
      </div>

      <div class="bg-gray-50 rounded-lg p-4 mb-4">
        <h4 class="text-sm font-bold text-gray-700 mb-2">Conseils d'amélioration :</h4>
        <ul class="text-sm text-gray-600 space-y-1">
          ${Object.entries(analysis.results).filter(([,r]) => !r.passed).map(([key, r]) => `
            <li>• <strong>${r.label}</strong> : ${getAdvice(key)}</li>
          `).join('') || '<li class="text-emerald-600">Excellent ! Votre prompt couvre tous les aspects clés.</li>'}
        </ul>
      </div>

      <button onclick="document.querySelector('.modal-backdrop').click()" class="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500">
        Continuer
      </button>
    `;

    Modal.show(resultModal, { maxWidth: 'max-w-lg' });

    // Add completion button after modal
    setTimeout(() => {
      if (!document.getElementById('btn-complete')) {
        content.insertAdjacentHTML('beforeend', `
          <button id="btn-complete" class="mt-6 w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg animate-slide-in-up">
            Terminer l'atelier →
          </button>
        `);
        document.getElementById('btn-complete').addEventListener('click', showCompletion);
      }
    }, 500);
  }

  function getAdvice(key) {
    const advice = {
      role: 'Commencez par "Tu es..." ou "Agis comme..." pour définir l\'expertise attendue.',
      context: 'Ajoutez des détails sur la situation : qui, quoi, quand, pourquoi. Minimum 2-3 phrases.',
      instruction: 'Utilisez un verbe d\'action précis : "Rédige", "Analyse", "Propose"...',
      format: 'Précisez la structure souhaitée : "sous forme de tableau", "en 3 points", "en liste"...',
      constraints: 'Ajoutez des limites : ton souhaité, longueur, ce qu\'il faut éviter...',
      examples: 'Fournissez un modèle ou un exemple du résultat attendu.',
      chainOfThought: 'Guidez le raisonnement : "D\'abord... ensuite... enfin..."'
    };
    return advice[key] || '';
  }

  // --- COMPLETION ---
  function showCompletion() {
    state.phase = 'complete';
    updatePhaseLabel();
    Progress.setWorkshopProgress(1, { percentage: 100, completed: true });

    // Check badges
    if (state.score >= 500) Badges.earn('architecte_junior');
    if (state.score >= 900) Badges.earn('architecte_senior');

    Confetti.launch();

    content.innerHTML = `
      <div class="text-center py-12 animate-fade-in">
        <div class="text-6xl mb-4">🏗️</div>
        <h2 class="text-3xl font-extrabold text-gray-900 mb-2">Atelier terminé !</h2>
        <p class="text-lg text-gray-500 mb-6">Vous avez obtenu <span class="font-bold text-blue-600">${state.score} points</span></p>

        <div class="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h3 class="font-bold text-gray-800 mb-4">Compétences travaillées</h3>
          <div class="space-y-2 text-left">
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Structure d'un prompt efficace</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Attribution de rôle à l'IA</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Contextualisation précise</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Spécification du format de sortie</span></div>
            <div class="flex items-center gap-2"><span class="text-emerald-500">✓</span><span class="text-sm">Définition de contraintes pertinentes</span></div>
          </div>
        </div>

        <div class="flex justify-center gap-4">
          <a href="../index.html" class="px-6 py-3 rounded-xl font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all">Retour à l'accueil</a>
          <a href="../atelier-2-prompt-debugger/index.html" class="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg">
            Atelier 2 : Le Débogueur →
          </a>
        </div>
      </div>
    `;
  }

  // --- INIT ---
  updateScore();
  updatePhaseLabel();
  renderScenario(SCENARIOS[0]);
})();

/* ============================================
   Atelier 3 - Le Stratège du Prompt
   Logique interactive : pipeline, cascade
   ============================================ */

(function() {
  renderHeader(3);

  let state = {
    score: Scoring.getWorkshopScore(3),
    currentMission: null,
    nodeResults: {},  // { nodeId: { tier, score, output } }
    activeNodeIndex: 0
  };

  const content = document.getElementById('workshop-content');
  const scoreEl = document.getElementById('current-score');
  const phaseLabel = document.getElementById('phase-label');

  function updateScore() { scoreEl.textContent = state.score; }

  // =====================
  // MISSION SELECT
  // =====================
  function renderMissionSelect() {
    phaseLabel.textContent = 'Sélection de mission';
    content.innerHTML = `
      <div class="animate-fade-in">
        <div class="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-5 mb-8">
          <h2 class="font-bold text-lg text-gray-900 mb-2">Mission Control</h2>
          <p class="text-sm text-gray-600">Choisissez une mission. Chaque mission est composée de 5 étapes connectées. La qualité de chaque prompt influence le résultat des étapes suivantes.</p>
        </div>
        <div class="grid md:grid-cols-2 gap-6">
          ${MISSIONS.map((m, i) => `
            <button class="mission-card workshop-card bg-white rounded-2xl shadow-lg p-6 text-left hover:shadow-xl transition-all" data-index="${i}">
              <div class="text-4xl mb-3">${m.icon}</div>
              <h3 class="text-xl font-bold text-gray-900 mb-2">${m.title}</h3>
              <p class="text-sm text-gray-500 mb-3">${m.description}</p>
              <div class="flex items-center gap-2">
                <span class="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-semibold">${m.nodes.length} étapes</span>
                <span class="text-xs text-gray-400">~15 min</span>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('.mission-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        state.currentMission = MISSIONS[idx];
        state.nodeResults = {};
        state.activeNodeIndex = 0;
        renderPipeline();
      });
    });
  }

  // =====================
  // PIPELINE VIEW
  // =====================
  function renderPipeline() {
    const mission = state.currentMission;
    phaseLabel.textContent = mission.title;

    content.innerHTML = `
      <div class="animate-fade-in">
        <div class="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-5 mb-6">
          <div class="flex items-center gap-3">
            <span class="text-3xl">${mission.icon}</span>
            <div>
              <h2 class="font-bold text-lg text-gray-900">${mission.title}</h2>
              <p class="text-sm text-gray-500">${mission.description}</p>
            </div>
          </div>
        </div>

        <!-- Pipeline -->
        <div class="space-y-0" id="pipeline">
          ${mission.nodes.map((node, i) => {
            const result = state.nodeResults[node.id];
            const isActive = i === state.activeNodeIndex;
            const isLocked = i > state.activeNodeIndex;
            const isDone = !!result;

            let statusClass = 'border-gray-200 bg-white';
            let statusIcon = `<span class="text-gray-400 text-lg font-bold">${i + 1}</span>`;

            if (isDone) {
              statusClass = result.tier === 'high' ? 'completed-high border-emerald-300 bg-emerald-50' :
                            result.tier === 'medium' ? 'completed-medium border-amber-300 bg-amber-50' :
                            'completed-low border-red-300 bg-red-50';
              statusIcon = result.tier === 'high' ? '<span class="text-emerald-500 text-lg">✓</span>' :
                           result.tier === 'medium' ? '<span class="text-amber-500 text-lg">~</span>' :
                           '<span class="text-red-500 text-lg">!</span>';
            } else if (isActive) {
              statusClass = 'active border-purple-400 bg-purple-50';
              statusIcon = `<span class="text-purple-600 text-lg font-bold">${i + 1}</span>`;
            }

            return `
              ${i > 0 ? `<div class="flex justify-center"><div class="pipeline-connector w-0.5 h-8 ${isDone || isActive ? 'active' : ''}" style="margin: 0 auto;"></div></div>` : ''}
              <div class="pipeline-node rounded-xl border-2 p-4 ${statusClass} ${isLocked ? 'locked' : ''}"
                   data-node-index="${i}" ${!isLocked ? 'role="button" tabindex="0"' : ''}>
                <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-full border-2 ${isDone ? 'border-current' : isActive ? 'border-purple-400' : 'border-gray-200'} flex items-center justify-center flex-shrink-0">
                    ${statusIcon}
                  </div>
                  <div class="flex-1">
                    <h3 class="font-bold text-gray-900 text-sm">${node.title}</h3>
                    <p class="text-xs text-gray-500">${node.description.substring(0, 80)}...</p>
                  </div>
                  ${isDone ? `<span class="text-xs font-bold ${result.tier === 'high' ? 'text-emerald-600' : result.tier === 'medium' ? 'text-amber-600' : 'text-red-600'}">${result.score}%</span>` : ''}
                  ${isActive ? '<span class="text-xs font-bold text-purple-600 animate-pulse">EN COURS</span>' : ''}
                  ${isLocked ? '<svg class="w-5 h-5 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>' : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${state.activeNodeIndex < mission.nodes.length ? '' : `
          <button id="btn-debrief" class="mt-6 w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg animate-pulse-glow">
            Voir le débriefing de mission →
          </button>
        `}
      </div>
    `;

    // Click on active/completed nodes
    document.querySelectorAll('.pipeline-node:not(.locked)').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.nodeIndex);
        if (idx === state.activeNodeIndex) {
          openNodeModal(mission.nodes[idx]);
        } else if (state.nodeResults[mission.nodes[idx].id]) {
          showNodeResult(mission.nodes[idx]);
        }
      });
    });

    document.getElementById('btn-debrief')?.addEventListener('click', showDebrief);

    // Auto-open active node
    if (state.activeNodeIndex < mission.nodes.length) {
      setTimeout(() => openNodeModal(mission.nodes[state.activeNodeIndex]), 300);
    }
  }

  // =====================
  // NODE MODAL
  // =====================
  function openNodeModal(node) {
    const mission = state.currentMission;
    const nodeIndex = mission.nodes.indexOf(node);
    const prevNode = nodeIndex > 0 ? mission.nodes[nodeIndex - 1] : null;
    const prevResult = prevNode ? state.nodeResults[prevNode.id] : null;

    const inputContext = prevResult ? prevResult.output :
                         node.inputText ? node.inputText : null;

    const qualityWarning = prevResult && prevResult.tier !== 'high' ?
      `<div class="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm text-amber-700">
        ⚠️ La qualité de l'étape précédente (${prevResult.tier === 'medium' ? 'moyenne' : 'faible'}) affecte les données d'entrée de cette étape.
      </div>` : '';

    const techniquesHint = node.techniques.map(t => {
      const labels = { role: 'Rôle', context: 'Contexte', instruction: 'Instruction', format: 'Format', constraints: 'Contraintes', examples: 'Exemples', chainOfThought: 'Chaîne de pensée' };
      return `<span class="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">${labels[t] || t}</span>`;
    }).join(' ');

    const modalHtml = `
      <div class="mb-4">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-bold text-purple-600">ÉTAPE ${nodeIndex + 1}/${mission.nodes.length}</span>
        </div>
        <h3 class="text-xl font-bold text-gray-900 mb-2">${node.title}</h3>
        <p class="text-sm text-gray-600 mb-3">${node.description}</p>
        <div class="flex flex-wrap gap-1 mb-3">
          <span class="text-xs text-gray-400 mr-1">Techniques attendues :</span>
          ${techniquesHint}
        </div>
      </div>

      ${qualityWarning}

      ${inputContext ? `
        <div class="bg-gray-50 rounded-lg p-4 mb-4 max-h-40 overflow-y-auto">
          <h4 class="text-xs font-bold text-gray-500 uppercase mb-2">${prevResult ? 'Sortie de l\'étape précédente (votre entrée)' : 'Données d\'entrée'}</h4>
          <pre class="text-sm text-gray-700 whitespace-pre-wrap font-sans">${inputContext}</pre>
        </div>
      ` : ''}

      <textarea id="node-prompt-input"
        class="w-full h-36 p-4 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none resize-none transition-all mb-3"
        placeholder="Rédigez votre prompt pour cette étape..."></textarea>

      <!-- Quality indicators -->
      <div class="flex flex-wrap gap-2 mb-4" id="node-checks">
        ${Object.entries(PromptAnalyzer.checks).map(([key, check]) => `
          <div class="flex items-center gap-1 text-xs" id="nc-${key}">
            <span class="w-4 h-4 rounded-full border border-gray-300 inline-flex items-center justify-center text-[10px]" id="nc-icon-${key}"></span>
            <span class="text-gray-400">${check.label}</span>
          </div>
        `).join('')}
      </div>

      <div class="flex items-center gap-3 mb-2">
        <div class="flex-1 quality-meter">
          <div class="quality-meter-fill level-low" id="node-quality-fill" style="width: 0%"></div>
        </div>
        <span class="text-sm font-bold text-gray-600" id="node-quality-score">0%</span>
      </div>

      <button id="btn-execute-node" class="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg">
        Exécuter le prompt
      </button>
    `;

    const backdrop = Modal.show(modalHtml, { maxWidth: 'max-w-2xl', closeOnBackdrop: false });

    // Real-time analysis
    const textarea = backdrop.querySelector('#node-prompt-input');
    textarea.addEventListener('input', () => {
      const analysis = PromptAnalyzer.analyze(textarea.value);
      updateNodeQuality(analysis, backdrop);
    });

    // Execute
    backdrop.querySelector('#btn-execute-node').addEventListener('click', () => {
      const text = textarea.value.trim();
      if (text.length < 20) {
        Toast.show('Prompt trop court.', 'warning');
        return;
      }
      executeNode(node, text, backdrop);
    });
  }

  function updateNodeQuality(analysis, container) {
    Object.entries(analysis.results).forEach(([key, result]) => {
      const icon = container.querySelector(`#nc-icon-${key}`);
      if (!icon) return;
      if (result.passed) {
        icon.className = 'w-4 h-4 rounded-full bg-emerald-500 text-white inline-flex items-center justify-center text-[10px]';
        icon.textContent = '✓';
      } else {
        icon.className = 'w-4 h-4 rounded-full border border-gray-300 inline-flex items-center justify-center text-[10px]';
        icon.textContent = '';
      }
    });

    const fill = container.querySelector('#node-quality-fill');
    const scoreEl = container.querySelector('#node-quality-score');
    fill.style.width = analysis.score + '%';
    fill.className = `quality-meter-fill level-${PromptAnalyzer.getQualityLevel(analysis.score)}`;
    scoreEl.textContent = analysis.score + '%';
  }

  function executeNode(node, text, backdrop) {
    const analysis = PromptAnalyzer.analyze(text);
    const tier = PromptAnalyzer.getOutputTier(analysis.score);
    const output = node.outputTiers[tier];
    const points = Math.round(analysis.score * 0.8);

    state.nodeResults[node.id] = { tier, score: analysis.score, output, prompt: text };
    state.score += points;
    Scoring.setWorkshopScore(3, state.score);
    updateScore();

    // Replace modal content with result
    const modalContent = backdrop.querySelector('.modal-content .relative');
    modalContent.innerHTML = `
      <div class="text-center mb-4">
        <div class="text-4xl mb-2">${tier === 'high' ? '🌟' : tier === 'medium' ? '👍' : '⚠️'}</div>
        <h3 class="text-lg font-bold text-gray-900">Qualité : ${analysis.score}% — +${points} pts</h3>
        <p class="text-sm ${tier === 'high' ? 'text-emerald-600' : tier === 'medium' ? 'text-amber-600' : 'text-red-600'}">
          ${tier === 'high' ? 'Excellent ! Sortie de haute qualité.' : tier === 'medium' ? 'Correct, mais la sortie pourrait être meilleure.' : 'Faible qualité. Cela affectera les étapes suivantes.'}
        </p>
      </div>

      <div class="bg-gray-900 rounded-xl p-4 mb-4 max-h-60 overflow-y-auto">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-5 h-5 rounded-full ${tier === 'high' ? 'bg-emerald-500/20' : tier === 'medium' ? 'bg-amber-500/20' : 'bg-red-500/20'} flex items-center justify-center">
            <span class="text-xs ${tier === 'high' ? 'text-emerald-400' : tier === 'medium' ? 'text-amber-400' : 'text-red-400'}">${tier === 'high' ? '✓' : tier === 'medium' ? '~' : '!'}</span>
          </div>
          <span class="text-xs text-gray-400">Sortie IA générée</span>
        </div>
        <pre class="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">${output}</pre>
      </div>

      <div class="grid grid-cols-2 gap-2 mb-4">
        ${Object.entries(analysis.results).map(([key, r]) => `
          <div class="flex items-center gap-2 p-2 rounded-lg text-xs ${r.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-400'}">
            ${r.passed ? '✅' : '⬜'} ${r.label}
          </div>
        `).join('')}
      </div>

      <button id="btn-continue-pipeline" class="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg">
        ${state.activeNodeIndex < state.currentMission.nodes.length - 1 ? 'Étape suivante →' : 'Voir le débriefing →'}
      </button>
    `;

    backdrop.querySelector('#btn-continue-pipeline').addEventListener('click', () => {
      Modal.close(backdrop);
      state.activeNodeIndex++;

      const pct = Math.round((state.activeNodeIndex / state.currentMission.nodes.length) * 100);
      Progress.setWorkshopProgress(3, { percentage: Math.min(pct, 95), completed: false });

      renderPipeline();
    });
  }

  function showNodeResult(node) {
    const result = state.nodeResults[node.id];
    if (!result) return;

    Modal.show(`
      <h3 class="text-lg font-bold text-gray-900 mb-3">${node.title} — Résultat</h3>
      <div class="mb-3">
        <span class="text-xs font-bold ${result.tier === 'high' ? 'text-emerald-600' : result.tier === 'medium' ? 'text-amber-600' : 'text-red-600'}">
          Qualité : ${result.score}% (${result.tier === 'high' ? 'Excellent' : result.tier === 'medium' ? 'Moyen' : 'Faible'})
        </span>
      </div>
      <div class="bg-gray-50 rounded-lg p-3 mb-3">
        <h4 class="text-xs font-bold text-gray-500 mb-1">Votre prompt :</h4>
        <p class="text-sm text-gray-700">${result.prompt}</p>
      </div>
      <div class="bg-gray-900 rounded-lg p-3">
        <h4 class="text-xs text-gray-400 mb-1">Sortie IA :</h4>
        <pre class="text-gray-300 text-sm whitespace-pre-wrap font-sans">${result.output}</pre>
      </div>
    `, { maxWidth: 'max-w-xl' });
  }

  // =====================
  // DEBRIEF
  // =====================
  function showDebrief() {
    const mission = state.currentMission;
    Badges.earn('stratege');
    Progress.setWorkshopProgress(3, { percentage: 100, completed: true });
    Confetti.launch();

    const nodeScores = mission.nodes.map(n => {
      const r = state.nodeResults[n.id];
      return { title: n.title, score: r?.score || 0, tier: r?.tier || 'low' };
    });

    const avgScore = Math.round(nodeScores.reduce((sum, n) => sum + n.score, 0) / nodeScores.length);
    const highCount = nodeScores.filter(n => n.tier === 'high').length;

    content.innerHTML = `
      <div class="animate-fade-in">
        <div class="text-center py-8 mb-8">
          <div class="text-6xl mb-4">🧠</div>
          <h2 class="text-3xl font-extrabold text-gray-900 mb-2">Mission accomplie !</h2>
          <p class="text-lg text-gray-500">Score moyen : <span class="font-bold text-purple-600">${avgScore}%</span> — ${highCount}/${nodeScores.length} étapes en qualité haute</p>
        </div>

        <!-- Score by node -->
        <div class="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 class="font-bold text-gray-800 mb-4">Performance par étape</h3>
          <div class="space-y-3">
            ${nodeScores.map((n, i) => `
              <div class="flex items-center gap-3">
                <span class="text-xs font-bold text-gray-400 w-6">${i + 1}.</span>
                <span class="text-sm font-medium text-gray-700 flex-1">${n.title}</span>
                <div class="w-32 bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div class="h-full rounded-full ${n.tier === 'high' ? 'bg-emerald-500' : n.tier === 'medium' ? 'bg-amber-500' : 'bg-red-500'}" style="width: ${n.score}%"></div>
                </div>
                <span class="text-xs font-bold w-10 text-right ${n.tier === 'high' ? 'text-emerald-600' : n.tier === 'medium' ? 'text-amber-600' : 'text-red-600'}">${n.score}%</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Cascade visualization -->
        <div class="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 class="font-bold text-gray-800 mb-4">Chaîne de qualité</h3>
          <p class="text-sm text-gray-500 mb-4">Visualisez comment la qualité s'est propagée dans votre pipeline :</p>
          <div class="flex items-end gap-2 h-40">
            ${nodeScores.map((n, i) => `
              <div class="flex-1 flex flex-col items-center gap-1">
                <span class="text-xs font-bold ${n.tier === 'high' ? 'text-emerald-600' : n.tier === 'medium' ? 'text-amber-600' : 'text-red-600'}">${n.score}%</span>
                <div class="w-full rounded-t-lg ${n.tier === 'high' ? 'bg-emerald-500' : n.tier === 'medium' ? 'bg-amber-500' : 'bg-red-500'}" style="height: ${n.score}%"></div>
                <span class="text-[10px] text-gray-400 text-center">É${i + 1}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Skills -->
        <div class="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h3 class="font-bold text-gray-800 mb-4">Compétences travaillées</h3>
          <div class="grid grid-cols-2 gap-2">
            <div class="flex items-center gap-2 p-2"><span class="text-emerald-500">✓</span><span class="text-sm">Décomposition de tâche complexe</span></div>
            <div class="flex items-center gap-2 p-2"><span class="text-emerald-500">✓</span><span class="text-sm">Chaîne de prompts (prompt chaining)</span></div>
            <div class="flex items-center gap-2 p-2"><span class="text-emerald-500">✓</span><span class="text-sm">Raisonnement étape par étape</span></div>
            <div class="flex items-center gap-2 p-2"><span class="text-emerald-500">✓</span><span class="text-sm">Gestion de la qualité en cascade</span></div>
            <div class="flex items-center gap-2 p-2"><span class="text-emerald-500">✓</span><span class="text-sm">Synthèse de toutes les techniques</span></div>
            <div class="flex items-center gap-2 p-2"><span class="text-emerald-500">✓</span><span class="text-sm">Application métier fonction publique</span></div>
          </div>
        </div>

        <div class="flex justify-center gap-4">
          <button id="btn-other-mission" class="px-6 py-3 rounded-xl font-semibold text-purple-600 bg-purple-50 hover:bg-purple-100 transition-all">Autre mission</button>
          <a href="../index.html" class="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg">
            Retour à l'accueil
          </a>
        </div>
      </div>
    `;

    document.getElementById('btn-other-mission').addEventListener('click', () => {
      state.currentMission = null;
      state.nodeResults = {};
      state.activeNodeIndex = 0;
      renderMissionSelect();
    });
  }

  // --- INIT ---
  updateScore();
  renderMissionSelect();
})();

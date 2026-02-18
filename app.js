/**
 * Simulador visual: Procesador secuencial vs segmentado (pipeline)
 * Estructura de Computadores
 */

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const NUM_STAGES = STAGES.length;

// Instrucciones de ejemplo (nombre para mostrar)
const DEFAULT_INSTRUCTIONS = ['ADD R1,R2,R3', 'LOAD R4,0(R5)', 'SUB R6,R7,R8', 'STORE R9,0(R10)', 'ADD R11,R12,R13'];

const state = {
  instructions: [...DEFAULT_INSTRUCTIONS],
  currentCycle: 0,
  playIntervalId: null
};

const getMaxCycle = () => {
  const n = state.instructions.length;
  const seqTotal = n * NUM_STAGES;
  const pipeTotal = NUM_STAGES + (n - 1);
  return Math.max(seqTotal, pipeTotal);
};

/** Secuencial: en ciclo c, la instrucción floor(c/5) está en etapa c%5 */
function getSequentialState(cycle) {
  const instIndex = Math.floor(cycle / NUM_STAGES);
  const stageIndex = cycle % NUM_STAGES;
  if (instIndex >= state.instructions.length) return null;
  return { instIndex, stageIndex };
}

/** Segmentado: en ciclo c, la instrucción i está en etapa (c - i) si 0 <= c-i < 5 */
function getPipelinedState(cycle, stageIndex) {
  const instIndex = cycle - stageIndex;
  if (instIndex < 0 || instIndex >= state.instructions.length) return null;
  return instIndex;
}

/** Instrucciones completadas después del ciclo c en modo secuencial */
function completedSequential(cycle) {
  const n = state.instructions.length;
  if (cycle < NUM_STAGES - 1) return 0;
  return Math.min(n, Math.floor((cycle - (NUM_STAGES - 1)) / NUM_STAGES) + 1);
}

/** Instrucciones completadas después del ciclo c en modo segmentado (la i sale al final del ciclo i+4) */
function completedPipelined(cycle) {
  const n = state.instructions.length;
  if (cycle < NUM_STAGES - 1) return 0;
  return Math.min(n, cycle - (NUM_STAGES - 2));
}

function renderInstructionList() {
  const container = document.getElementById('instruction-list');
  const colors = ['inst-0', 'inst-1', 'inst-2', 'inst-3', 'inst-4', 'inst-5', 'inst-6', 'inst-7'];
  container.innerHTML = state.instructions
    .map((name, i) => `<span class="inst-chip" style="background: var(--inst-${i}); color: #fff;"><i class="stage-dot" style="background: #fff;"></i>${name}</span>`)
    .join('');
}

function renderSequentialDiagram() {
  const container = document.getElementById('sequential-diagram');
  const n = state.instructions.length;
  const maxCycle = getMaxCycle();
  const cyclesToShow = Math.max(state.currentCycle + 1, 6);

  let html = '';
  for (let i = 0; i < n; i++) {
    html += `<div class="seq-row"><span class="seq-label">I${i + 1}</span><div class="seq-timeline">`;
    for (let c = 0; c < cyclesToShow; c++) {
      const s = getSequentialState(c);
      const isEmpty = !s || s.instIndex !== i;
      const stageIdx = isEmpty ? -1 : s.stageIndex;
      const stageName = stageIdx >= 0 ? STAGES[stageIdx] : '';
      const instClass = stageIdx >= 0 ? `inst-${i}` : 'empty';
      const stageClass = stageIdx >= 0 ? `stage-${STAGES[stageIdx].toLowerCase()}` : '';
      html += `<div class="seq-cell ${instClass} ${stageClass}" title="Ciclo ${c}${stageName ? ': ' + stageName : ''}">${stageName}</div>`;
    }
    html += '</div></div>';
  }
  container.innerHTML = html;
}

function renderPipelinedDiagram() {
  const container = document.getElementById('pipelined-diagram');
  const n = state.instructions.length;
  const maxCycle = getMaxCycle();
  const cyclesToShow = Math.max(state.currentCycle + 1, 6);

  let html = '<div class="pipeline-grid">';
  for (let s = 0; s < NUM_STAGES; s++) {
    html += `<div class="pipeline-row"><span class="pipeline-stage-label">${STAGES[s]}</span><div class="pipeline-cells">`;
    for (let c = 0; c < cyclesToShow; c++) {
      const instIndex = getPipelinedState(c, s);
      const isEmpty = instIndex == null;
      const instClass = isEmpty ? 'empty' : `inst-${instIndex}`;
      const label = isEmpty ? '' : `I${instIndex + 1}`;
      html += `<div class="pipe-cell ${instClass}" title="Ciclo ${c}: ${label}">${label}</div>`;
    }
    html += '</div></div>';
  }
  html += '</div>';
  container.innerHTML = html;
}

function updateSummary() {
  const n = state.instructions.length;
  const seqTotal = n * NUM_STAGES;
  const pipeTotal = NUM_STAGES + (n - 1);

  document.getElementById('current-cycle').textContent = state.currentCycle;
  document.getElementById('summary-cycles').textContent = state.currentCycle;
  document.getElementById('summary-completed').textContent =
    `${completedSequential(state.currentCycle)} (sec) / ${completedPipelined(state.currentCycle)} (seg)`;
  document.getElementById('summary-seq-total').textContent = seqTotal;
  document.getElementById('summary-pipe-total').textContent = pipeTotal;
}

function updateButtons() {
  const maxC = getMaxCycle();
  document.getElementById('btn-next').disabled = state.currentCycle >= maxC;
  document.getElementById('btn-prev').disabled = state.currentCycle <= 0;
}

function render() {
  renderInstructionList();
  renderSequentialDiagram();
  renderPipelinedDiagram();
  updateSummary();
  updateButtons();
}

function nextCycle() {
  const maxC = getMaxCycle();
  if (state.currentCycle < maxC) {
    state.currentCycle++;
    render();
  }
}

function prevCycle() {
  if (state.currentCycle > 0) {
    state.currentCycle--;
    render();
  }
}

function reset() {
  state.currentCycle = 0;
  if (state.playIntervalId) {
    clearInterval(state.playIntervalId);
    state.playIntervalId = null;
    document.getElementById('btn-play').textContent = '▶ Play';
  }
  render();
}

function playPause() {
  if (state.playIntervalId) {
    clearInterval(state.playIntervalId);
    state.playIntervalId = null;
    document.getElementById('btn-play').textContent = '▶ Play';
    return;
  }
  const maxC = getMaxCycle();
  if (state.currentCycle >= maxC) {
    reset();
  }
  document.getElementById('btn-play').textContent = '⏸ Pausar';
  state.playIntervalId = setInterval(() => {
    if (state.currentCycle >= getMaxCycle()) {
      clearInterval(state.playIntervalId);
      state.playIntervalId = null;
      document.getElementById('btn-play').textContent = '▶ Play';
      return;
    }
    nextCycle();
  }, 800);
}

function setupEvents() {
  document.getElementById('btn-next').addEventListener('click', nextCycle);
  document.getElementById('btn-prev').addEventListener('click', prevCycle);
  document.getElementById('btn-play').addEventListener('click', playPause);
  document.getElementById('btn-reset').addEventListener('click', reset);
}

// Inicio
setupEvents();
render();

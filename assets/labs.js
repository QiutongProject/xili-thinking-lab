/* 析理 · 六个推演台
   每个推演台都是一个独立的 DOM 组件：
   create(labId, mount, { onInteract }) -> { destroy } */
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ACCENT = '#1b6c80';
  const BLUE = '#2f70bb';
  const INK = '#141817';
  const MUTED = '#5b6561';
  const GRID = '#dfe6e2';
  const RAISED = '#f4f7f5';
  const FONT = "'IBM Plex Sans', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const round2 = (v) => Math.round(v * 100) / 100;
  const fmt = (v) => {
    const r = round2(v);
    return Number.isInteger(r) ? String(r) : String(r);
  };
  const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svgText = (x, y, text, cls, extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${esc(text)}</text>`;

  function sharedBirthdayChance(n) {
    if (n > 365) return 1;
    let p = 1;
    for (let i = 0; i < n; i++) p *= (365 - i) / 365;
    return 1 - p;
  }

  const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function dayLabel(index) {
    let d = index;
    for (let m = 0; m < 12; m++) {
      if (d < MONTH_DAYS[m]) return `${m + 1}月${d + 1}日`;
      d -= MONTH_DAYS[m];
    }
    return '12月31日';
  }

  /* ------------------------------------------------------------------ */
  /* 1. 靠墙菜地                                                         */
  /* ------------------------------------------------------------------ */
  function fenceLab(mount, options) {
    let L = 24;
    let x = 3;
    let touched = false;

    mount.innerHTML = `
      <div class="lab-grid lab-grid-fence">
        <div class="lab-visual">
          <div class="fence-garden" data-fence="garden" role="img" aria-label="靠墙菜地示意图"></div>
          <div class="chart-block">
            <div class="chart-head"><h3>面积随宽 x 的变化</h3><span class="meta">A = x(L − 2x)</span></div>
            <div data-fence="chart" role="img" aria-label="面积随菜地宽变化的抛物线"></div>
          </div>
        </div>
        <div class="lab-side">
          <div class="lab-readout">
            <span class="readout-label">当前面积</span>
            <div class="readout-value"><span data-fence="area">54</span><span class="readout-unit">平方米</span></div>
            <div class="readout-formula" data-fence="formula"></div>
          </div>
          <div class="control">
            <div class="control-head"><label for="fenceL">栅栏总长 L</label><output for="fenceL" data-fence="lout">24 米</output></div>
            <input type="range" id="fenceL" min="12" max="36" step="2" value="24" data-fence="l">
          </div>
          <div class="control">
            <div class="control-head"><label for="fenceX">菜地宽 x</label><output for="fenceX" data-fence="xout">3 米</output></div>
            <input type="range" id="fenceX" min="0.5" max="11.5" step="0.5" value="3" data-fence="x">
            <div class="range-ends"><span>0</span><span data-fence="xmax">最大 11.5 米</span></div>
          </div>
          <button type="button" class="btn btn-secondary" data-fence="best">试试 x = L / 4</button>
          <dl class="fact-list">
            <div><dt>与墙平行的长</dt><dd data-fence="length">18 米</dd></div>
            <div><dt>取值范围</dt><dd data-fence="domain">0 &lt; x &lt; 12</dd></div>
            <div><dt>最大面积</dt><dd data-fence="max">72 平方米</dd></div>
          </dl>
        </div>
      </div>`;

    const q = (name) => mount.querySelector(`[data-fence="${name}"]`);
    const lInput = q('l');
    const xInput = q('x');

    function drawGarden() {
      const W = 560, cx = 280, wallY = 46;
      const long = L - 2 * x;
      const scale = 420 / L;
      const w = Math.max(long, 0) * scale;
      const h = Math.max(x, 0) * scale;
      const left = cx - w / 2;
      const bottom = wallY + h;
      const H = Math.max(148, bottom + 26);
      let label = '';
      if (h >= 52) {
        label = `<text x="${cx}" y="${wallY + h / 2 - 4}" text-anchor="middle" class="svg-ink"><tspan x="${cx}" dy="0">长 = ${esc(fmt(long))} 米</tspan><tspan x="${cx}" dy="18">宽 x = ${esc(fmt(x))} 米</tspan></text>`;
      } else if (h >= 25) {
        label = `<text x="${cx}" y="${wallY + h / 2 + 4}" text-anchor="middle" class="svg-ink">长 ${esc(fmt(long))} 米，宽 ${esc(fmt(x))} 米</text>`;
      } else {
        label = `<text x="${cx}" y="${bottom + 18}" text-anchor="middle" class="svg-ink">长 = ${esc(fmt(long))} 米，宽 x = ${esc(fmt(x))} 米</text>`;
      }
      q('garden').innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="svg-figure">
          <line x1="64" y1="${wallY}" x2="496" y2="${wallY}" stroke="${INK}" stroke-width="5" stroke-linecap="square"/>
          <text x="${cx}" y="${wallY - 12}" text-anchor="middle" class="svg-muted">墙</text>
          <rect x="${left}" y="${wallY}" width="${w}" height="${h}" fill="#e5eff0"/>
          <path d="M ${left} ${wallY} V ${bottom} H ${left + w} V ${wallY}" fill="none" stroke="${ACCENT}" stroke-width="3" stroke-linejoin="round"/>
          ${label}
        </svg>`;
    }

    function drawChart() {
      const W = 560, H = 176;
      const pad = { l: 42, r: 14, t: 18, b: 28 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const xMax = L / 2;
      const maxArea = (L * L) / 8;
      const yMax = Math.ceil((maxArea * 1.12) / 10) * 10;
      const sx = (v) => pad.l + (v / xMax) * pw;
      const sy = (v) => pad.t + ph - (v / yMax) * ph;
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const v = (i / 72) * xMax;
        pts.push(`${sx(v).toFixed(1)},${sy(v * (L - 2 * v)).toFixed(1)}`);
      }
      const area = x * (L - 2 * x);
      const optX = L / 4;
      const yTicks = [0, yMax / 2, yMax];
      let grid = '';
      for (const t of yTicks) {
        grid += `<line x1="${pad.l}" y1="${sy(t)}" x2="${W - pad.r}" y2="${sy(t)}" stroke="${GRID}" stroke-width="1"/>`;
        grid += `<text x="${pad.l - 8}" y="${sy(t) + 4}" text-anchor="end" class="svg-tick">${esc(fmt(t))}</text>`;
      }
      let peak = '';
      if (touched) {
        peak = `<line x1="${sx(optX)}" y1="${sy(maxArea) + 8}" x2="${sx(optX)}" y2="${sy(0)}" stroke="#9aaba5" stroke-width="1" stroke-dasharray="3 4"/>
          <text x="${sx(optX) + 7}" y="${sy(maxArea) - 8}" class="svg-ink">最大 ${esc(fmt(maxArea))}</text>`;
      }
      q('chart').innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="当栅栏总长 ${L} 米时，面积在宽 ${fmt(optX)} 米处达到最大值 ${fmt(maxArea)} 平方米">
          ${grid}
          <line x1="${pad.l}" y1="${sy(0)}" x2="${W - pad.r}" y2="${sy(0)}" stroke="#b8c4bf" stroke-width="1"/>
          <polyline points="${pts.join(' ')}" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
          ${peak}
          <circle cx="${sx(x)}" cy="${sy(area)}" r="4.5" fill="${ACCENT}" stroke="#ffffff" stroke-width="1.5"/>
          <text x="${pad.l}" y="${H - 8}" class="svg-tick">0</text>
          <text x="${sx(optX)}" y="${H - 8}" text-anchor="middle" class="svg-tick">${esc(fmt(optX))}</text>
          <text x="${W - pad.r}" y="${H - 8}" text-anchor="end" class="svg-tick">${esc(fmt(xMax))} 米</text>
        </svg>`;
    }

    function update(mark) {
      if (mark) {
        touched = true;
        if (options.onInteract) options.onInteract();
      }
      const long = L - 2 * x;
      const area = x * long;
      const maxX = L / 4;
      const maxArea = (L * L) / 8;
      const xMaxValue = L / 2 - 0.5;
      q('area').textContent = fmt(area);
      q('formula').textContent = `A(${fmt(x)}) = ${fmt(x)} × (${L} − 2 × ${fmt(x)}) = ${fmt(area)}`;
      q('lout').textContent = `${L} 米`;
      q('xout').textContent = `${fmt(x)} 米`;
      q('length').textContent = `${fmt(long)} 米`;
      q('domain').textContent = `0 < x < ${L / 2}`;
      q('max').textContent = `x = ${fmt(maxX)} 时 ${fmt(maxArea)} 平方米`;
      q('xmax').textContent = `最大 ${fmt(xMaxValue)} 米`;
      xInput.max = String(xMaxValue);
      lInput.value = String(L);
      xInput.value = String(x);
      drawGarden();
      drawChart();
    }

    lInput.addEventListener('input', () => {
      L = Number(lInput.value);
      const maxX = L / 2 - 0.5;
      if (x > maxX) x = maxX;
      xInput.max = String(maxX);
      update(true);
    });
    xInput.addEventListener('input', () => {
      x = Number(xInput.value);
      update(true);
    });
    q('best').addEventListener('click', () => {
      x = L / 4;
      update(true);
    });

    update(false);
    return { destroy() {} };
  }

  /* ------------------------------------------------------------------ */
  /* 2. 资格判定台                                                       */
  /* ------------------------------------------------------------------ */
  function eligibilityLab(mount, options) {
    const state = { A: true, B: false, C: true, mode: 'correct' };
    let first = false;

    mount.innerHTML = `
      <div class="lab-grid lab-grid-logic">
        <div class="lab-visual">
          <div class="seg" role="group" aria-label="选择要检验的表达式">
            <button type="button" class="seg-btn is-active" data-elig="mode" data-value="correct" aria-pressed="true">正确规则 A &amp;&amp; (B || C)</button>
            <button type="button" class="seg-btn" data-elig="mode" data-value="wrong" aria-pressed="false">漏掉括号 A &amp;&amp; B || C</button>
          </div>
          <div class="logic-verdict">
            <span class="readout-label">按当前条件，判定结果是</span>
            <div class="logic-result" data-elig="verdict">可以选课</div>
            <div class="readout-formula" data-elig="expr"></div>
          </div>
          <div class="logic-diagram" data-elig="diagram"></div>
          <p class="logic-caption" data-elig="caption"></p>
        </div>
        <div class="lab-side">
          <div class="switch-list" role="group" aria-label="三个条件的真假">
            <button type="button" class="switch-row" role="switch" aria-checked="true" data-elig="A">
              <span class="switch-copy"><strong>A</strong><span>先修课已修完</span></span>
              <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>
            </button>
            <button type="button" class="switch-row" role="switch" aria-checked="false" data-elig="B">
              <span class="switch-copy"><strong>B</strong><span>测验至少 60 分</span></span>
              <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>
            </button>
            <button type="button" class="switch-row" role="switch" aria-checked="true" data-elig="C">
              <span class="switch-copy"><strong>C</strong><span>老师批准</span></span>
              <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>
            </button>
          </div>
          <div class="truth-wrap">
            <div class="chart-head"><h3>八行真值表</h3><span class="meta">当前行已标出</span></div>
            <table class="truth-table">
              <thead><tr><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col">正确</th><th scope="col">漏括号</th></tr></thead>
              <tbody data-elig="tbody"></tbody>
            </table>
          </div>
        </div>
      </div>`;

    const q = (name) => mount.querySelector(`[data-elig="${name}"]`);

    function values() {
      return state.mode === 'correct'
        ? state.A && (state.B || state.C)
        : (state.A && state.B) || state.C;
    }

    function diagram() {
      const correct = state.mode === 'correct';
      const result = values();
      const fillVar = (v) => (v ? '#e3eeee' : '#ffffff');
      const varNode = (label, value, y) => `
        <rect x="16" y="${y}" width="92" height="30" rx="6" fill="${fillVar(value)}" stroke="#c7d1cd" stroke-width="1"/>
        <text x="62" y="${y + 19.5}" text-anchor="middle" class="logic-node-text">${label} ${value ? '真' : '假'}</text>`;
      const opNode = (cx, cy, label) => `
        <circle cx="${cx}" cy="${cy}" r="21" fill="#ffffff" stroke="#c7d1cd" stroke-width="1"/>
        <text x="${cx}" y="${cy + 4.5}" text-anchor="middle" class="logic-op-text">${label}</text>`;
      const outFill = result ? ACCENT : '#dfe6e2';
      const outText = result ? '#ffffff' : '#46504c';
      const outX = correct ? 398 : 398;
      const outY = correct ? 53 : 103;
      const outNode = `
        <rect x="${outX}" y="${outY}" width="88" height="30" rx="6" fill="${outFill}"/>
        <text x="${outX + 44}" y="${outY + 19.5}" text-anchor="middle" class="logic-out-text" fill="${outText}">${result ? '可以选课' : '不能选课'}</text>`;
      let paths = '';
      let ops = '';
      let extra = '';
      if (correct) {
        paths = `
          <path d="M108 39 H300 V58 H330"/>
          <path d="M108 100 H195 V110 L224 110"/>
          <path d="M108 161 H195 V126 L224 126"/>
          <path d="M261 118 H300 V78 H330"/>
          <path d="M369 68 H398"/>`;
        ops = opNode(242, 118, '或') + opNode(348, 68, '且');
        extra = `<text x="16" y="192" class="svg-tick">先算括号里的“或”，再和 A 做“且”</text>`;
      } else {
        paths = `
          <path d="M108 39 H200 V58 H232"/>
          <path d="M108 100 H195 V79 H232"/>
          <path d="M271 68 H302 V108 H331"/>
          <path d="M108 161 H300 V127 H331"/>
          <path d="M371 118 H398"/>`;
        ops = opNode(250, 68, '且') + opNode(352, 118, '或');
        extra = `<text x="16" y="192" class="svg-tick">先算 A 且 B，再把结果和 C 做“或”</text>`;
      }
      q('diagram').innerHTML = `
        <svg viewBox="0 0 500 202" class="svg-logic" role="img" aria-label="${correct ? '正确规则的逻辑结构' : '漏掉括号后的逻辑结构'}">
          <g fill="none" stroke="#aebdb8" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${paths}</g>
          ${varNode('A', state.A, 24)}
          ${varNode('B', state.B, 85)}
          ${varNode('C', state.C, 146)}
          ${ops}
          ${outNode}
          ${extra}
        </svg>`;
    }

    function update(mark) {
      if (mark && !first) {
        first = true;
        if (options.onInteract) options.onInteract();
      }
      const result = values();
      const correct = state.A && (state.B || state.C);
      const wrong = (state.A && state.B) || state.C;
      const verdict = q('verdict');
      verdict.textContent = result ? '可以选课' : '不能选课';
      verdict.classList.toggle('is-yes', result);
      verdict.classList.toggle('is-no', !result);
      const expr = state.mode === 'correct'
        ? `${state.A} && (${state.B} || ${state.C})`
        : `${state.A} && ${state.B} || ${state.C}`;
      q('expr').textContent = `${expr} → ${result}`;
      for (const key of ['A', 'B', 'C']) {
        const btn = q(key);
        btn.setAttribute('aria-checked', String(state[key]));
        btn.classList.toggle('is-on', state[key]);
      }
      mount.querySelectorAll('[data-elig="mode"]').forEach((btn) => {
        const active = btn.dataset.value === state.mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      let rows = '';
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            const ok = a && (b || c);
            const bad = (a && b) || c;
            const current = a === state.A && b === state.B && c === state.C;
            const diff = ok !== bad;
            const cell = (v, isDiff) => `<td class="tt-val ${v ? 'is-true' : 'is-false'} ${isDiff ? 'is-diff' : ''}">${v ? '真' : '假'}</td>`;
            rows += `<tr class="${current ? 'is-current' : ''}">
              <th scope="row">${a ? '真' : '假'}</th><th scope="row">${b ? '真' : '假'}</th><th scope="row">${c ? '真' : '假'}</th>
              ${cell(ok, false)}${cell(bad, diff)}
            </tr>`;
          }
        }
      }
      q('tbody').innerHTML = rows;
      diagram();
      q('caption').textContent = state.mode === 'correct'
        ? '正确规则：A 为真，并且 B、C 中至少一个为真。'
        : '漏括号后：A 且 B 先算，C 只要为真就能单独放行。标色的两行与正确规则不同。';
    }

    mount.querySelectorAll('[data-elig="mode"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.value;
        update(true);
      });
    });
    for (const key of ['A', 'B', 'C']) {
      q(key).addEventListener('click', () => {
        state[key] = !state[key];
        update(true);
      });
    }

    update(false);
    return { destroy() {} };
  }

  /* ------------------------------------------------------------------ */
  /* 3. 跳格子                                                           */
  /* ------------------------------------------------------------------ */
  function climbLab(mount, options) {
    const ways = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233];
    let n = 6;
    let first = false;

    mount.innerHTML = `
      <div class="lab-grid lab-grid-climb">
        <div class="lab-visual">
          <div class="lab-readout">
            <span class="readout-label">跳上 <span data-climb="n">6</span> 级台阶的跳法</span>
            <div class="readout-value"><span data-climb="ways">13</span><span class="readout-unit">种</span></div>
            <div class="readout-formula" data-climb="formula"></div>
          </div>
          <div class="chart-block">
            <div class="chart-head"><h3>跳法数随台阶数增长</h3><span class="meta">柱顶数字是 f(k)</span></div>
            <div data-climb="bars" role="img" aria-label="跳法数柱状图"></div>
          </div>
        </div>
        <div class="lab-side">
          <div class="control">
            <div class="control-head"><label for="climbN">台阶数 n</label><output for="climbN" data-climb="nout">6 级</output></div>
            <input type="range" id="climbN" min="1" max="12" step="1" value="6" data-climb="nInput">
            <div class="range-ends"><span>1 级</span><span>12 级</span></div>
          </div>
          <div class="climb-breakdown" data-climb="breakdown"></div>
          <dl class="fact-list">
            <div><dt>起点</dt><dd>f(1) = 1，f(2) = 2</dd></div>
            <div><dt>关系</dt><dd>f(n) = f(n − 1) + f(n − 2)</dd></div>
            <div><dt>第 12 级</dt><dd class="num">233 种</dd></div>
          </dl>
        </div>
      </div>`;

    const q = (name) => mount.querySelector(`[data-climb="${name}"]`);

    function drawBars() {
      const W = 560, H = 230;
      const pad = { l: 36, r: 10, t: 22, b: 30 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const yMax = 250;
      const slot = pw / 12;
      const barW = Math.min(26, slot * 0.58);
      const base = pad.t + ph;
      let grid = '';
      for (const t of [0, 50, 100, 150, 200, 250]) {
        const y = base - (t / yMax) * ph;
        grid += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="${GRID}" stroke-width="1"/>`;
        if (t > 0) grid += `<text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" class="svg-tick">${t}</text>`;
      }
      let bars = '';
      let labels = '';
      for (let k = 1; k <= 12; k++) {
        const cx = pad.l + (k - 0.5) * slot;
        labels += `<text x="${cx}" y="${H - 9}" text-anchor="middle" class="svg-tick">${k}</text>`;
        if (k <= n) {
          const h = Math.max((ways[k] / yMax) * ph, 1.5);
          const y = base - h;
          bars += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="${k === n ? ACCENT : '#c8d8d4'}"/>`;
          bars += `<text x="${cx}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="svg-tick">${ways[k]}</text>`;
        }
      }
      q('bars').innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="从 1 级到 ${n} 级的跳法数，当前 ${n} 级有 ${ways[n]} 种">
          ${grid}
          <line x1="${pad.l}" y1="${base}" x2="${W - pad.r}" y2="${base}" stroke="#b6c3be" stroke-width="1"/>
          ${bars}
          ${labels}
        </svg>`;
    }

    function update(mark) {
      if (mark && !first) {
        first = true;
        if (options.onInteract) options.onInteract();
      }
      q('n').textContent = String(n);
      q('ways').textContent = String(ways[n]);
      q('nout').textContent = `${n} 级`;
      q('nInput').value = String(n);
      if (n === 1 || n === 2) {
        q('formula').textContent = `起点：f(${n}) = ${ways[n]}`;
        q('breakdown').innerHTML = `<div class="climb-base"><strong>这是递推的起点</strong><p>${n === 1 ? '1 级台阶只有一种跳法：跨 1 级。' : '2 级台阶有两种跳法：一次跨 2 级，或两次各跨 1 级。'} 没有更小的台阶可以再拆了，所以直接写出答案。</p></div>`;
      } else {
        q('formula').textContent = `f(${n}) = f(${n - 1}) + f(${n - 2}) = ${ways[n - 1]} + ${ways[n - 2]} = ${ways[n]}`;
        q('breakdown').innerHTML = `
          <div class="split-row">
            <span class="split-tag">+1</span>
            <div class="split-copy"><strong>最后跨 1 级</strong><span>从第 ${n - 1} 级出发，有 f(${n - 1}) 种</span></div>
            <span class="split-value">${ways[n - 1]}</span>
          </div>
          <div class="split-row">
            <span class="split-tag">+2</span>
            <div class="split-copy"><strong>最后跨 2 级</strong><span>从第 ${n - 2} 级出发，有 f(${n - 2}) 种</span></div>
            <span class="split-value">${ways[n - 2]}</span>
          </div>
          <div class="split-total"><span>两类相加</span><strong>${ways[n - 1]} + ${ways[n - 2]} = ${ways[n]} 种</strong></div>`;
      }
      drawBars();
    }

    q('nInput').addEventListener('input', (event) => {
      n = Number(event.target.value);
      update(true);
    });

    update(false);
    return { destroy() {} };
  }

  /* ------------------------------------------------------------------ */
  /* 4. 生日实验室                                                       */
  /* ------------------------------------------------------------------ */
  function birthdayLab(mount, options) {
    const state = { n: 23, trials: 0, hits: 0, room: [], first: false };
    const makeRoom = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 365));
    state.room = makeRoom(state.n);

    mount.innerHTML = `
      <div class="lab-grid lab-grid-birthday">
        <div class="lab-visual">
          <div class="chart-block">
            <div class="chart-head">
              <h3>至少一对同生日的概率</h3>
              <div class="chart-legend">
                <span><i class="legend-line legend-a"></i>理论概率</span>
                <span data-birth="empLegend" hidden><i class="legend-dot"></i>模拟频率</span>
              </div>
            </div>
            <div data-birth="chart" role="img" aria-label="生日问题的理论概率曲线"></div>
          </div>
        </div>
        <div class="lab-side">
          <div class="readout-pair">
            <div class="lab-readout">
              <span class="readout-label">理论概率</span>
              <div class="readout-value"><span data-birth="theory">50.7</span><span class="readout-unit">%</span></div>
            </div>
            <div class="lab-readout">
              <span class="readout-label">模拟频率</span>
              <div class="readout-value"><span data-birth="emp">–</span><span class="readout-unit" data-birth="empUnit" hidden>%</span></div>
              <div class="readout-formula" data-birth="trials">还没有模拟</div>
            </div>
          </div>
          <div class="control">
            <div class="control-head"><label for="birthN">教室里的人数 n</label><output for="birthN" data-birth="nout">23 人</output></div>
            <input type="range" id="birthN" min="2" max="60" step="1" value="23" data-birth="nInput">
            <div class="range-ends"><span>2 人</span><span>60 人</span></div>
          </div>
          <div class="button-row">
            <button type="button" class="btn btn-primary" data-birth="sim">模拟 200 间教室</button>
            <button type="button" class="btn btn-ghost" data-birth="reset">清空模拟</button>
          </div>
          <p class="lab-note">每间教室随机生成 n 个生日。一年按 365 天计，忽略闰年与真实出生分布；重复模拟，频率会在理论值附近摆动。</p>
        </div>
      </div>
      <div class="classroom">
        <div class="chart-head"><h3>这间教室的生日</h3><span class="meta" data-birth="roomMeta"></span></div>
        <div class="birth-chips" data-birth="room"></div>
      </div>`;

    const q = (name) => mount.querySelector(`[data-birth="${name}"]`);

    function drawChart() {
      const W = 560, H = 212;
      const pad = { l: 42, r: 14, t: 14, b: 28 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const sx = (v) => pad.l + ((v - 2) / 58) * pw;
      const sy = (v) => pad.t + ph - v * ph;
      let grid = '';
      for (const t of [0, 25, 50, 75, 100]) {
        grid += `<line x1="${pad.l}" y1="${sy(t / 100)}" x2="${W - pad.r}" y2="${sy(t / 100)}" stroke="${GRID}" stroke-width="1"/>`;
        grid += `<text x="${pad.l - 8}" y="${sy(t / 100) + 4}" text-anchor="end" class="svg-tick">${t}%</text>`;
      }
      let pts = [];
      for (let k = 2; k <= 60; k++) pts.push(`${sx(k).toFixed(1)},${sy(sharedBirthdayChance(k)).toFixed(1)}`);
      let ticks = '';
      for (const k of [2, 10, 20, 30, 40, 50, 60]) {
        const anchor = k === 2 ? 'start' : k === 60 ? 'end' : 'middle';
        ticks += `<text x="${sx(k)}" y="${H - 8}" text-anchor="${anchor}" class="svg-tick">${k}</text>`;
      }
      const theory = sharedBirthdayChance(state.n);
      let marks = `<circle cx="${sx(state.n)}" cy="${sy(theory)}" r="4.5" fill="${ACCENT}" stroke="#ffffff" stroke-width="1.5"/>`;
      if (state.trials > 0) {
        const emp = state.hits / state.trials;
        marks += `<circle cx="${sx(state.n)}" cy="${sy(emp)}" r="4" fill="${INK}" stroke="#ffffff" stroke-width="1.5"/>`;
      }
      q('chart').innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="理论概率曲线，${state.n} 人时理论概率 ${(theory * 100).toFixed(1)}%">
          ${grid}
          <line x1="${pad.l}" y1="${sy(0)}" x2="${W - pad.r}" y2="${sy(0)}" stroke="#b6c3be" stroke-width="1"/>
          <polyline points="${pts.join(' ')}" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
          ${marks}
          ${ticks}
        </svg>`;
    }

    function drawRoom() {
      const counts = new Map();
      for (const d of state.room) counts.set(d, (counts.get(d) || 0) + 1);
      const dupDays = [...counts.entries()].filter(([, c]) => c > 1);
      const dupPeople = dupDays.reduce((sum, [, c]) => sum + c, 0);
      q('roomMeta').textContent = dupDays.length
        ? `${state.n} 人，${dupDays.length} 天重复，涉及 ${dupPeople} 人`
        : `${state.n} 人，没有重复`;
      q('room').innerHTML = state.room.map((d) => {
        const c = counts.get(d);
        return `<span class="birth-chip ${c > 1 ? 'is-dup' : ''}" ${c > 1 ? `title="这一天出现了 ${c} 次"` : ''}>${dayLabel(d)}${c > 1 ? `<span class="dup-count">×${c}</span>` : ''}</span>`;
      }).join('');
    }

    function update(mark) {
      if (mark && !state.first) {
        state.first = true;
        if (options.onInteract) options.onInteract();
      }
      const theory = sharedBirthdayChance(state.n);
      q('theory').textContent = (theory * 100).toFixed(1);
      q('nout').textContent = `${state.n} 人`;
      q('nInput').value = String(state.n);
      q('empLegend').hidden = state.trials === 0;
      q('empUnit').hidden = state.trials === 0;
      q('emp').textContent = state.trials > 0 ? ((state.hits / state.trials) * 100).toFixed(1) : '–';
      q('trials').textContent = state.trials > 0
        ? `${state.trials} 间教室，${state.hits} 间出现同生日`
        : '还没有模拟';
      q('sim').disabled = false;
      drawChart();
      drawRoom();
    }

    q('nInput').addEventListener('input', (event) => {
      state.n = Number(event.target.value);
      state.trials = 0;
      state.hits = 0;
      state.room = makeRoom(state.n);
      update(true);
    });
    q('sim').addEventListener('click', () => {
      let lastRoom = null;
      for (let t = 0; t < 200; t++) {
        const room = makeRoom(state.n);
        lastRoom = room;
        const seen = new Set();
        let hit = false;
        for (const d of room) {
          if (seen.has(d)) { hit = true; break; }
          seen.add(d);
        }
        if (hit) state.hits++;
        state.trials++;
      }
      state.room = lastRoom;
      update(true);
    });
    q('reset').addEventListener('click', () => {
      state.trials = 0;
      state.hits = 0;
      state.room = makeRoom(state.n);
      update(true);
    });

    update(false);
    return { destroy() {} };
  }

  /* ------------------------------------------------------------------ */
  /* 5. 猜数裁判                                                         */
  /* ------------------------------------------------------------------ */
  function binaryLab(mount, options) {
    const state = { target: 37, lo: 1, hi: 100, steps: 0, lastGuess: null, done: false, log: [], timer: null, first: false };

    mount.innerHTML = `
      <div class="lab-grid lab-grid-binary">
        <div class="lab-visual">
          <div class="binary-top">
            <div class="lab-readout">
              <span class="readout-label">目标数</span>
              <div class="readout-value"><span data-bin="target">37</span></div>
            </div>
            <div class="binary-state">
              <div class="state-cell"><span>lo</span><strong data-bin="lo">1</strong></div>
              <div class="state-cell"><span>hi</span><strong data-bin="hi">100</strong></div>
              <div class="state-cell"><span>上一猜</span><strong data-bin="last">–</strong></div>
              <div class="state-cell"><span>已猜次数</span><strong data-bin="steps">0</strong></div>
            </div>
          </div>
          <div class="number-grid" data-bin="grid" role="img" aria-label="1 到 100 的候选数格子"></div>
          <div class="log-head"><h3>查找过程</h3><span class="meta" data-bin="rangeMeta">候选范围 1 到 100</span></div>
          <div class="binary-log" data-bin="log" aria-live="polite"></div>
        </div>
        <div class="lab-side">
          <div class="control">
            <div class="control-head"><label for="binTarget">把目标数设为</label><output for="binTarget" data-bin="tout">37</output></div>
            <input type="range" id="binTarget" min="1" max="100" step="1" value="37" data-bin="targetInput">
            <div class="range-ends"><span>1</span><span>100</span></div>
          </div>
          <div class="button-row">
            <button type="button" class="btn btn-primary" data-bin="step">下一步</button>
            <button type="button" class="btn btn-secondary" data-bin="auto">自动执行</button>
            <button type="button" class="btn btn-ghost" data-bin="reset">重置</button>
          </div>
          <dl class="fact-list">
            <div><dt>100 个数最坏需要</dt><dd>7 次</dd></div>
            <div><dt>逐个查找最坏需要</dt><dd>100 次</dd></div>
            <div><dt>每次比较之后</dt><dd>候选范围至多减半</dd></div>
          </dl>
          <p class="lab-note">每次猜中点。猜中即结束；否则排除中点以及不可能的一半。注意观察 lo 和 hi 怎样向中间靠拢。</p>
        </div>
      </div>`;

    const q = (name) => mount.querySelector(`[data-bin="${name}"]`);

    function stopTimer() {
      if (state.timer) {
        clearInterval(state.timer);
        state.timer = null;
      }
    }

    function reset(keepTarget) {
      stopTimer();
      state.lo = 1;
      state.hi = 100;
      state.steps = 0;
      state.lastGuess = null;
      state.done = false;
      state.log = [];
      if (!keepTarget) state.target = 37;
      update();
    }

    function step(auto) {
      if (state.done) return;
      const mid = Math.floor((state.lo + state.hi) / 2);
      state.steps++;
      state.lastGuess = mid;
      if (mid === state.target) {
        state.done = true;
        state.log.push({ step: state.steps, guess: mid, text: '对了！', done: true });
      } else if (mid < state.target) {
        const oldHi = state.hi;
        state.log.push({ step: state.steps, guess: mid, text: `小了，范围缩到 ${mid + 1} 到 ${oldHi}。` });
        state.lo = mid + 1;
      } else {
        const oldLo = state.lo;
        state.log.push({ step: state.steps, guess: mid, text: `大了，范围缩到 ${oldLo} 到 ${mid - 1}。` });
        state.hi = mid - 1;
      }
      if (state.done) stopTimer();
      update();
      if (!auto && options.onInteract) {
        if (!state.first) { state.first = true; options.onInteract(); }
      }
    }

    function update(mark) {
      if (mark && !state.first) {
        state.first = true;
        if (options.onInteract) options.onInteract();
      }
      q('target').textContent = String(state.target);
      q('tout').textContent = String(state.target);
      q('targetInput').value = String(state.target);
      q('targetInput').disabled = Boolean(state.timer);
      q('lo').textContent = String(state.lo);
      q('hi').textContent = String(state.hi);
      q('last').textContent = state.lastGuess === null ? '–' : String(state.lastGuess);
      q('steps').textContent = String(state.steps);
      q('rangeMeta').textContent = state.done ? `第 ${state.steps} 次猜中 ${state.target}` : `候选范围 ${state.lo} 到 ${state.hi}`;
      let cells = '';
      for (let k = 1; k <= 100; k++) {
        let cls = 'num-cell';
        if (state.done && k === state.target) cls += ' is-found';
        else if (k === state.lastGuess) cls += ' is-guessed';
        else if (k >= state.lo && k <= state.hi) cls += ' is-range';
        else cls += ' is-out';
        cells += `<span class="${cls}">${k}</span>`;
      }
      q('grid').innerHTML = cells;
      if (state.log.length) {
        q('log').innerHTML = state.log.map((entry) => `<div class="log-row ${entry.done ? 'is-done' : ''}"><span class="log-step">第 ${entry.step} 次</span><span>猜 ${entry.guess}，${esc(entry.text)}</span></div>`).join('');
        q('log').scrollTop = q('log').scrollHeight;
      } else {
        q('log').innerHTML = '<p class="log-empty">还没有开始。点“下一步”，看算法每次排除哪一半。</p>';
      }
      q('step').disabled = state.done || Boolean(state.timer);
      q('auto').disabled = state.done;
      q('auto').textContent = state.timer ? '暂停' : state.done ? '已结束' : state.steps > 0 ? '继续' : '自动执行';
    }

    q('step').addEventListener('click', () => step(false));
    q('auto').addEventListener('click', () => {
      if (state.done) return;
      if (state.timer) {
        stopTimer();
        update();
        return;
      }
      if (!state.first) { state.first = true; if (options.onInteract) options.onInteract(); }
      state.timer = setInterval(() => {
        if (state.done) { stopTimer(); update(); return; }
        step(true);
      }, 560);
      update();
    });
    q('reset').addEventListener('click', () => reset(true));
    q('targetInput').addEventListener('input', (event) => {
      stopTimer();
      state.target = Number(event.target.value);
      reset(true);
      if (!state.first) { state.first = true; if (options.onInteract) options.onInteract(); }
    });

    update();
    return {
      destroy() { stopTimer(); }
    };
  }

  /* ------------------------------------------------------------------ */
  /* 6. 跑腿比价                                                         */
  /* ------------------------------------------------------------------ */
  function deliveryLab(mount, options) {
    let d = 8;
    let first = false;
    const costA = (v) => 6 + 2 * v;
    const costB = (v) => 10 + 1.2 * v;

    mount.innerHTML = `
      <div class="lab-grid lab-grid-delivery">
        <div class="lab-visual">
          <div class="chart-block">
            <div class="chart-head">
              <h3>两家费用随距离的变化</h3>
              <div class="chart-legend">
                <span><i class="legend-line legend-a"></i>甲：2d + 6</span>
                <span><i class="legend-line legend-b"></i>乙：1.2d + 10</span>
              </div>
            </div>
            <div data-deliv="chart" role="img" aria-label="甲、乙两家费用随距离变化的直线图"></div>
          </div>
        </div>
        <div class="lab-side">
          <div class="readout-pair">
            <div class="lab-readout">
              <span class="readout-label">甲的费用</span>
              <div class="readout-value"><span data-deliv="a">22.0</span><span class="readout-unit">元</span></div>
              <div class="readout-formula" data-deliv="fa"></div>
            </div>
            <div class="lab-readout">
              <span class="readout-label">乙的费用</span>
              <div class="readout-value"><span data-deliv="b">19.6</span><span class="readout-unit">元</span></div>
              <div class="readout-formula" data-deliv="fb"></div>
            </div>
          </div>
          <div class="decision-callout" data-deliv="callout">乙便宜 2.4 元</div>
          <div class="control">
            <div class="control-head"><label for="delivD">距离 d</label><output for="delivD" data-deliv="dout">8 公里</output></div>
            <input type="range" id="delivD" min="0" max="20" step="0.5" value="8" data-deliv="dInput">
            <div class="range-ends"><span>0 公里</span><span>20 公里</span></div>
          </div>
          <dl class="fact-list">
            <div><dt>交点</dt><dd>d = 5 公里，16 元</dd></div>
            <div><dt>甲更便宜</dt><dd>0 ≤ d &lt; 5</dd></div>
            <div><dt>乙更便宜</dt><dd>d &gt; 5</dd></div>
          </dl>
          <p class="lab-note">两条直线的交点就是分界线。拖动距离，看看交点左边、正好在交点上、交点右边分别发生什么。</p>
        </div>
      </div>`;

    const q = (name) => mount.querySelector(`[data-deliv="${name}"]`);

    function drawChart() {
      const W = 600, H = 276;
      const pad = { l: 46, r: 22, t: 22, b: 36 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const sx = (v) => pad.l + (v / 20) * pw;
      const sy = (v) => pad.t + ph - (v / 50) * ph;
      let grid = '';
      for (const t of [0, 10, 20, 30, 40, 50]) {
        grid += `<line x1="${pad.l}" y1="${sy(t)}" x2="${W - pad.r}" y2="${sy(t)}" stroke="${GRID}" stroke-width="1"/>`;
        grid += `<text x="${pad.l - 8}" y="${sy(t) + 4}" text-anchor="end" class="svg-tick">${t}</text>`;
      }
      let ticks = '';
      for (const t of [0, 5, 10, 15, 20]) {
        const anchor = t === 0 ? 'start' : t === 20 ? 'end' : 'middle';
        ticks += `<text x="${sx(t)}" y="${H - 10}" text-anchor="${anchor}" class="svg-tick">${t} 公里</text>`;
      }
      const a = costA(d), b = costB(d);
      const ix = sx(5), iy = sy(16);
      let cur = '';
      if (Math.abs(d - 5) > 1e-9) {
        cur = `
          <line x1="${sx(d)}" y1="${pad.t}" x2="${sx(d)}" y2="${sy(0)}" stroke="#9baba6" stroke-width="1" stroke-dasharray="3 4"/>
          <circle cx="${sx(d)}" cy="${sy(a)}" r="4.5" fill="${ACCENT}" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="${sx(d)}" cy="${sy(b)}" r="4.5" fill="${BLUE}" stroke="#ffffff" stroke-width="1.5"/>`;
      }
      q('chart').innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="甲费用 2d 加 6，乙费用 1.2d 加 10，两条直线在 5 公里、16 元处相交">
          ${grid}
          <line x1="${pad.l}" y1="${sy(0)}" x2="${W - pad.r}" y2="${sy(0)}" stroke="#b6c3be" stroke-width="1"/>
          <path d="M ${sx(0)} ${sy(costA(0))} L ${sx(20)} ${sy(costA(20))}" fill="none" stroke="${ACCENT}" stroke-width="2"/>
          <path d="M ${sx(0)} ${sy(costB(0))} L ${sx(20)} ${sy(costB(20))}" fill="none" stroke="${BLUE}" stroke-width="2"/>
          <line x1="${ix}" y1="${iy}" x2="${ix}" y2="${sy(0)}" stroke="#8fa09b" stroke-width="1" stroke-dasharray="3 4"/>
          <line x1="${pad.l}" y1="${iy}" x2="${ix}" y2="${iy}" stroke="#8fa09b" stroke-width="1" stroke-dasharray="3 4"/>
          <circle cx="${ix}" cy="${iy}" r="4" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
          <text x="${ix + 8}" y="${sy(34)}" class="svg-ink">交点：5 公里，16 元</text>
          ${cur}
          ${ticks}
        </svg>`;
    }

    function update(mark) {
      if (mark && !first) {
        first = true;
        if (options.onInteract) options.onInteract();
      }
      const a = costA(d), b = costB(d);
      q('a').textContent = a.toFixed(1);
      q('b').textContent = b.toFixed(1);
      q('fa').textContent = `2 × ${fmt(d)} + 6`;
      q('fb').textContent = `1.2 × ${fmt(d)} + 10`;
      q('dout').textContent = `${fmt(d)} 公里`;
      q('dInput').value = String(d);
      const callout = q('callout');
      if (Math.abs(a - b) < 1e-9) {
        callout.textContent = `两家同价，都是 ${a.toFixed(1)} 元`;
        callout.classList.add('is-tie');
      } else if (a < b) {
        callout.textContent = `甲便宜 ${(b - a).toFixed(1)} 元`;
        callout.classList.remove('is-tie');
      } else {
        callout.textContent = `乙便宜 ${(a - b).toFixed(1)} 元`;
        callout.classList.remove('is-tie');
      }
      drawChart();
    }

    q('dInput').addEventListener('input', (event) => {
      d = Number(event.target.value);
      update(true);
    });

    update(false);
    return { destroy() {} };
  }

  const factories = {
    abstraction: fenceLab,
    logic: eligibilityLab,
    recurrence: climbLab,
    probability: birthdayLab,
    algorithm: binaryLab,
    modeling: deliveryLab
  };

  window.XL_LABS = {
    create(lessonId, mount, options) {
      const factory = factories[lessonId];
      if (!factory || !mount) return { destroy() {} };
      return factory(mount, options || {});
    }
  };
})();

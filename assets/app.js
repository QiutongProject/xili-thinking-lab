/* 析理 · 应用主程序
   无构建、无依赖的单页应用：hash 路由、本机进度、六个推演台、代码实战与复盘。 */
(function () {
  'use strict';

  const DATA = window.XL_CURRICULUM;
  const LESSONS = DATA.lessons;
  const STAGES = DATA.course.stages;
  const STORAGE_KEY = 'xili.state.v1';
  const TABS = [
    { key: 'concept', label: '概念', stage: 'read' },
    { key: 'lab', label: '推演', stage: 'lab' },
    { key: 'practice', label: '实战', stage: 'code' },
    { key: 'quiz', label: '检验', stage: 'quiz' }
  ];
  const TAB_BY_STAGE = { read: 'concept', lab: 'lab', code: 'practice', quiz: 'quiz' };
  const STAGE_BY_TAB = { concept: 'read', lab: 'lab', practice: 'code', quiz: 'quiz' };
  const STAGE_LABEL = {};
  STAGES.forEach((s) => { STAGE_LABEL[s.id] = s.label; });

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const ICONS = {
    path: '<circle cx="8" cy="8" r="5.6"/><path d="M10.3 5.7 9.1 9.1 5.7 10.3 6.9 6.9Z"/>',
    lab: '<path d="M6.2 2.5h3.6M6.9 2.5v3.1L3.5 11.5c-.7 1.2.2 2.4 1.6 2.4h5.8c1.4 0 2.3-1.2 1.6-2.4L9.1 5.6V2.5"/><path d="M5.1 10.2h5.8"/>',
    practice: '<path d="M5.6 4 2.6 8l3 4M10.4 4l3 4-3 4M9.1 3.5 6.9 12.5"/>',
    review: '<rect x="3" y="2.5" width="10" height="11" rx="1.6"/><path d="M5.6 6h4.8M5.6 8.5h4.8M5.6 11h3.1"/>',
    search: '<circle cx="7" cy="7" r="4.2"/><path d="m10.2 10.2 3 3"/>',
    menu: '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>',
    close: '<path d="m3.5 3.5 9 9M12.5 3.5l-9 9"/>',
    arrowRight: '<path d="M3 8h9.2M8.6 4.4 12.2 8l-3.6 3.6"/>',
    check: '<path d="m3 8.4 3.3 3.2L13 4.8"/>',
    x: '<path d="m4 4 8 8M12 4l-8 8"/>',
    reset: '<path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5M3 3v3h3"/>',
    bulb: '<path d="M6.1 12.5h3.8M6.9 14.6h2.2M8 2.4a4 4 0 0 0-2.5 7.1c.6.5.9 1 .9 1.4h3.2c0-.4.3-.9.9-1.4A4 4 0 0 0 8 2.4Z"/>',
    help: '<circle cx="8" cy="8" r="5.7"/><path d="M6.1 6.2a1.95 1.95 0 1 1 2.9 1.7c-.7.4-1 .8-1 1.5"/><circle cx="8" cy="11.3" r=".7" fill="currentColor" stroke="none"/>',
    arrowUpRight: '<path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"/>'
  };

  function icon(name, cls) {
    return `<svg class="icon${cls ? ' ' + cls : ''}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function byId(id) {
    return LESSONS.find((l) => l.id === id) || null;
  }

  /* ------------------------------------------------------------------ */
  /* 状态                                                                */
  /* ------------------------------------------------------------------ */
  function normalizeState(raw) {
    const src = raw && raw.version === 1 ? raw : {};
    const out = {
      version: 1,
      lastLesson: byId(src.lastLesson) ? src.lastLesson : LESSONS[0].id,
      stages: {},
      code: {},
      quiz: {},
      notes: {},
      activity: Array.isArray(src.activity)
        ? src.activity.filter((a) => a && typeof a.ts === 'number' && typeof a.text === 'string').slice(0, 30)
        : []
    };
    for (const lesson of LESSONS) {
      const st = src.stages && src.stages[lesson.id] ? src.stages[lesson.id] : {};
      out.stages[lesson.id] = { read: !!st.read, lab: !!st.lab, code: !!st.code, quiz: !!st.quiz };
      const cd = src.code && src.code[lesson.id] ? src.code[lesson.id] : {};
      out.code[lesson.id] = {
        source: typeof cd.source === 'string' ? cd.source : lesson.code.starter,
        passedSource: typeof cd.passedSource === 'string' ? cd.passedSource : null,
        attempts: Number.isFinite(cd.attempts) && cd.attempts > 0 ? Math.floor(cd.attempts) : 0,
        revealed: !!cd.revealed
      };
      const qz = src.quiz && src.quiz[lesson.id] ? src.quiz[lesson.id] : {};
      const solved = {};
      if (qz.solved && typeof qz.solved === 'object') {
        for (const q of lesson.quiz) if (qz.solved[q.id]) solved[q.id] = true;
      }
      const wrong = {};
      if (qz.wrong && typeof qz.wrong === 'object') {
        for (const q of lesson.quiz) {
          if (Array.isArray(qz.wrong[q.id])) wrong[q.id] = qz.wrong[q.id].filter((k) => typeof k === 'string');
        }
      }
      out.quiz[lesson.id] = { solved, wrong };
      out.notes[lesson.id] = src.notes && typeof src.notes[lesson.id] === 'string' ? src.notes[lesson.id] : '';
    }
    return out;
  }

  let state = null;
  let currentCleanup = null;
  let toastTimer = null;
  let searchIndex = [];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return normalizeState(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return normalizeState(null);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* 本机存储不可用时，进度仍保留在当前页面内。 */
    }
  }

  function stagesOf(id) {
    return state.stages[id];
  }

  function stageCount(lesson) {
    const st = stagesOf(lesson.id);
    return STAGES.reduce((n, s) => n + (st[s.id] ? 1 : 0), 0);
  }

  function lessonDone(lesson) {
    const st = stagesOf(lesson.id);
    return STAGES.every((s) => st[s.id]);
  }

  function completedCount() {
    return LESSONS.filter(lessonDone).length;
  }

  function totalSteps() {
    return LESSONS.reduce((n, l) => n + stageCount(l), 0);
  }

  function currentLesson() {
    return LESSONS.find((l) => !lessonDone(l)) || null;
  }

  function nextStageId(lesson) {
    const st = stagesOf(lesson.id);
    const s = STAGES.find((x) => !st[x.id]);
    return s ? s.id : null;
  }

  function addActivity(lessonId, type, text) {
    state.activity.unshift({ ts: Date.now(), lessonId, type, text });
    if (state.activity.length > 30) state.activity.length = 30;
  }

  function setStage(lessonId, stageKey, text) {
    const st = stagesOf(lessonId);
    if (st[stageKey]) return false;
    st[stageKey] = true;
    state.lastLesson = lessonId;
    const lesson = byId(lessonId);
    addActivity(lessonId, stageKey, text || `${STAGE_LABEL[stageKey]} · ${lesson.title}`);
    saveState();
    updateChrome();
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* 通用片段                                                            */
  /* ------------------------------------------------------------------ */
  function nextLessonOf(lesson) {
    return LESSONS.find((l) => l.n === lesson.n + 1) || null;
  }

  function nextStepLink(lesson, label) {
    const next = nextLessonOf(lesson);
    if (next) {
      return `<a class="btn btn-secondary" href="#/lesson/${next.id}/concept">${label || `去下一课：${next.title}`}${icon('arrowRight')}</a>`;
    }
    return `<a class="btn btn-secondary" href="#/review">打开复盘本${icon('arrowRight')}</a>`;
  }

  function completeBanner(lesson) {
    const next = nextLessonOf(lesson);
    if (next) {
      return `<div class="complete-banner">
        <div><strong>这一课的四步都完成了。</strong><span>下一步：第 ${next.n} 课 · ${escapeHtml(next.title)}</span></div>
        ${nextStepLink(lesson, '去下一课')}
      </div>`;
    }
    return `<div class="complete-banner">
      <div><strong>六课全部完成。</strong><span>去复盘本看看整体掌握情况，或挑一道错过的题再看一眼。</span></div>
      <a class="btn btn-secondary" href="#/review">打开复盘本${icon('arrowRight')}</a>
    </div>`;
  }

  function ensureLessonBanner(lesson) {
    const slot = $('#lessonBannerSlot');
    if (!slot) return;
    if (lessonDone(lesson) && !slot.querySelector('.complete-banner')) {
      slot.innerHTML = completeBanner(lesson);
    }
  }

  function updateTabCheck(tabKey) {
    const el = $(`[data-tab-done="${tabKey}"] .tab-check`);
    if (el) el.classList.add('is-on');
  }

  function updateLessonFragments(lesson) {
    const countEl = $('.lesson-count .num');
    if (countEl) countEl.textContent = `${stageCount(lesson)} / 4`;
    $$('[data-tab-done]').forEach((tabEl) => {
      const stageKey = STAGE_BY_TAB[tabEl.dataset.tabDone];
      const check = tabEl.querySelector('.tab-check');
      if (stageKey && check) check.classList.toggle('is-on', !!stagesOf(lesson.id)[stageKey]);
    });
    ensureLessonBanner(lesson);
  }

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2000);
  }

  function formatWhen(ts) {
    const diff = Math.max(0, Date.now() - ts);
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    const d = new Date(ts);
    return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  }

  /* ------------------------------------------------------------------ */
  /* 路由与外壳                                                          */
  /* ------------------------------------------------------------------ */
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean).map((p) => {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
    if (!parts.length || parts[0] === 'path') return { name: 'path' };
    if (parts[0] === 'lesson') {
      const lesson = byId(parts[1]) || LESSONS[0];
      const tab = ['concept', 'lab', 'practice', 'quiz'].includes(parts[2]) ? parts[2] : 'concept';
      return { name: 'lesson', lessonId: lesson.id, tab };
    }
    if (parts[0] === 'lab') return { name: 'lab', lessonId: byId(parts[1]) ? parts[1] : null };
    if (parts[0] === 'practice') return { name: 'practice' };
    if (parts[0] === 'review') return { name: 'review' };
    return { name: 'path' };
  }

  function navKeyOf(route) {
    if (route.name === 'lesson') {
      if (route.tab === 'lab') return 'lab';
      if (route.tab === 'practice') return 'practice';
      return 'path';
    }
    if (route.name === 'lab') return 'lab';
    if (route.name === 'practice') return 'practice';
    if (route.name === 'review') return 'review';
    return 'path';
  }

  function pageLabelOf(route) {
    if (route.name === 'lesson') {
      const lesson = byId(route.lessonId) || LESSONS[0];
      const tab = TABS.find((t) => t.key === route.tab);
      return `${lesson.title} · ${tab ? tab.label : '概念'}`;
    }
    if (route.name === 'lab') return '推演台';
    if (route.name === 'practice') return '实战演练';
    if (route.name === 'review') return '复盘本';
    return '学习路径';
  }

  function renderOutline(route) {
    const list = $('#outlineList');
    if (!list) return;
    list.innerHTML = LESSONS.map((lesson) => {
      const done = lessonDone(lesson);
      const active = route.name === 'lesson' && route.lessonId === lesson.id;
      const marker = done
        ? `<span class="outline-mark is-done">${icon('check')}</span>`
        : active
          ? '<span class="outline-mark is-active"><span class="outline-dot"></span></span>'
          : '<span class="outline-mark"><span class="outline-dot"></span></span>';
      return `<a class="outline-item${active ? ' is-active' : ''}" href="#/lesson/${lesson.id}/concept"${active ? ' aria-current="true"' : ''} title="第 ${lesson.n} 课 · ${escapeHtml(lesson.title)}">${marker}<span class="outline-title">${escapeHtml(lesson.title)}</span></a>`;
    }).join('');
  }

  function updateChrome(route) {
    const r = route || parseRoute();
    const steps = totalSteps();
    const topProgress = $('#topProgress');
    if (topProgress) topProgress.innerHTML = `已完成 <span class="num">${steps} / 24</span> 步`;
    const navKey = navKeyOf(r);
    $$('.nav-item').forEach((a) => {
      if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const mobileTitle = $('#mobileTitle');
    if (mobileTitle) {
      if (r.name === 'lesson') mobileTitle.textContent = (byId(r.lessonId) || LESSONS[0]).title;
      else mobileTitle.textContent = pageLabelOf(r);
    }
    renderOutline(r);
    document.title = `${pageLabelOf(r)} · 析理`;
  }

  function renderRoute() {
    if (currentCleanup) {
      try { currentCleanup(); } catch (e) { /* 清理失败不影响新页面 */ }
      currentCleanup = null;
    }
    closeMenu(false);
    closeSearch();
    const route = parseRoute();
    const view = $('#view');
    const result = buildView(route);
    view.innerHTML = result.html;
    const sheet = $('#sheet');
    if (sheet) sheet.scrollTop = 0;
    updateChrome(route);
    if (result.mount) result.mount();
  }

  function buildView(route) {
    if (route.name === 'lesson') return buildLesson(route);
    if (route.name === 'lab') return buildLabTop(route.lessonId);
    if (route.name === 'practice') return buildPracticeTop();
    if (route.name === 'review') return buildReview();
    return buildPath();
  }

  /* ------------------------------------------------------------------ */
  /* 学习路径                                                            */
  /* ------------------------------------------------------------------ */
  function buildPath() {
    const cur = currentLesson();
    const allDone = !cur;
    const lead = cur || LESSONS[LESSONS.length - 1];
    const doneLessons = completedCount();
    const steps = totalSteps();
    const nextStage = cur ? nextStageId(cur) : null;
    const nextTab = nextStage ? TAB_BY_STAGE[nextStage] : null;
    const started = cur ? stageCount(cur) > 0 : true;
    const primaryLabel = allDone ? '打开复盘本' : started ? `继续第 ${cur.n} 课` : `开始第 ${cur.n} 课`;
    const primaryHref = allDone ? '#/review' : `#/lesson/${cur.id}/${nextTab}`;
    const nextStageObj = STAGES.find((s) => s.id === nextStage) || null;
    const track = cur
      ? STAGES.map((stage) => {
          const done = !!stagesOf(cur.id)[stage.id];
          const isNext = nextStage === stage.id;
          return `<li class="lead-track-item${done ? ' is-done' : ''}${isNext ? ' is-next' : ''}">
            <span class="track-mark">${done ? icon('check') : ''}</span>
            <span>${stage.label}</span>
          </li>`;
        }).join('')
      : '';

    const stairs = LESSONS.map((lesson) => {
      const done = lessonDone(lesson);
      const isCur = !!cur && cur.id === lesson.id;
      const doneSteps = stageCount(lesson);
      const status = done ? '已完成' : isCur ? '进行中' : doneSteps > 0 ? `已走 ${doneSteps} / 4 步` : '未开始';
      const segments = STAGES.map((stage) => `<span class="step-seg${stagesOf(lesson.id)[stage.id] ? ' is-on' : ''}"></span>`).join('');
      const barH = 20 + lesson.n * 13;
      return `<li class="stair-item${isCur ? ' is-current' : ''}${done ? ' is-done' : ''}">
        <a class="stair-link" href="#/lesson/${lesson.id}/concept"${isCur ? ' aria-current="step"' : ''} title="${escapeHtml(lesson.question)}">
          <span class="stair-copy">
            <span class="stair-meta">第 ${lesson.n} 课 · ${status}</span>
            <span class="stair-title">${escapeHtml(lesson.method)}</span>
            <span class="stair-q">${escapeHtml(lesson.title)}</span>
            <span class="step-segs" aria-hidden="true">${segments}</span>
          </span>
          <span class="step-bar" aria-hidden="true" style="height:${barH}px"></span>
        </a>
      </li>`;
    }).join('');

    const methods = STAGES.map((stage) => `<li class="method-item">
      <h3>${stage.label}</h3>
      <p><strong>${stage.verb}</strong>：${stage.blurb}</p>
    </li>`).join('');

    const side = allDone
      ? `<div class="progress-block">
          <div class="progress-label">已掌握的方法</div>
          <div class="progress-figure"><span class="num">6</span><span class="progress-unit">/ 6 种</span></div>
          <div class="progress-meta">24 / 24 个学习步骤已完成</div>
          <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="24" aria-valuenow="24" aria-label="学习步骤进度"><span style="width:100%"></span></div>
        </div>
        <div class="next-step">
          <div class="next-label">下一步</div>
          <div class="next-title">打开复盘本</div>
          <p>按课查看掌握情况，或重做任意一课的推演与实战。</p>
        </div>`
      : `<div class="progress-block">
          <div class="progress-label">已掌握的方法</div>
          <div class="progress-figure"><span class="num">${doneLessons}</span><span class="progress-unit">/ 6 种</span></div>
          <div class="progress-meta">${steps} / 24 个学习步骤已完成</div>
          <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="24" aria-valuenow="${steps}" aria-label="学习步骤进度"><span style="width:${(steps / 24) * 100}%"></span></div>
        </div>
        <div class="next-step">
          <div class="next-label">下一步 · 第 ${cur.n} 课</div>
          <div class="next-title">${nextStageObj.label} <span>${nextStageObj.verb}</span></div>
          <p>${nextStageObj.blurb}</p>
        </div>`;

    const html = `
      <div class="title-row">
        <div><h1>学习路径</h1><p class="sub">六种思维方法，六次动手推演。今天先弄懂一个问题。</p></div>
      </div>

      <section class="lead-panel" aria-labelledby="leadTitle">
        <div class="lead-main">
          <div class="lead-meta">${allDone ? '全部完成' : `当前课堂 · 第 ${lead.n} 课 · ${lead.method}`}</div>
          <h2 id="leadTitle">${allDone ? '六种方法，已经走完一遍' : escapeHtml(lead.title)}</h2>
          <p class="lead-question">${allDone ? '回到复盘本，看看哪些题值得再看一眼，或者挑一课重做推演。' : escapeHtml(lead.question)}</p>
          ${cur ? `<ol class="lead-track" aria-label="第 ${cur.n} 课的四步">${track}</ol>` : ''}
          <div class="lead-actions">
            <a class="btn btn-primary" href="${primaryHref}">${primaryLabel}${icon('arrowRight')}</a>
            ${allDone ? '' : `<a class="btn btn-secondary" href="#/lab/${cur.id}">直接去推演台</a>`}
          </div>
        </div>
        <div class="lead-side">${side}</div>
      </section>

      <section class="stair-section" aria-labelledby="stairTitle">
        <div class="section-head">
          <h2 id="stairTitle">六种思维方法</h2>
          <p class="section-note">一级一级往上走，每一级都建立在前一级上。点一级进入对应课堂。</p>
        </div>
        <ol class="stair-map">${stairs}</ol>
      </section>

      <section class="method-section" aria-labelledby="methodTitle">
        <div class="section-head"><h2 id="methodTitle">每一课都走同一条路</h2></div>
        <p class="method-intro">${escapeHtml(DATA.course.description)}</p>
        <ol class="method-grid">${methods}</ol>
      </section>

      <p class="sheet-foot">所有推演和代码都在本机浏览器里运行，学习记录只保存在这台设备上。</p>`;

    return { html, mount: null };
  }

  /* ------------------------------------------------------------------ */
  /* 课堂                                                                */
  /* ------------------------------------------------------------------ */
  function readBlocks(lesson) {
    return lesson.read.map((b) => {
      if (b.type === 'p') return `<p>${b.html}</p>`;
      if (b.type === 'h') return `<h3>${escapeHtml(b.text)}</h3>`;
      if (b.type === 'formula') {
        return `<div class="formula">
          <div class="formula-label">${escapeHtml(b.label || '')}</div>
          <div class="formula-expr">${escapeHtml(b.expr).replace(/\n/g, '<br>')}</div>
          ${b.note ? `<div class="formula-note">${escapeHtml(b.note)}</div>` : ''}
        </div>`;
      }
      if (b.type === 'code') {
        return `<figure class="code-figure">
          <pre><code>${escapeHtml(b.code)}</code></pre>
          ${b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ''}
        </figure>`;
      }
      if (b.type === 'list') {
        return `<ul class="prose-list">${b.items.map((it) => `<li>${it}</li>`).join('')}</ul>`;
      }
      if (b.type === 'table') {
        return `<div class="table-wrap prose-table-wrap"><table class="prose-table">
          <thead><tr>${b.head.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${b.rows.map((row) => `<tr>${row.map((cell, i) => i === 0 ? `<th scope="row">${escapeHtml(cell)}</th>` : `<td class="num">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>`;
      }
      return '';
    }).join('');
  }

  function conceptTabHTML(lesson) {
    const read = !!stagesOf(lesson.id).read;
    return `
      <div class="lesson-body">
        <article class="prose">${readBlocks(lesson)}</article>
        <aside class="lesson-aside" aria-label="本课要点">
          <section class="aside-section">
            <h2>本课要点</h2>
            <ul class="key-list">${lesson.keyPoints.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
          </section>
          <section class="aside-remember">
            <div class="aside-label">一句话记住</div>
            <p>${escapeHtml(lesson.remember)}</p>
          </section>
          <p class="aside-meta">建议用时 ${escapeHtml(lesson.duration)}。先读概念，再去推演。</p>
        </aside>
      </div>
      <div class="lesson-next">
        <p>${read ? '这一节已经读完。带着“变量、关系、范围”三个词去推演台看看。' : '读懂了，就去推演台把关系拖出来看看。'}</p>
        <button type="button" class="btn btn-primary" data-concept-next>${read ? '去推演台' : '读完这一节，去推演'}${icon('arrowRight')}</button>
      </div>`;
  }

  function labTabHTML(lesson) {
    const done = !!stagesOf(lesson.id).lab;
    return `
      <section class="lab-panel" aria-labelledby="labTitle">
        <header class="lab-head">
          <div>
            <div class="lab-context">第 ${lesson.n} 课 · 推演</div>
            <h2 id="labTitle">${escapeHtml(lesson.lab.title)}</h2>
            <p>${escapeHtml(lesson.lab.brief)}</p>
          </div>
          <span class="lab-state" id="labStateText">${done ? '已完成' : '未完成'}</span>
        </header>
        <div id="labMount"></div>
        <footer class="lab-foot">
          <div class="lab-discover" id="labDiscover"${done ? '' : ' hidden'}>
            <span class="discover-label">推演结论</span>
            <p>${escapeHtml(lesson.lab.conclusion)}</p>
          </div>
          <div class="lab-actions">
            <p class="lab-note" id="labActionNote">${done ? '已完成本课推演。可以继续动手试，或去实战把它写成代码。' : '先动手拖一拖、点一点，再记录你的发现。'}</p>
            <button type="button" class="btn btn-primary" id="labDoneBtn"${done ? ' disabled' : ' disabled'}>${done ? '推演已完成' : '完成推演'}</button>
          </div>
        </footer>
      </section>
      <section class="lab-followup" aria-labelledby="followupTitle">
        <h2 id="followupTitle">推演之后，想一想</h2>
        <ol>${lesson.lab.questions.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol>
      </section>`;
  }

  function practiceTabHTML(lesson) {
    const code = lesson.code;
    const passed = !!stagesOf(lesson.id).code;
    const meta = state.code[lesson.id];
    const source = meta.source;
    const currentPassed = passed && meta.passedSource === source;
    const hidden = !meta.revealed;
    const revealLabel = meta.revealed ? '已显示参考实现' : meta.attempts === 0 ? '运行一次后可看参考' : '查看参考实现';
    const initialResults = currentPassed
      ? `<div class="results-head"><h2 id="resultsTitle">测试结果</h2><span class="results-summary" id="resultsSummary">${code.tests.length} / ${code.tests.length} 通过</span></div>
         <div id="runResults" class="results-list">${code.tests.map((t) => `<div class="result-row is-pass"><span class="result-mark">${icon('check')}</span><div class="result-main"><strong>${escapeHtml(t.name)}</strong></div><span class="result-status">通过</span></div>`).join('')}</div>`
      : `<div class="results-head"><h2 id="resultsTitle">测试结果</h2><span class="results-summary" id="resultsSummary">${passed ? '已通过过，当前草稿待验证' : '尚未运行'}</span></div>
         <div id="runResults" class="results-list"><p class="results-empty">${passed ? '这一课的实战已经通过过；当前编辑器里的代码与通过时不同。重新运行，验证现在的写法。' : '写好函数后点“运行”，这里会逐条显示测试是否通过。'}</p></div>`;
    const initialBanner = currentPassed
      ? `<div class="pass-banner"><div><strong>全部测试通过，实战完成。</strong><span>${code.tests.length} 组测试都通过了。去检验里把三道题也答对。</span></div><a class="btn btn-secondary" href="#/lesson/${lesson.id}/quiz">去检验${icon('arrowRight')}</a></div>`
      : '<div class="pass-banner" hidden></div>';
    return `
      <div class="practice-grid">
        <div class="practice-brief">
          <h2>任务</h2>
          <p class="task-prompt">${escapeHtml(code.prompt)}</p>
          <ul class="task-list">${code.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
          <div class="task-meta">
            <span>函数名 <code>${escapeHtml(code.fn)}</code></span>
            <span>测试 <span class="num">${code.tests.length}</span> 组</span>
            ${passed ? '<span class="tag tag-positive">已通过</span>' : ''}
          </div>
          <details class="hint-details">
            <summary>提示与参考</summary>
            <ol class="hint-list">${code.hints.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ol>
          </details>
          <div class="solution-row">
            <button type="button" class="btn btn-secondary" id="revealSolutionBtn"${hidden && meta.attempts === 0 ? ' disabled' : ''}>${revealLabel}</button>
            <span class="meta">先自己试，卡住了再看</span>
          </div>
          <div id="solutionArea" class="solution-area"${hidden ? ' hidden' : ''}>
            <div class="chart-head"><h3>参考实现</h3><span class="meta">不是唯一写法</span></div>
            <pre><code>${escapeHtml(code.solution)}</code></pre>
          </div>
        </div>
        <div class="practice-work">
          <section class="workbench" aria-label="代码编辑器">
            <div class="workbench-bar">
              <span class="workbench-name">${escapeHtml(code.fn)}.js</span>
              <div class="workbench-actions">
                <button type="button" class="btn btn-dark-ghost" id="resetCodeBtn">重置</button>
                <button type="button" class="btn btn-light" id="runCodeBtn">运行 <kbd>Ctrl ↵</kbd></button>
              </div>
            </div>
            <label class="sr-only" for="codeEditor">JavaScript 代码编辑器</label>
            <textarea id="codeEditor" class="code-editor" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off">${escapeHtml(source)}</textarea>
          </section>
          <section class="results" aria-label="测试与输出">
            ${initialResults}
            <div id="runError" class="run-error" hidden></div>
            <div id="consoleArea" class="console-area" hidden><h3>控制台输出</h3><pre><code id="consoleOut"></code></pre></div>
            ${initialBanner}
          </section>
        </div>
      </div>
      <section class="practice-help" aria-labelledby="debugTitle">
        <h2 id="debugTitle">卡住了？按这三步排查</h2>
        <ol class="debug-grid">
          <li><span class="debug-step">先手算一组</span><p>拿第一组测试，把参数代进去，手动算出期望值，再和函数对照。</p></li>
          <li><span class="debug-step">打印中间量</span><p>在函数里加一行 console.log，看看每一步的值是不是你以为的那样。</p></li>
          <li><span class="debug-step">对照失败信息</span><p>“期望”与“得到”差在哪里，往往就是边界、运算符或返回类型写错了。</p></li>
        </ol>
      </section>`;
  }

  function quizTabHTML(lesson) {
    const qz = state.quiz[lesson.id];
    const allSolved = lesson.quiz.every((q) => qz.solved[q.id]);
    const solvedCount = lesson.quiz.filter((q) => qz.solved[q.id]).length;
    return `
      <div class="quiz-grid">
        <div class="quiz-main">
          <div class="quiz-head"><h2>三道题，检查理解</h2><span class="quiz-count" id="quizCount">${solvedCount} / ${lesson.quiz.length} 已答对</span></div>
          <ol class="quiz-list" id="quizList"></ol>
          <div id="quizBanner" class="pass-banner"${allSolved ? '' : ' hidden'}>
            <div><strong>检验通过。</strong><span>三道题都答对了。${nextLessonOf(lesson) ? '带着这个方法去下一课。' : '六课的内容到这里就齐了，去复盘本看整体掌握情况。'}</span></div>
            ${nextStepLink(lesson, '去下一课')}
          </div>
        </div>
        <aside class="quiz-aside">
          <section class="note-block">
            <h2>讲给自己听</h2>
            <p>用两三句话复述本课的核心想法。能讲清楚，才算真的掌握。</p>
            <label class="sr-only" for="noteInput">本课复述笔记</label>
            <textarea id="noteInput" class="note-input" rows="6" placeholder="例如：这一课的核心是……因为……所以……">${escapeHtml(state.notes[lesson.id] || '')}</textarea>
            <div class="note-foot"><span id="noteStatus" class="note-status" aria-live="polite"></span><span class="meta">只保存在本机</span></div>
          </section>
        </aside>
      </div>`;
  }

  function buildLesson(route) {
    const lesson = byId(route.lessonId) || LESSONS[0];
    const tab = route.tab;
    if (state.lastLesson !== lesson.id) {
      state.lastLesson = lesson.id;
      saveState();
    }
    const st = stagesOf(lesson.id);
    const count = stageCount(lesson);
    const tabs = TABS.map((t) => {
      const active = t.key === tab;
      return `<a class="tab${active ? ' is-active' : ''}" role="tab" aria-selected="${active ? 'true' : 'false'}" href="#/lesson/${lesson.id}/${t.key}" data-tab-done="${t.key}">${t.label}<span class="tab-check${st[t.stage] ? ' is-on' : ''}" aria-hidden="true">${icon('check')}</span></a>`;
    }).join('');
    let content = '';
    if (tab === 'concept') content = conceptTabHTML(lesson);
    else if (tab === 'lab') content = labTabHTML(lesson);
    else if (tab === 'practice') content = practiceTabHTML(lesson);
    else content = quizTabHTML(lesson);

    const html = `
      <div class="lesson-head">
        <div class="lesson-crumb"><a href="#/path">学习路径</a><span>/</span><span>第 ${lesson.n} 课 · ${escapeHtml(lesson.method)}</span></div>
        <div class="lesson-title-row">
          <div class="lesson-title-main">
            <h1>${escapeHtml(lesson.title)}</h1>
            <p class="sub">${escapeHtml(lesson.question)}</p>
          </div>
          <div class="lesson-count"><span class="num">${count} / 4</span><span>步已完成</span></div>
        </div>
      </div>
      <div class="tabs" role="tablist" aria-label="本课学习步骤">${tabs}</div>
      <div id="lessonBannerSlot">${lessonDone(lesson) ? completeBanner(lesson) : ''}</div>
      <div class="tab-panel" role="tabpanel" id="tabPanel">${content}</div>`;

    function mount() {
      if (tab === 'concept') {
        const btn = $('[data-concept-next]');
        if (btn) btn.addEventListener('click', () => {
          if (!stagesOf(lesson.id).read) setStage(lesson.id, 'read', `概念 · ${lesson.title}`);
          location.hash = `#/lesson/${lesson.id}/lab`;
        });
      } else if (tab === 'lab') {
        setupLab(lesson, {
          afterComplete: () => {
            const stateEl = $('#labStateText');
            if (stateEl) stateEl.textContent = '已完成';
            updateLessonFragments(lesson);
          }
        });
      } else if (tab === 'practice') {
        setupPractice(lesson);
      } else {
        setupQuiz(lesson);
      }
    }

    return { html, mount };
  }

  /* ------------------------------------------------------------------ */
  /* 推演台挂载（课堂内与顶层共用）                                      */
  /* ------------------------------------------------------------------ */
  function setupLab(lesson, options) {
    const opts = options || {};
    const mountEl = $('#labMount');
    const discover = $('#labDiscover');
    const doneBtn = $('#labDoneBtn');
    const note = $('#labActionNote');
    if (!mountEl || !doneBtn) return;
    let interacted = false;
    if (stagesOf(lesson.id).lab) {
      if (discover) discover.hidden = false;
      doneBtn.disabled = true;
      doneBtn.textContent = '推演已完成';
      if (note) note.textContent = '已完成本课推演。可以继续动手试，或去实战把它写成代码。';
    }
    const instance = window.XL_LABS.create(lesson.id, mountEl, {
      onInteract: () => {
        if (interacted) return;
        interacted = true;
        if (discover) discover.hidden = false;
        if (!stagesOf(lesson.id).lab) {
          doneBtn.disabled = false;
          if (note) note.textContent = '已经动手试过了。把结论和你的观察对上，就可以完成推演。';
        }
      }
    });
    currentCleanup = () => {
      if (instance && instance.destroy) instance.destroy();
    };
    doneBtn.addEventListener('click', () => {
      if (stagesOf(lesson.id).lab) return;
      setStage(lesson.id, 'lab', `推演 · ${lesson.lab.title}`);
      doneBtn.disabled = true;
      doneBtn.textContent = '推演已完成';
      if (discover) discover.hidden = false;
      if (note) note.textContent = '已完成本课推演。可以继续动手试，或去实战把它写成代码。';
      if (opts.afterComplete) opts.afterComplete();
      toast('推演已记录');
    });
  }

  /* ------------------------------------------------------------------ */
  /* 顶层推演台                                                          */
  /* ------------------------------------------------------------------ */
  function buildLabTop(lessonId) {
    const cur = currentLesson();
    const lesson = byId(lessonId) || cur || byId(state.lastLesson) || LESSONS[0];
    const indexRows = LESSONS.map((l) => {
      const active = l.id === lesson.id;
      const done = !!stagesOf(l.id).lab;
      return `<li><a class="lab-index-item${active ? ' is-active' : ''}" href="#/lab/${l.id}"${active ? ' aria-current="page"' : ''}>
        <span class="lab-index-meta">第 ${l.n} 课 · ${escapeHtml(l.method)}</span>
        <span class="lab-index-state">${done ? '已完成' : '未完成'}</span>
        <span class="lab-index-name">${escapeHtml(l.lab.title)}</span>
      </a></li>`;
    }).join('');
    const done = !!stagesOf(lesson.id).lab;
    const html = `
      <div class="title-row">
        <div><h1>推演台</h1><p class="sub">拖动、切换、试到边界，再总结规律。六个推演台对应六种思维方法。</p></div>
      </div>
      <div class="lab-layout">
        <nav class="lab-index" aria-label="选择推演台">
          <h2 class="lab-index-title">六次推演</h2>
          <ol class="lab-index-list">${indexRows}</ol>
        </nav>
        <section class="lab-panel" aria-labelledby="labTitle">
          <header class="lab-head">
            <div>
              <div class="lab-context">第 ${lesson.n} 课 · ${escapeHtml(lesson.method)}</div>
              <h2 id="labTitle">${escapeHtml(lesson.lab.title)}</h2>
              <p>${escapeHtml(lesson.lab.brief)}</p>
            </div>
            <a class="meta-link" href="#/lesson/${lesson.id}/concept">回到第 ${lesson.n} 课${icon('arrowRight')}</a>
          </header>
          <div id="labMount"></div>
          <footer class="lab-foot">
            <div class="lab-discover" id="labDiscover"${done ? '' : ' hidden'}>
              <span class="discover-label">推演结论</span>
              <p>${escapeHtml(lesson.lab.conclusion)}</p>
            </div>
            <div class="lab-actions">
              <p class="lab-note" id="labActionNote">${done ? '这个推演已经完成。可以继续动手试，或者换一个推演台。' : '先动手拖一拖、点一点，再记录你的发现。'}</p>
              <button type="button" class="btn btn-primary" id="labDoneBtn" disabled>${done ? '推演已完成' : '记录为已完成'}</button>
            </div>
          </footer>
        </section>
      </div>`;
    function mount() {
      const list = $('.lab-index-list');
      const active = $('.lab-index-item.is-active');
      if (list && active) {
        const lr = list.getBoundingClientRect();
        const ar = active.getBoundingClientRect();
        if (ar.left < lr.left || ar.right > lr.right) list.scrollLeft += (ar.left - lr.left) - 8;
      }
      setupLab(lesson, {
        afterComplete: () => {
          const stateEl = $('.lab-index-item.is-active .lab-index-state');
          if (stateEl) stateEl.textContent = '已完成';
        }
      });
    }
    return { html, mount };
  }

  /* ------------------------------------------------------------------ */
  /* 实战演练：顶层列表                                                  */
  /* ------------------------------------------------------------------ */
  function buildPracticeTop() {
    const passedCount = LESSONS.filter((l) => stagesOf(l.id).code).length;
    const rows = LESSONS.map((lesson) => {
      const passed = !!stagesOf(lesson.id).code;
      const attempts = state.code[lesson.id].attempts;
      const tag = passed
        ? '<span class="tag tag-positive">已通过</span>'
        : attempts > 0
          ? `<span class="tag tag-neutral">尝试 ${attempts} 次</span>`
          : '<span class="tag tag-neutral">未开始</span>';
      return `<div class="practice-row" role="row">
        <div class="p-title" role="cell"><a class="row-title-link" href="#/lesson/${lesson.id}/practice">${escapeHtml(lesson.code.title)}</a><span class="cell-sub">第 ${lesson.n} 课 · ${escapeHtml(lesson.title)}</span></div>
        <div class="p-fn" role="cell"><code>${escapeHtml(lesson.code.fn)}</code></div>
        <div class="p-method" role="cell">${escapeHtml(lesson.method)}</div>
        <div class="p-tests num" role="cell">${lesson.code.tests.length} 组</div>
        <div class="p-status" role="cell">${tag}</div>
        <div class="p-action" role="cell"><a class="text-link" href="#/lesson/${lesson.id}/practice">${passed ? '再做一次' : '去写代码'}${icon('arrowRight')}</a></div>
      </div>`;
    }).join('');
    const html = `
      <div class="title-row">
        <div><h1>实战演练</h1><p class="sub">六道题，只用 JavaScript 基础语法。每道题都来自前面的一课，通过全部测试才算完成。</p></div>
        <div class="title-meta">已通过 <span class="num">${passedCount} / ${LESSONS.length}</span> 道</div>
      </div>
      <div class="practice-table" role="table" aria-label="实战演练题目">
        <div class="practice-row is-head" role="row">
          <span role="columnheader">题目</span><span role="columnheader">函数</span><span role="columnheader">思维方法</span><span role="columnheader" class="num">测试</span><span role="columnheader">状态</span><span role="columnheader"><span class="sr-only">操作</span></span>
        </div>
        ${rows}
      </div>
      <p class="table-foot">每道题都能反复运行，直到全部测试通过。已经通过的题也可以再写一次，看看能不能写得更清楚。</p>
      <section class="capstone" aria-labelledby="capstoneTitle">
        <div class="capstone-main">
          <h2 id="capstoneTitle">结课实战：给比价器加一个“夜间加价”</h2>
          <p>六道题都通过后，试着自己改一次模型：22:00 及以后下单，甲每单加收 3 元，乙每单加收 2 元。写一个 <code>cheaperPlan(km, hour)</code>，返回 <code>'甲'</code>、<code>'乙'</code> 或 <code>'一样'</code>。</p>
          <ol class="capstone-steps">
            <li><strong>先建模</strong><span>加价改变的是截距，分界点也会跟着移动。先写出两个新的费用函数。</span></li>
            <li><strong>再写条件</strong><span><code>hour &gt;= 22</code> 时加价；22:00 本身算夜间，别把等号漏掉。</span></li>
            <li><strong>最后检验</strong><span>用右边的四组数据检查白天、夜间和新的交点。</span></li>
          </ol>
        </div>
        <div class="capstone-side">
          <div class="chart-head"><h3>参考检验数据</h3><span class="meta">小时按 0 到 23 计</span></div>
          <table class="capstone-table">
            <thead><tr><th scope="col">距离</th><th scope="col">下单时间</th><th scope="col">甲</th><th scope="col">乙</th><th scope="col">结果</th></tr></thead>
            <tbody>
              <tr><td>4 公里</td><td>21:00</td><td>14.0 元</td><td>14.8 元</td><td>甲</td></tr>
              <tr><td>5 公里</td><td>22:00</td><td>19.0 元</td><td>18.0 元</td><td>乙</td></tr>
              <tr><td>4 公里</td><td>23:00</td><td>17.0 元</td><td>16.8 元</td><td>乙</td></tr>
              <tr><td>3.75 公里</td><td>23:00</td><td>16.5 元</td><td>16.5 元</td><td>一样</td></tr>
            </tbody>
          </table>
        </div>
      </section>`;
    return { html, mount: null };
  }

  /* ------------------------------------------------------------------ */
  /* 代码实战挂载                                                        */
  /* ------------------------------------------------------------------ */
  function formatValue(value) {
    return window.XL_RUNNER.formatValue(value);
  }

  function resultRowHTML(row) {
    const pass = row.status === 'pass';
    const detail = pass
      ? ''
      : `<span class="result-diff">期望 ${escapeHtml(formatValue(row.expected))}，得到 ${escapeHtml(formatValue(row.got))}${row.error ? `；${escapeHtml(row.error)}` : ''}</span>`;
    return `<div class="result-row ${pass ? 'is-pass' : 'is-fail'}">
      <span class="result-mark">${pass ? icon('check') : icon('x')}</span>
      <div class="result-main"><strong>${escapeHtml(row.name)}</strong>${detail}</div>
      <span class="result-status">${row.status === 'error' ? '出错' : pass ? '通过' : '未通过'}</span>
    </div>`;
  }

  function setupPractice(lesson) {
    const code = lesson.code;
    const meta = state.code[lesson.id];
    const editor = $('#codeEditor');
    const runBtn = $('#runCodeBtn');
    const resetBtn = $('#resetCodeBtn');
    const revealBtn = $('#revealSolutionBtn');
    const solutionArea = $('#solutionArea');
    const resultsSummary = $('#resultsSummary');
    const resultsList = $('#runResults');
    const errorBox = $('#runError');
    const consoleArea = $('#consoleArea');
    const consoleOut = $('#consoleOut');
    const passBanner = $('.pass-banner');
    if (!editor || !runBtn) return;
    let running = false;
    let lastRunSource = null;
    const runLabel = runBtn.innerHTML;

    function updateReveal() {
      if (!revealBtn) return;
      const m = state.code[lesson.id];
      revealBtn.disabled = m.revealed || m.attempts === 0;
      revealBtn.textContent = m.revealed ? '已显示参考实现' : m.attempts === 0 ? '运行一次后可看参考' : '查看参考实现';
    }

    function clearOutputs() {
      if (errorBox) { errorBox.hidden = true; errorBox.innerHTML = ''; }
      if (consoleArea) consoleArea.hidden = true;
      if (consoleOut) consoleOut.textContent = '';
      if (passBanner) { passBanner.hidden = true; passBanner.innerHTML = ''; }
    }

    editor.addEventListener('input', () => {
      state.code[lesson.id].source = editor.value;
      saveState();
      if (lastRunSource !== null && editor.value !== lastRunSource && resultsSummary) {
        resultsSummary.textContent = '代码有改动，重新运行以验证';
      }
    });

    editor.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        event.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
        editor.selectionStart = editor.selectionEnd = start + 2;
        editor.dispatchEvent(new Event('input'));
      } else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        doRun();
      }
    });

    async function doRun() {
      if (running) return;
      running = true;
      const source = editor.value;
      state.code[lesson.id].source = source;
      state.code[lesson.id].attempts += 1;
      saveState();
      updateReveal();
      runBtn.disabled = true;
      runBtn.textContent = '运行中';
      if (resultsSummary) resultsSummary.textContent = '正在运行';
      const res = await window.XL_RUNNER.run(source, code);
      running = false;
      runBtn.disabled = false;
      runBtn.innerHTML = runLabel;
      lastRunSource = source;

      if (!res.ok) {
        if (resultsSummary) resultsSummary.textContent = '未运行成功';
        if (resultsList) resultsList.innerHTML = '<p class="results-empty">修正上面的错误后，再运行一次。</p>';
        if (errorBox) {
          errorBox.hidden = false;
          errorBox.innerHTML = `<strong>代码没有跑起来</strong><span>${escapeHtml(res.error)}</span>`;
        }
        if (consoleArea && consoleOut) {
          consoleArea.hidden = res.logs.length === 0;
          consoleOut.textContent = res.logs.join('\n');
        }
        if (passBanner) { passBanner.hidden = true; passBanner.innerHTML = ''; }
        return;
      }

      if (errorBox) { errorBox.hidden = true; errorBox.innerHTML = ''; }
      const passedCount = res.results.filter((r) => r.status === 'pass').length;
      if (resultsSummary) resultsSummary.textContent = `${passedCount} / ${res.results.length} 通过`;
      if (resultsList) resultsList.innerHTML = res.results.map(resultRowHTML).join('');
      if (consoleArea && consoleOut) {
        consoleArea.hidden = res.logs.length === 0;
        consoleOut.textContent = res.logs.join('\n');
      }
      if (passedCount === res.results.length) {
        const wasDone = !!stagesOf(lesson.id).code;
        state.code[lesson.id].passedSource = source;
        saveState();
        if (passBanner) {
          passBanner.hidden = false;
          passBanner.innerHTML = `<div><strong>全部测试通过，实战完成。</strong><span>${res.results.length} 组测试都通过了。去检验里把三道题也答对。</span></div><a class="btn btn-secondary" href="#/lesson/${lesson.id}/quiz">去检验${icon('arrowRight')}</a>`;
        }
        setStage(lesson.id, 'code', `实战 · ${code.title}`);
        updateTabCheck('code');
        updateLessonFragments(lesson);
        toast(wasDone ? '测试全部通过' : '实战已记录');
      } else if (passBanner) {
        passBanner.hidden = true;
        passBanner.innerHTML = '';
      }
    }

    runBtn.addEventListener('click', doRun);

    resetBtn.addEventListener('click', () => {
      editor.value = code.starter;
      state.code[lesson.id].source = code.starter;
      saveState();
      lastRunSource = null;
      clearOutputs();
      if (resultsSummary) resultsSummary.textContent = '已恢复初始代码';
      if (resultsList) resultsList.innerHTML = '<p class="results-empty">代码已经恢复到初始状态。点“运行”重新验证。</p>';
      updateReveal();
      editor.focus();
    });

    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        state.code[lesson.id].revealed = true;
        saveState();
        if (solutionArea) solutionArea.hidden = false;
        updateReveal();
      });
    }

    updateReveal();
  }

  /* ------------------------------------------------------------------ */
  /* 检验挂载                                                            */
  /* ------------------------------------------------------------------ */
  function setupQuiz(lesson) {
    const qz = state.quiz[lesson.id];
    const list = $('#quizList');
    const countEl = $('#quizCount');
    const banner = $('#quizBanner');
    const note = $('#noteInput');
    const noteStatus = $('#noteStatus');
    if (!list) return;

    function solvedCount() {
      return lesson.quiz.filter((q) => qz.solved[q.id]).length;
    }

    function questionHTML(q, idx) {
      const solved = !!qz.solved[q.id];
      const wrongList = qz.wrong[q.id] || [];
      const options = q.options.map((opt) => {
        const isWrong = wrongList.includes(opt.key);
        const isCorrect = solved && opt.key === q.answer;
        const disabled = solved || isWrong;
        return `<button type="button" class="quiz-option${isCorrect ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}" data-key="${opt.key}"${disabled ? ' disabled' : ''}>
          <span class="opt-key">${opt.key}</span><span class="opt-text">${escapeHtml(opt.text)}</span>${isCorrect ? `<span class="opt-mark">${icon('check')}</span>` : isWrong ? `<span class="opt-mark">${icon('x')}</span>` : ''}
        </button>`;
      }).join('');
      const showExplain = solved || wrongList.length > 0;
      const explain = showExplain
        ? `<div class="quiz-explain ${solved ? 'is-correct' : 'is-wrong'}"><strong>${solved ? '答对了' : '再想一想'}</strong><span>${escapeHtml(q.explain)}</span></div>`
        : '';
      return `<li class="quiz-item" data-q="${idx}">
        <div class="quiz-qhead"><span class="quiz-no">第 ${idx + 1} 题</span>${solved ? `<span class="quiz-done">${icon('check')}已答对</span>` : ''}</div>
        <p class="quiz-prompt">${escapeHtml(q.prompt)}</p>
        <div class="quiz-options" role="group" aria-label="第 ${idx + 1} 题选项">${options}</div>
        ${explain}
      </li>`;
    }

    function draw() {
      list.innerHTML = lesson.quiz.map((q, i) => questionHTML(q, i)).join('');
      if (countEl) countEl.textContent = `${solvedCount()} / ${lesson.quiz.length} 已答对`;
      const allSolved = solvedCount() === lesson.quiz.length;
      if (banner) banner.hidden = !allSolved;
    }

    list.addEventListener('click', (event) => {
      const btn = event.target.closest('.quiz-option');
      if (!btn || btn.disabled) return;
      const item = btn.closest('.quiz-item');
      const idx = Number(item.dataset.q);
      const q = lesson.quiz[idx];
      if (!q || qz.solved[q.id]) return;
      const key = btn.dataset.key;
      if (key === q.answer) {
        qz.solved[q.id] = true;
        if (noteStatus) noteStatus.textContent = '';
        saveState();
        draw();
        setStage(lesson.id, 'quiz', `检验 · ${lesson.title}`);
        updateTabCheck('quiz');
        updateLessonFragments(lesson);
        const done = solvedCount() === lesson.quiz.length;
        toast(done ? '检验通过' : '答对了，继续下一题');
      } else {
        if (!Array.isArray(qz.wrong[q.id])) qz.wrong[q.id] = [];
        if (!qz.wrong[q.id].includes(key)) {
          const firstWrong = qz.wrong[q.id].length === 0;
          qz.wrong[q.id].push(key);
          if (firstWrong) addActivity(lesson.id, 'wrong', `检验答错 · ${lesson.title} 第 ${idx + 1} 题`);
          saveState();
          updateChrome();
        }
        draw();
      }
    });

    if (note) {
      note.addEventListener('input', () => {
        state.notes[lesson.id] = note.value;
        saveState();
        if (noteStatus) noteStatus.textContent = '已保存';
      });
    }

    draw();
  }

  /* ------------------------------------------------------------------ */
  /* 复盘本                                                              */
  /* ------------------------------------------------------------------ */
  function buildReview() {
    const steps = totalSteps();
    const doneLessons = completedCount();
    const mistakes = [];
    for (const lesson of LESSONS) {
      const qz = state.quiz[lesson.id];
      lesson.quiz.forEach((q, idx) => {
        const wrongList = qz.wrong[q.id];
        if (Array.isArray(wrongList) && wrongList.length > 0) {
          mistakes.push({
            lesson, q, idx,
            solved: !!qz.solved[q.id],
            wrongCount: wrongList.length,
            prompt: q.prompt
          });
        }
      });
    }
    mistakes.sort((a, b) => Number(a.solved) - Number(b.solved) || a.lesson.n - b.lesson.n || a.idx - b.idx);

    const masteryRows = LESSONS.map((lesson) => {
      const st = stagesOf(lesson.id);
      const cells = STAGES.map((stage) => st[stage.id]
        ? `<td class="mastery-cell"><span class="mark-done">${icon('check')}<span class="sr-only">已完成</span></span></td>`
        : '<td class="mastery-cell"><span class="mark-todo">–<span class="sr-only">未完成</span></span></td>').join('');
      return `<tr class="mastery-row">
        <th scope="row"><a class="row-title-link" href="#/lesson/${lesson.id}/concept">${escapeHtml(lesson.title)}</a><span class="cell-sub">第 ${lesson.n} 课 · ${escapeHtml(lesson.method)}</span></th>
        ${cells}
      </tr>`;
    }).join('');

    const mistakeRows = mistakes.length
      ? mistakes.map((m) => `<li class="mistake-row">
          <div class="mistake-main">
            <span class="mistake-meta">第 ${m.lesson.n} 课 · 第 ${m.idx + 1} 题 · 答错 ${m.wrongCount} 次</span>
            <p>${escapeHtml(m.prompt)}</p>
          </div>
          <div class="mistake-side">
            <span class="tag ${m.solved ? 'tag-positive' : 'tag-warning'}">${m.solved ? '已订正' : '待订正'}</span>
            <a class="text-link" href="#/lesson/${m.lesson.id}/quiz">${m.solved ? '再看一眼' : '去订正'}${icon('arrowRight')}</a>
          </div>
        </li>`).join('')
      : `<li class="empty-row">
          <strong>还没有错过的题。</strong>
          <p>答错的选择题会自动收在这里，并保留解释；之后答对，会标记为“已订正”。</p>
        </li>`;

    const activityRows = state.activity.length
      ? state.activity.slice(0, 6).map((a) => `<li class="activity-row"><span class="activity-text">${escapeHtml(a.text)}</span><span class="activity-time">${escapeHtml(formatWhen(a.ts))}</span></li>`).join('')
      : '<li class="empty-row"><p>还没有学习动态。完成一个概念、推演、实战或检验步骤后，会在这里留下记录。</p></li>';

    const html = `
      <div class="title-row">
        <div><h1>复盘本</h1><p class="sub">看清哪一步已经站稳，哪一步还只是眼熟。</p></div>
      </div>
      <div class="summary-band">
        <div class="summary-cell"><span class="summary-label">已完成步骤</span><div class="summary-value"><span class="num">${steps}</span><span class="unit">/ 24</span></div></div>
        <div class="summary-cell"><span class="summary-label">已掌握方法</span><div class="summary-value"><span class="num">${doneLessons}</span><span class="unit">/ 6</span></div></div>
        <div class="summary-cell"><span class="summary-label">错过的题</span><div class="summary-value"><span class="num">${mistakes.length}</span><span class="unit">道</span></div></div>
      </div>
      <div class="review-grid">
        <section class="review-section" aria-labelledby="masteryTitle">
          <div class="section-head"><h2 id="masteryTitle">掌握情况</h2><p class="section-note">对勾表示已完成，短横表示还没做。</p></div>
          <div class="table-wrap">
            <table class="mastery-table">
              <thead><tr><th scope="col">课题</th>${STAGES.map((s) => `<th scope="col" class="mastery-cell">${s.label}</th>`).join('')}</tr></thead>
              <tbody>${masteryRows}</tbody>
            </table>
          </div>
        </section>
        <div class="review-side">
          <section class="review-section" aria-labelledby="mistakeTitle">
            <div class="section-head"><h2 id="mistakeTitle">错过的题</h2><span class="section-note">${mistakes.length ? `${mistakes.length} 道` : '暂无'}</span></div>
            <ul class="mistake-list">${mistakeRows}</ul>
          </section>
          <section class="review-section" aria-labelledby="activityTitle">
            <div class="section-head"><h2 id="activityTitle">最近动态</h2></div>
            <ul class="activity-list">${activityRows}</ul>
          </section>
        </div>
      </div>
      <section class="reset-section" aria-labelledby="resetTitle">
        <div>
          <h2 id="resetTitle">本机记录</h2>
          <p>学习进度、代码草稿、检验记录和复述笔记都保存在这台设备的浏览器里，不会上传。清空后无法恢复。</p>
        </div>
        <button type="button" class="btn btn-danger-ghost" id="openResetBtn">清空学习记录</button>
      </section>`;

    function mount() {
      const openBtn = $('#openResetBtn');
      const dialog = $('#resetDialog');
      if (openBtn && dialog) {
        openBtn.addEventListener('click', () => {
          if (typeof dialog.showModal === 'function') dialog.showModal();
        });
      }
    }

    return { html, mount };
  }

  /* ------------------------------------------------------------------ */
  /* 搜索                                                                */
  /* ------------------------------------------------------------------ */
  function buildSearchIndex() {
    const index = [];
    for (const lesson of LESSONS) {
      index.push({
        kind: '概念', title: lesson.title, sub: `第 ${lesson.n} 课 · ${lesson.method}`, href: `#/lesson/${lesson.id}/concept`,
        hay: [lesson.title, lesson.method, lesson.question, lesson.summary, ...lesson.concepts, '概念 阅读 课程'].join(' ').toLowerCase()
      });
      index.push({
        kind: '推演', title: lesson.lab.title, sub: `第 ${lesson.n} 课 · ${lesson.method}`, href: `#/lesson/${lesson.id}/lab`,
        hay: [lesson.lab.title, lesson.lab.brief, lesson.lab.conclusion, lesson.method, '推演 实验 动手'].join(' ').toLowerCase()
      });
      index.push({
        kind: '实战', title: lesson.code.title, sub: `第 ${lesson.n} 课 · JavaScript`, href: `#/lesson/${lesson.id}/practice`,
        hay: [lesson.code.title, lesson.code.prompt, lesson.code.fn, lesson.method, '实战 代码 练习 JavaScript'].join(' ').toLowerCase()
      });
      index.push({
        kind: '检验', title: `${lesson.title} · 自测`, sub: `第 ${lesson.n} 课 · 三道题`, href: `#/lesson/${lesson.id}/quiz`,
        hay: [lesson.title, lesson.method, ...lesson.quiz.map((q) => q.prompt), ...lesson.concepts, '检验 自测 测验'].join(' ').toLowerCase()
      });
    }
    searchIndex = index;
  }

  function searchResults(query) {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    return searchIndex
      .map((item) => {
        const title = item.title.toLowerCase();
        let score = 0;
        for (const token of tokens) {
          if (!item.hay.includes(token)) return null;
          if (title.includes(token)) score += 2;
          if (item.kind.toLowerCase().includes(token)) score += 1;
          score += 1;
        }
        return { item, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((r) => r.item);
  }

  function renderSearchResults() {
    const input = $('#searchInput');
    const box = $('#searchResults');
    if (!input || !box) return;
    const query = input.value.trim();
    if (!query) {
      box.hidden = true;
      box.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      return;
    }
    const items = searchResults(query);
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (!items.length) {
      box.innerHTML = `<div class="search-empty">没有找到“${escapeHtml(query)}”相关的课程、推演或练习。</div>`;
      return;
    }
    box.innerHTML = items.map((item) => `<a class="search-result" role="option" href="${item.href}">
      <span class="search-kind">${escapeHtml(item.kind)}</span>
      <span class="search-title">${escapeHtml(item.title)}</span>
      <span class="search-sub">${escapeHtml(item.sub)}</span>
    </a>`).join('');
  }

  function closeSearch() {
    const box = $('#searchResults');
    const input = $('#searchInput');
    if (box) { box.hidden = true; }
    if (input) input.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('search-open');
    const toggle = $('#searchToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  /* ------------------------------------------------------------------ */
  /* 侧栏、对话框与全局事件                                              */
  /* ------------------------------------------------------------------ */
  function setMenu(open) {
    const isOpen = !!open;
    document.body.classList.toggle('menu-open', isOpen);
    const btn = $('#menuBtn');
    if (btn) btn.setAttribute('aria-expanded', String(isOpen));
  }

  function closeMenu(returnFocus) {
    const wasOpen = document.body.classList.contains('menu-open');
    setMenu(false);
    if (wasOpen && returnFocus) {
      const btn = $('#menuBtn');
      if (btn) btn.focus();
    }
  }

  function bindStatic() {
    const menuBtn = $('#menuBtn');
    const closeBtn = $('#closeMenuBtn');
    const scrim = $('#scrim');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        const open = !document.body.classList.contains('menu-open');
        setMenu(open);
        if (open) {
          closeSearch();
          const first = $('#sidebar .nav-item');
          if (first) setTimeout(() => first.focus(), 60);
        }
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', () => closeMenu(true));
    if (scrim) scrim.addEventListener('click', () => closeMenu(true));

    const searchInput = $('#searchInput');
    const searchBox = $('#searchBox');
    const searchToggle = $('#searchToggle');
    if (searchInput) {
      searchInput.addEventListener('input', renderSearchResults);
      searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) renderSearchResults(); });
      searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeSearch();
          searchInput.blur();
        } else if (event.key === 'ArrowDown') {
          const first = $('#searchResults a');
          if (first) { event.preventDefault(); first.focus(); }
        } else if (event.key === 'Enter') {
          const first = $('#searchResults a');
          if (first && searchInput.value.trim()) {
            event.preventDefault();
            location.hash = first.getAttribute('href');
            searchInput.value = '';
            closeSearch();
          }
        }
      });
    }
    const results = $('#searchResults');
    if (results) {
      results.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
          if (searchInput) searchInput.value = '';
          closeSearch();
          if (searchInput) searchInput.blur();
        }
      });
      results.addEventListener('keydown', (event) => {
        const links = $$('a', results);
        const current = links.indexOf(document.activeElement);
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          (links[current + 1] || links[0]).focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (current <= 0) { if (searchInput) searchInput.focus(); }
          else links[current - 1].focus();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          closeSearch();
          if (searchInput) searchInput.focus();
        }
      });
    }
    if (searchToggle) {
      searchToggle.addEventListener('click', () => {
        const open = !document.body.classList.contains('search-open');
        if (open) {
          document.body.classList.add('search-open');
          searchToggle.setAttribute('aria-expanded', 'true');
          closeMenu(false);
          if (searchInput) {
            searchInput.focus();
            if (searchInput.value.trim()) renderSearchResults();
          }
        } else {
          closeSearch();
        }
      });
    }
    document.addEventListener('click', (event) => {
      if (!searchBox) return;
      if (!searchBox.contains(event.target) && event.target !== searchToggle && !(searchToggle && searchToggle.contains(event.target))) {
        closeSearch();
      }
    });
    document.addEventListener('keydown', (event) => {
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey && !$('dialog[open]')) {
        event.preventDefault();
        if (searchInput) {
          if (window.matchMedia('(max-width: 1020px)').matches) {
            document.body.classList.add('search-open');
            if (searchToggle) searchToggle.setAttribute('aria-expanded', 'true');
          }
          searchInput.focus();
          searchInput.select();
        }
      } else if (event.key === 'Escape') {
        if (document.body.classList.contains('menu-open')) closeMenu(true);
        else if (document.body.classList.contains('search-open')) closeSearch();
      }
    });

    const skip = $('#skipLink');
    if (skip) {
      skip.addEventListener('click', () => {
        const view = $('#view');
        if (view) {
          view.setAttribute('tabindex', '-1');
          view.focus({ preventScroll: false });
        }
      });
    }

    $$('[data-open-help]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeMenu(false);
        const dialog = $('#helpDialog');
        if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
      });
    });
    $$('dialog').forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
    });
    $$('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dialog = btn.closest('dialog');
        if (dialog) dialog.close();
      });
    });
    const resetConfirm = $('#resetConfirm');
    if (resetConfirm) {
      resetConfirm.addEventListener('click', () => {
        const dialog = $('#resetDialog');
        if (dialog) dialog.close();
        state = normalizeState(null);
        saveState();
        toast('学习记录已清空');
        if (parseRoute().name === 'path' && (!location.hash || location.hash === '#/path' || location.hash === '#/')) renderRoute();
        else location.hash = '#/path';
      });
    }
  }

  function init() {
    state = loadState();
    buildSearchIndex();
    bindStatic();
    window.addEventListener('hashchange', () => {
      renderRoute();
      const view = $('#view');
      if (view) view.focus({ preventScroll: true });
    });
    if (!location.hash) {
      try { history.replaceState(null, '', '#/path'); } catch (e) { /* file:// 下个别浏览器不允许改写，忽略即可 */ }
    }
    renderRoute();
  }

  init();
})();

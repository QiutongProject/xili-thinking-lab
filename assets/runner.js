/* 析理 · JavaScript 代码运行器
   在 Web Worker 中执行学习者的函数，超时自动终止；Worker 不可用时退回主线程执行。 */
(function () {
  'use strict';

  function buildWorkerSource() {
    return [
      "self.onmessage = function (event) {",
      "  var data = event.data || {};",
      "  var logs = [];",
      "  function fmt(v) {",
      "    try {",
      "      if (typeof v === 'string') return v;",
      "      if (typeof v === 'undefined') return 'undefined';",
      "      if (typeof v === 'function') return '[function]';",
      "      return JSON.stringify(v);",
      "    } catch (e) { return String(v); }",
      "  }",
      "  var fakeConsole = {",
      "    log: function () { logs.push(Array.prototype.map.call(arguments, fmt).join(' ')); },",
      "    info: function () { logs.push(Array.prototype.map.call(arguments, fmt).join(' ')); },",
      "    warn: function () { logs.push(Array.prototype.map.call(arguments, fmt).join(' ')); },",
      "    error: function () { logs.push(Array.prototype.map.call(arguments, fmt).join(' ')); }",
      "  };",
      "  function send(payload) { payload.__xl = true; self.postMessage(payload); }",
      "  try {",
      "    var factory = new Function('console', '\"use strict\";\\n' + data.code + '\\n;return (typeof ' + data.fnName + ' === \"function\") ? ' + data.fnName + ' : null;');",
      "    var fn = factory(fakeConsole);",
      "    if (!fn) { send({ ok: false, error: '没有找到函数 ' + data.fnName + '，请检查函数名是否拼写正确。', logs: logs }); return; }",
      "    var results = data.tests.map(function (test) {",
      "      try { return { name: test.name, ok: true, value: fn.apply(null, test.args) }; }",
      "      catch (err) { return { name: test.name, ok: false, error: (err && err.message) ? err.message : String(err) }; }",
      "    });",
      "    send({ ok: true, results: results, logs: logs });",
      "  } catch (err) {",
      "    var name = err && err.name ? err.name + ': ' : '';",
      "    send({ ok: false, error: name + ((err && err.message) ? err.message : String(err)), logs: logs });",
      "  }",
      "};"
    ].join('\n');
  }

  function sameValue(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a === 'number' && typeof b === 'number') return Number.isNaN(a) && Number.isNaN(b);
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      return a.every((v, i) => sameValue(v, b[i]));
    }
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      const ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && sameValue(a[k], b[k]));
    }
    return false;
  }

  function grade(test, raw) {
    if (!raw || !raw.ok) {
      return { name: test.name, status: 'error', expected: test.expected, got: undefined, error: raw && raw.error ? raw.error : '运行失败' };
    }
    const tol = typeof test.tol === 'number' ? test.tol : 0;
    let pass;
    if (typeof test.expected === 'number' && typeof raw.value === 'number') {
      pass = Number.isFinite(raw.value) && Math.abs(raw.value - test.expected) <= tol;
    } else {
      pass = sameValue(raw.value, test.expected);
    }
    return { name: test.name, status: pass ? 'pass' : 'fail', expected: test.expected, got: raw.value, error: null };
  }

  function runInline(code, task) {
    const logs = [];
    const fmt = (v) => {
      try {
        if (typeof v === 'string') return v;
        if (typeof v === 'undefined') return 'undefined';
        if (typeof v === 'function') return '[function]';
        return JSON.stringify(v);
      } catch (e) { return String(v); }
    };
    const fakeConsole = {
      log: (...args) => logs.push(args.map(fmt).join(' ')),
      info: (...args) => logs.push(args.map(fmt).join(' ')),
      warn: (...args) => logs.push(args.map(fmt).join(' ')),
      error: (...args) => logs.push(args.map(fmt).join(' '))
    };
    let payload;
    try {
      const factory = new Function('console', '"use strict";\n' + code + '\n;return (typeof ' + task.fn + ' === "function") ? ' + task.fn + ' : null;');
      const fn = factory(fakeConsole);
      if (!fn) {
        payload = { ok: false, error: `没有找到函数 ${task.fn}，请检查函数名是否拼写正确。`, logs };
      } else {
        const raw = task.tests.map((test) => {
          try { return { name: test.name, ok: true, value: fn.apply(null, test.args) }; }
          catch (err) { return { name: test.name, ok: false, error: err && err.message ? err.message : String(err) }; }
        });
        payload = { ok: true, results: raw, logs };
      }
    } catch (err) {
      payload = { ok: false, error: `${err && err.name ? err.name + ': ' : ''}${err && err.message ? err.message : String(err)}`, logs };
    }
    return finish(payload, task);
  }

  function finish(payload, task) {
    const logs = payload.logs || [];
    if (!payload.ok) {
      return { ok: false, error: payload.error || '代码没有成功运行。', results: [], logs };
    }
    const results = payload.results.map((raw, i) => grade(task.tests[i], raw));
    return { ok: true, error: null, results, logs };
  }

  function run(code, task) {
    return new Promise((resolve) => {
      let settled = false;
      let worker = null;
      let url = null;
      let timer = null;

      const done = (payload) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (worker) { try { worker.terminate(); } catch (e) { /* 已结束 */ } }
        if (url) { try { URL.revokeObjectURL(url); } catch (e) { /* 已释放 */ } }
        resolve(finish(payload, task));
      };

      try {
        const blob = new Blob([buildWorkerSource()], { type: 'text/javascript' });
        url = URL.createObjectURL(blob);
        worker = new Worker(url);
      } catch (err) {
        resolve(runInline(code, task));
        return;
      }

      timer = setTimeout(() => {
        done({ ok: false, error: '运行超时：代码超过 2.5 秒仍未结束。检查一下循环条件，或是否缺少让递归停下来的基础情形。', logs: [] });
      }, 2500);

      worker.onmessage = (event) => {
        const payload = event.data;
        if (!payload || payload.__xl !== true) return;
        done(payload);
      };
      worker.onerror = (event) => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        if (settled) return;
        // Worker 本身无法启动或加载失败时，退回主线程执行一次。
        settled = true;
        if (timer) clearTimeout(timer);
        if (worker) { try { worker.terminate(); } catch (e) { /* 已结束 */ } }
        if (url) { try { URL.revokeObjectURL(url); } catch (e) { /* 已释放 */ } }
        resolve(runInline(code, task));
      };

      worker.postMessage({ code, fnName: task.fn, tests: task.tests });
    });
  }

  function formatValue(value) {
    try {
      if (typeof value === 'undefined') return 'undefined';
      if (typeof value === 'number') {
        if (Number.isInteger(value)) return String(value);
        return String(Number(value.toFixed(10)));
      }
      if (typeof value === 'string') return JSON.stringify(value);
      if (typeof value === 'function') return '[function]';
      return JSON.stringify(value);
    } catch (e) {
      return String(value);
    }
  }

  window.XL_RUNNER = { run, formatValue, sameValue };
})();

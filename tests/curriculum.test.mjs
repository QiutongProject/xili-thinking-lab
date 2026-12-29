import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

const ROOT = resolve(import.meta.dirname, '..');

function loadCurriculum() {
  const code = readFileSync(resolve(ROOT, 'assets/curriculum.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: 'assets/curriculum.js' });
  return sandbox.window.XL_CURRICULUM;
}

function loadSolution(lesson) {
  const factory = new Function(`${lesson.code.solution}\n; return ${lesson.code.fn};`);
  return factory();
}

function checkTest(test, actual) {
  if (typeof test.expected === 'number' && typeof actual === 'number') {
    const tol = typeof test.tol === 'number' ? test.tol : 0;
    return Number.isFinite(actual) && Math.abs(actual - test.expected) <= tol;
  }
  try {
    assert.deepStrictEqual(actual, test.expected);
    return true;
  } catch {
    return false;
  }
}

const C = loadCurriculum();
const lessons = C.lessons;

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}\u{2600}-\u{26FF}]/u;
const PLACEHOLDER = /\b(foo|foobar|bar|acme|john doe|jane doe|lorem ipsum)\b/i;

function allVisibleText() {
  const parts = [];
  const add = (v) => { if (typeof v === 'string') parts.push(v); };
  for (const l of lessons) {
    [l.method, l.title, l.question, l.summary, l.goal, l.remember, l.duration].forEach(add);
    l.concepts.forEach(add);
    l.keyPoints.forEach(add);
    for (const b of l.read) {
      add(b.text); add(b.label); add(b.expr); add(b.note); add(b.code); add(b.caption);
      (b.items || []).forEach(add);
      (b.head || []).forEach(add);
      (b.rows || []).flat().forEach(add);
    }
    Object.values(l.lab).forEach((v) => Array.isArray(v) ? v.forEach(add) : add(v));
    Object.values(l.code).forEach((v) => {
      if (Array.isArray(v)) v.forEach((t) => typeof t === 'object' ? add(t.name) : add(t));
      else add(v);
    });
    for (const q of l.quiz) {
      add(q.prompt); add(q.explain);
      q.options.forEach((o) => { add(o.text); add(o.key); });
    }
  }
  return parts;
}

test('课程结构：六课、四个学习步骤、路由所需的字段齐全', () => {
  assert.equal(C.course.name, '析理');
  assert.equal(lessons.length, 6);
  assert.equal(C.course.stages.map((s) => s.id).join(','), 'read,lab,code,quiz');
  const ids = lessons.map((l) => l.id);
  assert.equal(ids.join(','), 'abstraction,logic,recurrence,probability,algorithm,modeling');
  assert.equal(new Set(ids).size, 6);
  lessons.forEach((l, i) => {
    assert.equal(l.n, i + 1);
    assert.ok(l.title.length >= 4 && l.title.length <= 10, `${l.id} 标题长度`);
    assert.ok(l.question.length >= 8, `${l.id} 驱动问题`);
    assert.ok(l.summary.length >= 12);
    assert.ok(l.duration.includes('分钟'));
    assert.ok(l.concepts.length >= 4);
    assert.ok(l.keyPoints.length >= 4);
    assert.ok(l.remember.length >= 15);
    assert.ok(Array.isArray(l.read) && l.read.length >= 8, `${l.id} 阅读内容太少`);
    assert.ok(l.read.filter((b) => b.type === 'code').length >= 1, `${l.id} 缺少代码示例`);
    assert.ok(l.read.filter((b) => b.type === 'formula').length >= 1, `${l.id} 缺少公式`);
  });
});

test('每课都有完整的推演元数据与四道延伸思考题', () => {
  for (const l of lessons) {
    assert.ok(l.lab.title.length >= 3);
    assert.ok(l.lab.brief.length >= 10);
    assert.ok(l.lab.conclusion.length >= 20);
    assert.ok(Array.isArray(l.lab.questions));
    assert.equal(l.lab.questions.length, 4, `${l.id} 推演思考题数量`);
    l.lab.questions.forEach((q) => {
      assert.ok(typeof q === 'string' && q.length >= 18, `${l.id} 思考题过短: ${q}`);
      assert.ok(/[？?。]/.test(q), `${l.id} 思考题缺少标点: ${q}`);
    });
  }
});

test('每课三道检验题：选项、答案与解释有效', () => {
  for (const l of lessons) {
    assert.equal(l.quiz.length, 3, `${l.id} 题量`);
    const qids = new Set();
    for (const q of l.quiz) {
      assert.ok(!qids.has(q.id), `${l.id} 重复题号`);
      qids.add(q.id);
      assert.equal(q.options.length, 4, `${l.id}/${q.id} 选项数`);
      const keys = q.options.map((o) => o.key).join(',');
      assert.equal(keys, 'A,B,C,D');
      assert.ok(keys.includes(q.answer), `${l.id}/${q.id} 答案不在选项中`);
      assert.ok(q.prompt.length >= 8);
      assert.ok(q.explain.length >= 12, `${l.id}/${q.id} 缺少解释`);
      const texts = new Set(q.options.map((o) => o.text));
      assert.equal(texts.size, 4, `${l.id}/${q.id} 选项重复`);
    }
  }
});

test('实战任务：参考实现能通过全部测试，初始代码是待补全的骨架', () => {
  for (const l of lessons) {
    assert.ok(l.code.title.length >= 4);
    assert.ok(l.code.prompt.length >= 15);
    assert.ok(l.code.details.length >= 2);
    assert.ok(l.code.hints.length >= 2);
    assert.ok(l.code.tests.length >= 4);
    assert.ok(/^[A-Za-z_$][\w$]*$/.test(l.code.fn), `${l.id} 函数名`);
    const fn = loadSolution(l);
    assert.equal(typeof fn, 'function', `${l.id} 参考实现中找不到 ${l.code.fn}`);
    for (const t of l.code.tests) {
      let actual;
      try { actual = fn(...t.args); } catch (err) { assert.fail(`${l.id}/${t.name} 参考实现抛错: ${err.message}`); }
      assert.ok(checkTest(t, actual), `${l.id}/${t.name}: 期望 ${JSON.stringify(t.expected)}，得到 ${JSON.stringify(actual)}`);
    }
    // 初始代码是待补全的骨架：不执行它（二分查找的空循环骨架会一直循环），只检查结构。
    assert.notEqual(l.code.starter, l.code.solution, `${l.id} 初始代码不能直接等于参考实现`);
    assert.ok(l.code.starter.includes(`function ${l.code.fn}`), `${l.id} 初始代码缺少函数声明 ${l.code.fn}`);
    assert.ok(l.code.starter.includes('//'), `${l.id} 初始代码应保留引导注释`);
  }
});

test('概率题的期望值与公式一致', () => {
  const l = lessons.find((x) => x.id === 'probability');
  const exact = (n) => {
    if (n > 365) return 1;
    let p = 1;
    for (let i = 0; i < n; i++) p *= (365 - i) / 365;
    return 1 - p;
  };
  for (const t of l.code.tests) {
    assert.ok(Math.abs(t.expected - exact(t.args[0])) < 1e-15, `测试 ${t.name} 的期望值精度不足`);
    assert.ok(t.tol > 0 && t.tol <= 1e-9);
  }
  assert.ok(Math.abs(exact(23) - 0.5072972343239857) < 1e-15);
  assert.ok(Math.abs(exact(50) - 0.9703735795779884) < 1e-15);
});

test('围栏与比价：测试数据与数学模型一致', () => {
  const fence = lessons.find((x) => x.id === 'abstraction');
  for (const t of fence.code.tests) {
    const [width, total] = t.args;
    assert.equal(t.expected, width * (total - 2 * width));
  }
  const model = lessons.find((x) => x.id === 'modeling');
  const costA = (d) => 6 + 2 * d;
  const costB = (d) => 10 + 1.2 * d;
  for (const t of model.code.tests) {
    const d = t.args[0];
    const a = costA(d), b = costB(d);
    const expected = Math.abs(a - b) < 1e-9 ? '一样' : a < b ? '甲' : '乙';
    assert.equal(t.expected, expected, `d=${d}`);
  }
  // 结课实战中的四组夜间加价检验数据
  const nightA = (d, h) => 6 + 2 * d + (h >= 22 ? 3 : 0);
  const nightB = (d, h) => 10 + 1.2 * d + (h >= 22 ? 2 : 0);
  const verdict = (d, h) => {
    const a = nightA(d, h), b = nightB(d, h);
    return Math.abs(a - b) < 1e-9 ? '一样' : a < b ? '甲' : '乙';
  };
  assert.equal(verdict(4, 21), '甲');
  assert.equal(verdict(5, 22), '乙');
  assert.equal(verdict(4, 23), '乙');
  assert.equal(verdict(3.75, 23), '一样');
  assert.equal(nightA(3.75, 23), 16.5);
  assert.equal(nightB(3.75, 23), 16.5);
  // 夜间分界点：9 + 2d = 12 + 1.2d
  const dNight = (12 - 9) / (2 - 1.2);
  assert.equal(dNight, 3.75);
});

test('二分查找与递推：关键期望值正确', () => {
  const alg = lessons.find((x) => x.id === 'algorithm');
  const fn = loadSolution(alg);
  assert.equal(fn([1, 3, 5, 7, 9, 11], 7), 3);
  assert.equal(fn([1, 3, 5, 7, 9, 11], 1), 0);
  assert.equal(fn([1, 3, 5, 7, 9, 11], 11), 5);
  assert.equal(fn([1, 3, 5, 7, 9, 11], 8), -1);
  assert.equal(fn([], 3), -1);
  assert.equal(Math.floor(Math.log2(100)) + 1, 7);
  assert.equal(Math.floor(Math.log2(1000)) + 1, 10);
  assert.equal(Math.floor(Math.log2(1000000)) + 1, 20);
  const rec = lessons.find((x) => x.id === 'recurrence');
  const ways = loadSolution(rec);
  const seq = [0, 1, 2];
  for (let n = 3; n <= 20; n++) seq[n] = seq[n - 1] + seq[n - 2];
  for (const t of rec.code.tests) assert.equal(ways(t.args[0]), seq[t.args[0]]);
  assert.equal(seq[20], 10946);
});

test('所有面向学习者的文本不含占位数据、emoji 或长破折号', () => {
  const text = allVisibleText().join('\n');
  assert.equal(PLACEHOLDER.test(text), false, '发现占位词');
  assert.equal(EMOJI.test(text), false, '发现 emoji 或符号字符');
  assert.equal(text.includes('—'), false, '发现长破折号，请改用冒号或逗号');
  const compact = text.replace(/\s+/g, '');
  assert.ok(compact.length >= 5000, '课程文本总量不足，内容可能不完整');
});

test('页面与静态资源引用齐全，可离线打开', () => {
  const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
  for (const asset of ['assets/styles.css', 'assets/curriculum.js', 'assets/labs.js', 'assets/runner.js', 'assets/app.js']) {
    assert.ok(html.includes(asset), `index.html 未引用 ${asset}`);
    assert.ok(existsSync(resolve(ROOT, asset)), `缺少文件 ${asset}`);
  }
  for (const [font, weight] of [['ibm-plex-sans-latin.woff2', '400 600'], ['ibm-plex-mono-400-latin.woff2', '400'], ['ibm-plex-mono-500-latin.woff2', '500']]) {
    const path = resolve(ROOT, 'assets/fonts', font);
    assert.ok(existsSync(path), `缺少字体 ${font}`);
    assert.ok(readFileSync(path).length > 5000, `字体文件异常 ${font}`);
    assert.ok(weight.length > 0);
  }
  const css = readFileSync(resolve(ROOT, 'assets/styles.css'), 'utf8');
  assert.ok(css.includes('IBM Plex Sans'), '未使用指定字体');
  assert.equal(/(linear|radial|conic)-gradient\(/.test(css), false, '样式中不应出现渐变');
  const app = readFileSync(resolve(ROOT, 'assets/app.js'), 'utf8');
  assert.ok(app.includes('XL_RUNNER.run'), '应用未接入代码运行器');
  assert.ok(app.includes('XL_LABS.create'), '应用未接入推演台');
  for (const route of ['path', 'lab', 'practice', 'review', 'lesson']) assert.ok(app.includes(`parts[0] === '${route}'`), `app.js 缺少路由 ${route}`);
  for (const href of ['#/path', '#/lab', '#/practice', '#/review']) assert.ok(html.includes(`href="${href}"`), `index.html 缺少导航链接 ${href}`);
  const labs = readFileSync(resolve(ROOT, 'assets/labs.js'), 'utf8');
  for (const id of lessons.map((l) => l.id)) assert.ok(labs.includes(`${id}:`), `labs.js 缺少 ${id} 推演台`);
});

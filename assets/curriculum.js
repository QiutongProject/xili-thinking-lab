/* 析理 · 课程数据
   六课都遵循同一条学习路径：概念 -> 推演 -> 实战 -> 检验。
   所有内容均为本项目原创，可直接修改本文件来增删课程。 */
(function () {
  'use strict';

  const course = {
    name: '析理',
    scope: '数学与编程思维 · 思维基石',
    tagline: '六种思维方法，六次动手推演。',
    description: '每课从一个具体问题出发：先读懂概念，再到推演台动手实验，然后用 JavaScript 写出解法，最后用自测和复述把方法留下来。',
    stages: [
      { id: 'read', label: '概念', verb: '读一读', blurb: '先看问题从哪里来，再把关键关系写清楚。' },
      { id: 'lab', label: '推演', verb: '动手试', blurb: '拖动、切换、试到边界，让规律自己显形。' },
      { id: 'code', label: '实战', verb: '写代码', blurb: '把刚才的想法翻译成函数，用测试验证。' },
      { id: 'quiz', label: '检验', verb: '做自测', blurb: '答对三道题，再用自己的话讲一遍。' }
    ]
  };

  const lessons = [
    {
      id: 'abstraction',
      n: 1,
      method: '抽象',
      title: '把问题变成变量',
      question: '24 米栅栏，靠墙围一块矩形菜地，怎样围面积最大？',
      summary: '从故事里找出会变的量、它们的关系和范围，把现实问题写成一个函数。',
      duration: '25 分钟',
      goal: '能区分变量与常量，并把一句情境翻译成含变量的关系式。',
      concepts: ['变量', '常量', '函数', '定义域'],
      read: [
        { type: 'p', html: '先别急着算。把问题读一遍：有一面墙，24 米栅栏只围三面。菜地的宽可以变，长也会跟着变，面积随之改变。我们要找的是让面积最大的那种围法。' },
        { type: 'h', text: '第一步：找出会变的量' },
        { type: 'p', html: '设菜地垂直于墙的那条边为 <strong>x</strong> 米。它一变，与墙平行的那条边就只能是 <strong>24 − 2x</strong> 米，因为两条宽和一条长一共用掉 24 米栅栏。' },
        { type: 'formula', label: '与墙平行的长', expr: '长 = 24 − 2x', note: '两条宽各为 x，所以从总长里减去 2x。' },
        { type: 'p', html: '这里的 x 是<strong>变量</strong>，24 是<strong>常量</strong>。变量是可以变的量，常量是在这个问题里固定不变的量。' },
        { type: 'h', text: '第二步：写出关系' },
        { type: 'formula', label: '面积函数', expr: 'A(x) = x(24 − 2x)', note: '定义域 0 < x < 12：长和宽都必须是正数。' },
        { type: 'p', html: '输入一个 x，就得到唯一的面积 A。这种“每个输入对应唯一输出”的关系就是<strong>函数</strong>。定义域 0 &lt; x &lt; 12 也不是装饰：x 太大，长会变成负数；x 太小，又浪费了栅栏。' },
        { type: 'h', text: '第三步：让计算机替你试' },
        { type: 'code', code: 'const area = (x) => x * (24 - 2 * x);\n\nfor (let x = 1; x < 12; x++) {\n  console.log(x, area(x));\n}', caption: '把关系写成函数，剩下的交给循环。' },
        { type: 'p', html: '运行这段代码，你会看到 x = 6 时面积最大，是 72 平方米。更一般地，如果栅栏总长是 L，最大值出现在 x = L / 4，面积是 L² / 8。' },
        { type: 'p', html: '抽象不是把细节全部丢掉，而是留下<strong>会改变答案的东西</strong>：变量、关系和范围。下次遇到“怎么安排最省”“怎样设计最好”的问题，先别列算式，先问自己：这里什么在变？它受什么约束？' }
      ],
      keyPoints: [
        '变量：会改变答案的量，例如菜地宽 x。',
        '常量：在这个问题里固定不变的量，例如 24 米栅栏。',
        '关系：用等式把变量连起来，例如 A = x(24 − 2x)。',
        '定义域：让情境有意义的取值范围，例如 0 < x < 12。'
      ],
      remember: '先找出会变的量，再写清它们的关系和范围。故事就变成了可以计算、可以检验的数学。',
      lab: {
        title: '靠墙菜地',
        brief: '拖动栅栏总长与菜地宽，观察长和面积怎样跟着变。',
        conclusion: '面积由宽 x 唯一决定：A = x(L − 2x)。当 x = L / 4 时面积最大，为 L² / 8。L = 24 时，x = 6，最大面积 72 平方米。',
        questions: [
          '把栅栏总长改成 30 米，最大面积会出现在哪里？先猜一猜，再到推演台里验证你的判断。',
          '为什么 x 不能取 0，也不能取 L / 2？如果取到这两个边界，情境里的长和宽会发生什么？',
          '如果墙的长度有限，长不能超过墙长，这个模型还要补上什么条件？',
          '观察面积公式 A = x(L − 2x)，为什么 x 和 L − 2x 的角色并不对称？'
        ]
      },
      code: {
        fn: 'fenceArea',
        title: '围栏面积函数',
        prompt: '一面墙旁用 total 米栅栏围三面，宽为 width 米。返回菜地的面积。',
        details: ['两条宽加上一条与墙平行的长，共用 total 米栅栏。', '先算长，再算面积。', '不需要处理不合法的输入。'],
        starter: 'function fenceArea(width, total) {\n  // 先算出与墙平行的那条边\n\n  // 再返回 宽 × 长\n  return 0;\n}',
        solution: 'function fenceArea(width, total) {\n  const length = total - 2 * width;\n  return width * length;\n}',
        hints: ['两条宽一共用掉 2 × width 米。', '与墙平行的长 = total − 2 × width。', '面积 = width × length。'],
        tests: [
          { name: '宽 6，总长 24', args: [6, 24], expected: 72 },
          { name: '宽 3，总长 24', args: [3, 24], expected: 54 },
          { name: '宽 4，总长 30', args: [4, 30], expected: 88 },
          { name: '宽 2.5，总长 15', args: [2.5, 15], expected: 25 }
        ]
      },
      quiz: [
        {
          id: 'q1',
          prompt: '一面墙旁用 24 米栅栏围三面，菜地宽为 x。面积 A 与 x 的关系是？',
          options: [
            { key: 'A', text: 'A = x(24 − 2x)' },
            { key: 'B', text: 'A = x(24 − x)' },
            { key: 'C', text: 'A = 2x(24 − 2x)' },
            { key: 'D', text: 'A = 24x' }
          ],
          answer: 'A',
          explain: '两条宽各为 x，与墙平行的长是 24 − 2x，所以 A = x(24 − 2x)。'
        },
        {
          id: 'q2',
          prompt: '下面哪一项在这个围菜地问题中是常量？',
          options: [
            { key: 'A', text: '栅栏总长 24 米' },
            { key: 'B', text: '菜地宽 x' },
            { key: 'C', text: '与墙平行的边长' },
            { key: 'D', text: '菜地面积 A' }
          ],
          answer: 'A',
          explain: '24 米在问题里固定不变；其余三个量都会随围法改变。'
        },
        {
          id: 'q3',
          prompt: '如果栅栏总长是 L，当宽 x = L / 4 时，最大面积是多少？',
          options: [
            { key: 'A', text: 'L² / 8' },
            { key: 'B', text: 'L² / 4' },
            { key: 'C', text: 'L² / 16' },
            { key: 'D', text: '2L²' }
          ],
          answer: 'A',
          explain: '代入 A = x(L − 2x)：L/4 × (L − L/2) = L² / 8。L = 24 时就是 72 平方米。'
        }
      ]
    },

    {
      id: 'logic',
      n: 2,
      method: '逻辑',
      title: '条件与真值',
      question: '“先修课已修完，且测验及格或老师批准”，这句规则到底在说什么？',
      summary: '把自然语言里的“且、或、非”翻译成表达式，用真值表检查每一种情况。',
      duration: '25 分钟',
      goal: '能写出复合条件，并用真值表和德摩根律检查它是否说对了。',
      concepts: ['命题', '真值表', '且或非', '德摩根律', '运算符优先级'],
      read: [
        { type: 'p', html: '选课规则写着：A（先修课已修完）且（B（测验至少 60 分）或 C（老师批准））。看起来很清楚，可一旦写成代码，少一个括号就可能把规则改掉。' },
        { type: 'h', text: '命题与真值' },
        { type: 'p', html: '能判断真假的陈述叫<strong>命题</strong>。用 A、B、C 这样的字母表示命题，每个命题只有两种可能：真或假。三个命题一共有 2 × 2 × 2 = 8 种组合。' },
        { type: 'h', text: '三个连接词' },
        { type: 'list', items: [
          '<strong>且</strong>（<code>&amp;&amp;</code>）：两边都真，结果才真。',
          '<strong>或</strong>（<code>||</code>）：至少一边真，结果就真。数学和编程里的“或”通常允许两边都真。',
          '<strong>非</strong>（<code>!</code>）：把真变假，把假变真。'
        ] },
        { type: 'p', html: '把规则直译成表达式：<code>A &amp;&amp; (B || C)</code>。括号必须先算，因为它规定的是“A 成立，并且后面那个或命题成立”。' },
        { type: 'formula', label: '选课规则', expr: 'E = A && (B || C)', note: '三个命题，八行真值表，一行也不能漏。' },
        { type: 'h', text: '少一个括号会怎样' },
        { type: 'code', code: '// 正确写法\nconst eligible = done && (score >= 60 || approved);\n\n// 常见错误：&& 比 || 先算\nconst wrong = done && score >= 60 || approved;\n// 实际等于 (done && score >= 60) || approved', caption: '运算符优先级：&& 高于 ||。拿不准时，直接加括号。' },
        { type: 'p', html: '当 A 假、C 真时，错误写法 <code>(A &amp;&amp; B) || C</code> 仍然返回真，正确规则却必须拒绝：先修课没修完，老师批准也不能选。括号改变的是整个规则的含义，不能靠运气。' },
        { type: 'h', text: '德摩根律：把“非”推进去' },
        { type: 'formula', label: '德摩根律', expr: '!(A || B) ≡ !A && !B\n!(A && B) ≡ !A || !B', note: '否定整个括号时，且与或互换，两个部分都要否定。' },
        { type: 'p', html: '“不是（有驾照或有陪同）”等价于“没有驾照且没有陪同”。写否定条件时，这两条律能帮你少犯错。' },
        { type: 'p', html: '真值表看起来笨，却是一张<strong>完整的检查清单</strong>。当条件变多、嵌套变深时，先把每一种真假组合列出来，比凭感觉读句子可靠得多。' }
      ],
      keyPoints: [
        '命题只有真、假两种取值；n 个命题有 2ⁿ 种组合。',
        'A && B 都真才真；A || B 至少一个真就真；!A 真假颠倒。',
        '&& 的优先级高于 ||，括号可以改变计算顺序。',
        '德摩根律：!(A || B) ≡ !A && !B，!(A && B) ≡ !A || !B。'
      ],
      remember: '把模糊的规则翻译成带括号的表达式，再把每一种真假都代进去检查一遍。',
      lab: {
        title: '资格判定台',
        brief: '切换三个条件，对照正确规则与漏括号写法的真值表。',
        conclusion: '正确规则是 A && (B || C)。漏掉括号后，&& 先算，表达式变成 (A && B) || C：只要 C 为真，即使先修课没修完也会被放行。',
        questions: [
          '当 A 假、C 真时，为什么漏括号的写法会放行？在真值表里找出对应的两行，说说它们为什么不同。',
          '把“不是（有驾照且有家长陪同）”改写成不含括号否定的条件，再用德摩根律检查一遍。',
          '如果把选课规则再加一个条件 D，真值表会多出几行？为什么不是多一行？',
          '在 JavaScript 里，什么时候必须写括号？举一个不加括号就会出错的例子。'
        ]
      },
      code: {
        fn: 'canEnroll',
        title: '选课资格判定',
        prompt: '先修课已修完（done），且满足“测验至少 60 分（score >= 60）或老师批准（approved）”时，返回 true；否则返回 false。',
        details: ['先处理“先修课没修完”的情况，直接返回 false。', '剩下的条件是一个“或”：分数达标，或者老师批准。', '返回布尔值 true 或 false。'],
        starter: 'function canEnroll(done, score, approved) {\n  // 先修课没修完：直接返回 false\n\n  // 再判断：分数达到 60，或者老师批准\n\n}',
        solution: 'function canEnroll(done, score, approved) {\n  if (!done) return false;\n  return score >= 60 || approved;\n}',
        hints: ['如果 done 是 false，后面的条件都不用看了。', '“或”写成 ||，只要一边为真，整个表达式就为真。', '等价写法：return done && (score >= 60 || approved);'],
        tests: [
          { name: '已修完，75 分，无批准', args: [true, 75, false], expected: true },
          { name: '已修完，40 分，有批准', args: [true, 40, true], expected: true },
          { name: '未修完，100 分，有批准', args: [false, 100, true], expected: false },
          { name: '已修完，59 分，无批准', args: [true, 59, false], expected: false },
          { name: '已修完，60 分，无批准', args: [true, 60, false], expected: true }
        ]
      },
      quiz: [
        {
          id: 'q1',
          prompt: '与 !(P || Q) 等价的是？',
          options: [
            { key: 'A', text: '!P && !Q' },
            { key: 'B', text: '!P || !Q' },
            { key: 'C', text: 'P && Q' },
            { key: 'D', text: '!P && Q' }
          ],
          answer: 'A',
          explain: '德摩根律：否定一个“或”，等于分别否定后再“且”。'
        },
        {
          id: 'q2',
          prompt: '在 JavaScript 中，a || b && c 的实际计算顺序是？',
          options: [
            { key: 'A', text: 'a || (b && c)' },
            { key: 'B', text: '(a || b) && c' },
            { key: 'C', text: 'a && (b || c)' },
            { key: 'D', text: '(a && b) || c' }
          ],
          answer: 'A',
          explain: '&& 的优先级高于 ||，所以先算 b && c。拿不准就加括号。'
        },
        {
          id: 'q3',
          prompt: '规则：年满 18 岁，且（有驾照 或 有家长陪同）。下面哪种情况可以通过？',
          options: [
            { key: 'A', text: '18 岁，无驾照，有家长陪同' },
            { key: 'B', text: '17 岁，有驾照，有家长陪同' },
            { key: 'C', text: '18 岁，无驾照，无陪同' },
            { key: 'D', text: '17 岁，有驾照，无陪同' }
          ],
          answer: 'A',
          explain: '必须同时满足“年满 18 岁”和“有驾照或有陪同”。只有 A 两项都满足。'
        }
      ]
    },

    {
      id: 'recurrence',
      n: 3,
      method: '递推',
      title: '找规律与递推',
      question: '跳上 n 级台阶，每次只能跨 1 级或 2 级，一共有多少种跳法？',
      summary: '不猜下一个数，而是追问：最后一步从哪里来？',
      duration: '25 分钟',
      goal: '能写清递推的起点、关系与边界，并用循环实现。',
      concepts: ['递推', '递归', '基础情形', '斐波那契', '数学归纳法'],
      read: [
        { type: 'p', html: '从最简单的台阶数开始数：1 级台阶只有 1 种跳法；2 级台阶可以一次跨 2 级，也可以分两次跨 1 级，共 2 种。3 级呢？' },
        { type: 'table', head: ['台阶数 n', '1', '2', '3', '4', '5'], rows: [['跳法 f(n)', '1', '2', '3', '5', '8']] },
        { type: 'p', html: '只凭 1, 2, 3, 5, 8 就猜“下一个是 13”，不够踏实。换一种问法：<strong>到达第 n 级的最后一步，可能是从哪里来的？</strong>' },
        { type: 'list', items: [
          '最后一步跨 1 级：之前一定站在第 n − 1 级，有 f(n − 1) 种走法。',
          '最后一步跨 2 级：之前一定站在第 n − 2 级，有 f(n − 2) 种走法。',
          '两类最后一步互不重叠，又包括了全部情况，所以把它们相加。'
        ] },
        { type: 'formula', label: '递推关系', expr: 'f(1) = 1，f(2) = 2\nf(n) = f(n − 1) + f(n − 2)   (n ≥ 3)', note: '起点、关系、范围，一个都不能少。' },
        { type: 'p', html: '这就是<strong>递推</strong>：先站稳最小的情形，再用前面的答案算出后面的答案。它和数学归纳法是同一个思路：起点成立；假设前面的都成立，就能推出下一步也成立。' },
        { type: 'h', text: '从递归到循环' },
        { type: 'code', code: '// 直接按定义写：清楚，但会重复计算\nfunction ways(n) {\n  if (n === 1) return 1;\n  if (n === 2) return 2;\n  return ways(n - 1) + ways(n - 2);\n}\n\n// 只记住前两个答案：快得多\nfunction waysFast(n) {\n  if (n === 1) return 1;\n  let prev = 1, cur = 2;\n  for (let i = 3; i <= n; i++) {\n    [prev, cur] = [cur, prev + cur];\n  }\n  return cur;\n}', caption: '递归版本需要两个基础情形，循环版本只保留前两个答案。' },
        { type: 'p', html: '递归版本必须写清<strong>基础情形</strong>：n = 1 和 n = 2。少了它们，函数会一直往下调用自己，永远停不下来。循环版本用两个变量保存前两项，把重复计算省掉，时间从指数级降到线性。' },
        { type: 'p', html: '同样的递推还藏在别处：用 1×2 骨牌铺满 2×n 的棋盘、兔子繁殖、某些爬楼梯的变体。认出“最后一步只有两种来源”，就认出了同一个模型。' }
      ],
      keyPoints: [
        '起点：f(1) = 1，f(2) = 2。',
        '关系：最后一步要么跨 1 级，要么跨 2 级，所以 f(n) = f(n − 1) + f(n − 2)。',
        '分类要不重不漏：两类最后一步没有交集，又覆盖全部情况。',
        '递归要有基础情形；循环可以用两个变量把空间降到 O(1)。'
      ],
      remember: '先解决最小的情况，再想清楚：最后一步怎样由前面的答案拼出来。',
      lab: {
        title: '跳格子',
        brief: '改变台阶数，看最后一步怎样把前两级答案加起来。',
        conclusion: '最后一步只能是跨 1 级或跨 2 级，所以 f(n) = f(n − 1) + f(n − 2)，起点 f(1) = 1、f(2) = 2。数列是 1, 2, 3, 5, 8, 13, 21, …',
        questions: [
          '如果每次可以跨 1 级、2 级或 3 级，递推式会变成什么？起点又该写哪几项？',
          '为什么循环版本只需要记住前两个答案？被替换掉的更早答案，之后还会用到吗？',
          '用 1×2 骨牌铺满 2×n 的棋盘，最后一块骨牌有哪两种放法？它和上台阶是同一个递推吗？',
          '递归版本写起来更短，为什么 n 很大时反而更慢？试着数一数它重复算了哪些项。'
        ]
      },
      code: {
        fn: 'climbWays',
        title: '上台阶的跳法',
        prompt: '有 n 级台阶（n ≥ 1），每次可以跨 1 级或 2 级。返回跳到第 n 级的不同跳法数。',
        details: ['起点：1 级有 1 种，2 级有 2 种。', '从 3 级开始，每一级等于前两级之和。', 'n 不会超过 30，结果在安全整数范围内。'],
        starter: 'function climbWays(n) {\n  // 起点：1 级和 2 级分别有几种？\n\n  // 用两个变量记住前两级，从 3 循环到 n\n\n}',
        solution: 'function climbWays(n) {\n  if (n === 1) return 1;\n  let prev = 1;\n  let cur = 2;\n  for (let i = 3; i <= n; i++) {\n    const next = prev + cur;\n    prev = cur;\n    cur = next;\n  }\n  return cur;\n}',
        hints: ['先单独返回 n === 1 的情况。', '循环开始前：prev = 1 代表 f(1)，cur = 2 代表 f(2)。', '每一轮先算 next = prev + cur，再把 prev 和 cur 一起往后挪一位。'],
        tests: [
          { name: 'n = 1', args: [1], expected: 1 },
          { name: 'n = 2', args: [2], expected: 2 },
          { name: 'n = 3', args: [3], expected: 3 },
          { name: 'n = 5', args: [5], expected: 8 },
          { name: 'n = 10', args: [10], expected: 89 },
          { name: 'n = 20', args: [20], expected: 10946 }
        ]
      },
      quiz: [
        {
          id: 'q1',
          prompt: '已知 f(1) = 1，f(2) = 2，f(n) = f(n − 1) + f(n − 2)。f(6) 等于多少？',
          options: [
            { key: 'A', text: '13' },
            { key: 'B', text: '8' },
            { key: 'C', text: '12' },
            { key: 'D', text: '21' }
          ],
          answer: 'A',
          explain: '依次算：f(3) = 3，f(4) = 5，f(5) = 8，f(6) = 13。'
        },
        {
          id: 'q2',
          prompt: '为什么可以把 f(n) 写成 f(n − 1) + f(n − 2)，而不会重复或遗漏？',
          options: [
            { key: 'A', text: '最后一步要么跨 1 级，要么跨 2 级，两类互不重叠且包括全部情况' },
            { key: 'B', text: '因为每一步都有两种选择，所以直接乘 2' },
            { key: 'C', text: '因为 f(n) 一定等于 2n − 1' },
            { key: 'D', text: '因为跨 1 级和跨 2 级的走法一样多' }
          ],
          answer: 'A',
          explain: '按最后一步分类，两类走法没有交集，合起来就是全部。'
        },
        {
          id: 'q3',
          prompt: '递归函数 ways(n) 如果没有写基础情形（n = 1 或 n = 2 时直接返回），会发生什么？',
          options: [
            { key: 'A', text: '函数会不断调用自己，最终栈溢出' },
            { key: 'B', text: '会自动返回 0' },
            { key: 'C', text: '结果恰好等于正确答案' },
            { key: 'D', text: '只会慢一点，结果仍然正确' }
          ],
          answer: 'A',
          explain: '没有停下来的条件，递归就永远到不了终点。'
        }
      ]
    },

    {
      id: 'probability',
      n: 4,
      method: '计数与概率',
      title: '数得清，才算得准',
      question: '一个班 50 人，至少有两人同一天生日的可能性有多大？',
      summary: '用补集把复杂计数变简单，再用随机模拟检验理论。',
      duration: '30 分钟',
      goal: '能用乘法原理和补集计算概率，并知道模拟与理论的区别。',
      concepts: ['加法原理', '乘法原理', '补集', '排列组合', '模拟'],
      read: [
        { type: 'p', html: '先凭直觉猜一猜：50 个人里，至少两人同一天生日的可能性有多大？很多人会猜“很小”。答案其实是 <strong>97.0%</strong>，几乎可以肯定。' },
        { type: 'h', text: '先数清楚：乘法原理' },
        { type: 'p', html: '先忽略闰年，假设每个人的生日在 365 天里等可能。n 个人的生日组合一共有 365ⁿ 种。直接数“至少一对相同”太乱，因为可能有两对、三对，甚至三四人同一天。' },
        { type: 'p', html: '改用<strong>补集</strong>：先数“没有任何两人同生日”。第 1 个人随便选；第 2 个人不能和第 1 个人相同，只剩 364 天；第 3 个人只剩 363 天……每一步的选择数相乘：' },
        { type: 'formula', label: '补集与乘法原理', expr: 'P(无人同生日) = (365 × 364 × … × (365 − n + 1)) / 365ⁿ\nP(至少一对同生日) = 1 − P(无人同生日)', note: '当 n > 365 时，根据抽屉原理，至少一对同生日的概率是 1。' },
        { type: 'p', html: '代入 n = 23，得到 50.7%；n = 50，得到 97.0%。人数增加时，新增的每个人都要和前面所有人比较，可能“撞车”的配对按 n(n − 1) / 2 增长，所以概率上升得比直觉快得多。' },
        { type: 'h', text: '排列与组合，什么时候用哪个' },
        { type: 'list', items: [
          '<strong>排列</strong>讲顺序：从 n 个不同对象里取 k 个排成一列，有 n! / (n − k)! 种。',
          '<strong>组合</strong>不讲顺序：只选出 k 个，有 C(n, k) = n! / (k!(n − k)!) 种。',
          '判断方法：交换两个元素的位置，如果算一种新情况就用排列，否则用组合。'
        ] },
        { type: 'h', text: '让随机实验来对照' },
        { type: 'code', code: 'function hasSharedBirthday(n) {\n  const seen = new Set();\n  for (let i = 0; i < n; i++) {\n    const day = Math.floor(Math.random() * 365);\n    if (seen.has(day)) return true;\n    seen.add(day);\n  }\n  return false;\n}', caption: 'Set 记住已经出现过的生日；再次遇到同一天就返回 true。' },
        { type: 'p', html: '重复模拟很多间教室，用“出现同生日的次数 ÷ 总次数”估计概率。模拟次数越多，频率通常越接近理论值，但不会保证完全相等。模型也有假设：365 天等可能、忽略闰年与真实出生分布。说清假设，结论才有边界。' }
      ],
      keyPoints: [
        '乘法原理：分步完成一件事，每步的选择数相乘。',
        '补集：P(至少一个) = 1 − P(一个都没有)。',
        '排列讲顺序，组合不讲顺序；交换位置看是否算新情况。',
        '模拟用频率估计概率：试验越多通常越接近，但不保证相等。'
      ],
      remember: '直接数“至少一个”很难时，就数它的反面；算不清时，就让随机实验来对照，但别忘了说明模型假设。',
      lab: {
        title: '生日实验室',
        brief: '拖动人数，对照理论曲线，再模拟几百间教室。',
        conclusion: 'n = 23 时理论概率约为 50.7%，n = 50 时约为 97.0%。模拟频率会随试验次数增加而接近理论值，这是用随机试验估计概率的依据。',
        questions: [
          'n = 23 时概率已经超过一半，为什么？试着用“可能撞车的生日配对有多少对”来解释。',
          '模拟 200 间教室和模拟 2000 间教室，哪一个频率通常更接近理论值？为什么？',
          '如果一年按 366 天计算，23 人至少一对同生日的概率会变大还是变小？说说理由。',
          '“生日在 365 天里等可能”是一个假设。真实出生日期并不均匀，这会让概率变大还是变小？'
        ]
      },
      code: {
        fn: 'sharedBirthdayChance',
        title: '同生日的理论概率',
        prompt: '一年按 365 天计，n 个人的生日在 365 天里等可能。返回“至少两人同一天生日”的概率（0 到 1 之间的数）。',
        details: ['先算“没有任何两人同生日”的概率 p。', '用 1 − p 得到答案。', 'n 大于 365 时直接返回 1。n = 1 时概率为 0。'],
        starter: 'function sharedBirthdayChance(n) {\n  // 如果 n > 365，直接返回 1\n\n  // 用循环累乘“无人同生日”的概率 p\n  // 再返回 1 - p\n  return 0;\n}',
        solution: 'function sharedBirthdayChance(n) {\n  if (n > 365) return 1;\n  let p = 1;\n  for (let i = 0; i < n; i++) {\n    p *= (365 - i) / 365;\n  }\n  return 1 - p;\n}',
        hints: ['“无人同生日”的概率从 1 开始，依次乘以 (365 − i) / 365。', 'i 从 0 循环到 n − 1，正好乘 n 项。', '循环结束后返回 1 − p。'],
        tests: [
          { name: 'n = 1', args: [1], expected: 0, tol: 1e-12 },
          { name: 'n = 2', args: [2], expected: 0.002739726027397249, tol: 1e-12 },
          { name: 'n = 23', args: [23], expected: 0.5072972343239857, tol: 1e-9 },
          { name: 'n = 50', args: [50], expected: 0.9703735795779884, tol: 1e-9 },
          { name: 'n = 366', args: [366], expected: 1, tol: 1e-12 }
        ]
      },
      quiz: [
        {
          id: 'q1',
          prompt: '5 个人站成一排，甲乙两人必须相邻，一共有多少种排法？',
          options: [
            { key: 'A', text: '48' },
            { key: 'B', text: '24' },
            { key: 'C', text: '120' },
            { key: 'D', text: '20' }
          ],
          answer: 'A',
          explain: '把甲乙捆成一个整体，与另外 3 人共 4 个对象，有 4! = 24 种；甲乙内部有 2 种顺序，所以 24 × 2 = 48 种。'
        },
        {
          id: 'q2',
          prompt: '一年按 365 天计，3 个人的生日“没有任何两人相同”的概率是？',
          options: [
            { key: 'A', text: '(365 × 364 × 363) / 365³' },
            { key: 'B', text: '363 / 365' },
            { key: 'C', text: '365³ / (365 × 364 × 363)' },
            { key: 'D', text: '1 − (365 × 364 × 363) / 365³' }
          ],
          answer: 'A',
          explain: '第 1 人任选 365 天，第 2 人剩 364 天，第 3 人剩 363 天，按乘法原理相乘，再除以全部 365³ 种可能。'
        },
        {
          id: 'q3',
          prompt: '重复模拟很多间教室后，得到的“至少两人同生日”的频率与理论概率是什么关系？',
          options: [
            { key: 'A', text: '通常会接近理论值，但不保证完全相等' },
            { key: 'B', text: '一定等于理论值' },
            { key: 'C', text: '一定大于理论值' },
            { key: 'D', text: '与理论概率无关' }
          ],
          answer: 'A',
          explain: '随机模拟用频率估计概率，试验越多通常越接近，但每次结果仍有随机波动。'
        }
      ]
    },

    {
      id: 'algorithm',
      n: 5,
      method: '算法与效率',
      title: '让步骤越来越少',
      question: '在 1 到 100 里猜一个数，为什么最多 7 次就能猜中？',
      summary: '每次把候选范围折半，用对数看清步骤增长得有多慢。',
      duration: '30 分钟',
      goal: '能写出二分查找，并解释为什么它比逐个查找快。',
      concepts: ['二分查找', '循环不变量', '复杂度', '对数'],
      read: [
        { type: 'p', html: '裁判心里想一个 1 到 100 的整数，你每次猜一个数，裁判只说“大了”“小了”或“对了”。如果从 1 开始一个一个猜，最坏要猜 100 次。有没有更聪明的办法？' },
        { type: 'h', text: '先猜正中间' },
        { type: 'p', html: '第一步猜 50。如果裁判说“小了”，那么 1 到 50 全部排除，答案只可能在 51 到 100 这 50 个数里。一次反馈，就砍掉了一半候选。接着猜剩余范围的中点，再砍一半。' },
        { type: 'p', html: '用 <strong>lo</strong> 和 <strong>hi</strong> 记录“答案还可能在哪里”。每一轮取中点 <strong>mid = ⌊(lo + hi) / 2⌋</strong>，比较后把 lo 或 hi 移到 mid 的另一侧。循环停下来时，要么找到了，要么区间为空。整个过程中始终成立一句话：如果目标存在，它一定在 [lo, hi] 里。这叫<strong>循环不变量</strong>。' },
        { type: 'formula', label: '范围每次减半', expr: '100 → 50 → 25 → 13 → 7 → 4 → 2 → 1', note: '最多 7 次，就能把范围缩到 1 个数。' },
        { type: 'h', text: '用对数看增长' },
        { type: 'p', html: '范围有 n 个数，每次折半，最多需要 ⌊log₂ n⌋ + 1 次比较。n 翻一倍，次数只加 1：' },
        { type: 'table', head: ['候选个数 n', '100', '1,000', '1,000,000'], rows: [['逐个查找（最坏）', '100', '1,000', '1,000,000'], ['二分查找（最坏）', '7', '10', '20']] },
        { type: 'p', html: '逐个查找是 O(n)，二分查找是 O(log n)。当 n 是一百万时，差别是“一百万步”和“二十步”。' },
        { type: 'h', text: '写成代码' },
        { type: 'code', code: 'function binarySearch(sorted, target) {\n  let lo = 0, hi = sorted.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (sorted[mid] === target) return mid;\n    if (sorted[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}', caption: '找到就返回下标；区间为空还没找到，就返回 −1。' },
        { type: 'p', html: '二分查找有一个前提：数据已经排好序，或者答案空间有“越往一边越大”的单调性。对无序数组用二分，比较结果不能告诉你该扔掉哪一半。' }
      ],
      keyPoints: [
        '二分查找每一步都把候选范围缩小一半。',
        '循环不变量：如果目标存在，它一定在当前区间 [lo, hi] 里。',
        'n 个有序元素，最坏比较次数是 ⌊log₂ n⌋ + 1。',
        '前提是数据有序，或反馈具有单调性。'
      ],
      remember: '每一步都让还可能的范围缩小一半，问题规模就从 n 变成了 log₂ n。',
      lab: {
        title: '猜数裁判',
        brief: '逐步执行二分查找，看候选范围怎样对半缩小。',
        conclusion: '1 到 100 最多需要 7 次比较；每猜一次，候选区间至少减半。二分查找要求数据有序，或用“大了/小了”这类单调反馈。',
        questions: [
          '如果数组没有排序，二分查找还可能给出正确结果吗？请自己举一个反例，并说明在哪一步被误导。',
          '把候选个数从 100 换成 1000，最坏次数为什么只从 7 变成 10？用对数解释这个变化。',
          '如果每次猜完只告诉你“对不对”，不告诉你“大了还是小了”，还能用二分吗？为什么？',
          '在二分查找里，循环条件 lo <= hi 能不能改成 lo < hi？改掉之后会漏掉哪种情况？'
        ]
      },
      code: {
        fn: 'binarySearch',
        title: '二分查找',
        prompt: 'sorted 是一个升序排列的数组。返回 target 在其中的下标；如果不存在，返回 -1。',
        details: ['数组已经从小到大排好序，元素互不相同。', '用 lo 和 hi 表示当前还可能存在的下标范围。', '循环条件是 lo <= hi；每次比较 sorted[mid] 与 target。'],
        starter: 'function binarySearch(sorted, target) {\n  let lo = 0, hi = sorted.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    // 比较 sorted[mid] 与 target，缩小 lo 或 hi\n\n  }\n  return -1;\n}',
        solution: 'function binarySearch(sorted, target) {\n  let lo = 0, hi = sorted.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (sorted[mid] === target) return mid;\n    if (sorted[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
        hints: ['如果 sorted[mid] 正好等于 target，直接返回 mid。', '如果 sorted[mid] 比 target 小，答案只可能在右半边：lo = mid + 1。', '如果 sorted[mid] 比 target 大，答案只可能在左半边：hi = mid - 1。'],
        tests: [
          { name: '[1, 3, 5, 7, 9, 11] 中找 7', args: [[1, 3, 5, 7, 9, 11], 7], expected: 3 },
          { name: '[1, 3, 5, 7, 9, 11] 中找 1', args: [[1, 3, 5, 7, 9, 11], 1], expected: 0 },
          { name: '[1, 3, 5, 7, 9, 11] 中找 11', args: [[1, 3, 5, 7, 9, 11], 11], expected: 5 },
          { name: '[1, 3, 5, 7, 9, 11] 中找 8', args: [[1, 3, 5, 7, 9, 11], 8], expected: -1 },
          { name: '空数组中找 3', args: [[], 3], expected: -1 },
          { name: '[2, 4, 6, 8, 10, 12, 14] 中找 14', args: [[2, 4, 6, 8, 10, 12, 14], 14], expected: 6 }
        ]
      },
      quiz: [
        {
          id: 'q1',
          prompt: '在 1 到 1000 之间猜数，用“每次猜中点”的二分策略，最坏需要猜多少次？',
          options: [
            { key: 'A', text: '10' },
            { key: 'B', text: '100' },
            { key: 'C', text: '500' },
            { key: 'D', text: '32' }
          ],
          answer: 'A',
          explain: '⌊log₂ 1000⌋ + 1 = 9 + 1 = 10。每猜一次，候选范围至多减半。'
        },
        {
          id: 'q2',
          prompt: '对一个数组使用二分查找，最重要的前提是？',
          options: [
            { key: 'A', text: '数组已经有序，或反馈具有单调性' },
            { key: 'B', text: '数组长度必须是偶数' },
            { key: 'C', text: '数组里不能有重复数字' },
            { key: 'D', text: '只能查找正数' }
          ],
          answer: 'A',
          explain: '只有有序（或单调）时，“大了”或“小了”才能告诉你应该扔掉哪一半。'
        },
        {
          id: 'q3',
          prompt: '二分查找中当前 lo = 37、hi = 50，mid = ⌊(lo + hi) / 2⌋ 等于多少？',
          options: [
            { key: 'A', text: '43' },
            { key: 'B', text: '44' },
            { key: 'C', text: '42' },
            { key: 'D', text: '45' }
          ],
          answer: 'A',
          explain: '37 + 50 = 87，87 ÷ 2 = 43.5，向下取整得到 43。'
        }
      ]
    },

    {
      id: 'modeling',
      n: 6,
      method: '函数与建模',
      title: '用模型做决定',
      question: '跑腿 8 公里，选甲还是选乙？',
      summary: '把两个方案写成一次函数，用交点和定义域说明该选谁。',
      duration: '25 分钟',
      goal: '能根据真实条件写一次函数模型，并用交点解释结论。',
      concepts: ['一次函数', '斜率', '截距', '交点', '定义域'],
      read: [
        { type: 'p', html: '校园跑腿有两家平台。甲：起步价 6 元，每公里再收 2 元。乙：起步价 10 元，每公里再收 1.2 元。跑 8 公里，选哪家更省？如果每天跑的距离不一样，又该怎么选？' },
        { type: 'h', text: '把方案写成函数' },
        { type: 'p', html: '设距离为 d 公里（d ≥ 0）。两个方案的费用都由“起步价 + 每公里单价 × 距离”组成，这是一次函数 y = kd + b 的样子。' },
        { type: 'formula', label: '两个费用函数', expr: 'C甲(d) = 2d + 6\nC乙(d) = 1.2d + 10', note: '斜率 k 是每公里增加的费用，截距 b 是起步价。' },
        { type: 'p', html: '甲的斜率大，费用涨得快，但起点低；乙的斜率小，涨得慢，但起点高。两条直线一定会相交，交点就是两家费用相同的地方。' },
        { type: 'h', text: '求交点，分区间' },
        { type: 'formula', label: '令两个费用相等', expr: '2d + 6 = 1.2d + 10\n0.8d = 4\nd = 5', note: 'd = 5 公里时，两家都是 16 元。' },
        { type: 'p', html: '在交点左边 d &lt; 5，甲的图像更低，甲便宜；在交点右边 d &gt; 5，乙的图像更低。代入 d = 8：甲是 2 × 8 + 6 = 22 元，乙是 1.2 × 8 + 10 = 19.6 元，省 2.4 元。' },
        { type: 'h', text: '代码里的同一个模型' },
        { type: 'code', code: "const costA = (d) => 2 * d + 6;\nconst costB = (d) => 1.2 * d + 10;\n\nfunction cheaperPlan(d) {\n  const a = costA(d), b = costB(d);\n  if (Math.abs(a - b) < 1e-9) return '一样';\n  return a < b ? '甲' : '乙';\n}", caption: '先算两家费用，再比较；差值极小时视为一样。' },
        { type: 'p', html: '写代码前先问：变量是什么、单位是什么、定义域到哪里？如果平台还有时间加价、优惠券或夜间费用，模型就要改写。模型不是现实本身，它是为了回答某个问题而做的简化；说清假设，结论才有意义。' }
      ],
      keyPoints: [
        '一次函数 y = kd + b：k 是每公里增加的费用，b 是起步价。',
        '交点：令两个函数相等，解出分界距离。',
        '交点两侧：图像更低的那条线更便宜。',
        '定义域和假设决定结论的适用范围。'
      ],
      remember: '把两个选择写成函数，交点就是分界线，定义域决定结论能用到哪里。',
      lab: {
        title: '跑腿比价',
        brief: '拖动距离，让两条费用直线替你做出选择。',
        conclusion: '当 d < 5 公里时甲更便宜，d = 5 时两家都是 16 元，d > 5 时乙更便宜。8 公里时甲 22 元、乙 19.6 元，乙省 2.4 元。',
        questions: [
          '如果甲把每公里单价降到 1.8 元，交点会向左还是向右移动？先算一算，再用推演台验证。',
          '什么情况下两家费用会“一样”？这时两个函数的值和图像分别有什么特点？',
          '给模型再加一个“夜间加价”，需要改动函数里的哪一部分？截距、斜率，还是两者都变？',
          '现实中的价格还有优惠券、堵车和等待时间。哪些因素会改变斜率，哪些会改变截距？'
        ]
      },
      code: {
        fn: 'cheaperPlan',
        title: '跑腿比价器',
        prompt: "甲：6 + 2d 元；乙：10 + 1.2d 元（d 为公里数）。返回更便宜的平台：'甲'、'乙'，或费用相同时返回 '一样'。",
        details: ["返回值必须是字符串 '甲'、'乙' 或 '一样'。", '先分别算出两家的费用，再比较大小。', 'd ≥ 0，可以是小数。'],
        starter: "function cheaperPlan(km) {\n  const costA = 6 + 2 * km;\n  const costB = 10 + 1.2 * km;\n  // 比较 costA 与 costB，返回 '甲'、'乙' 或 '一样'\n\n}",
        solution: "function cheaperPlan(km) {\n  const costA = 6 + 2 * km;\n  const costB = 10 + 1.2 * km;\n  if (Math.abs(costA - costB) < 1e-9) return '一样';\n  return costA < costB ? '甲' : '乙';\n}",
        hints: ["d = 5 时两家都是 16 元，应返回 '一样'。", '可以用 Math.abs(costA - costB) < 1e-9 判断“费用相同”。', "如果 costA 更小，返回 '甲'；否则返回 '乙'。"],
        tests: [
          { name: 'd = 0', args: [0], expected: '甲' },
          { name: 'd = 2.5', args: [2.5], expected: '甲' },
          { name: 'd = 5', args: [5], expected: '一样' },
          { name: 'd = 8', args: [8], expected: '乙' },
          { name: 'd = 15', args: [15], expected: '乙' }
        ]
      },
      quiz: [
        {
          id: 'q1',
          prompt: '甲：6 + 2d，乙：10 + 1.2d。交点 d = 5 表示什么？',
          options: [
            { key: 'A', text: '5 公里时两家同价；少于 5 公里甲便宜，多于 5 公里乙便宜' },
            { key: 'B', text: '5 公里时甲更便宜' },
            { key: 'C', text: '5 公里时乙更便宜' },
            { key: 'D', text: '两家永远不会同价' }
          ],
          answer: 'A',
          explain: 'd < 5 时甲的图像更低；d = 5 时都是 16 元；d > 5 时乙的图像更低。'
        },
        {
          id: 'q2',
          prompt: '如果甲改成 5 + 2d，乙仍是 10 + 1.2d，两家同价的距离是多少？',
          options: [
            { key: 'A', text: '6.25 公里' },
            { key: 'B', text: '5 公里' },
            { key: 'C', text: '8 公里' },
            { key: 'D', text: '4 公里' }
          ],
          answer: 'A',
          explain: '解 5 + 2d = 10 + 1.2d，得到 0.8d = 5，d = 6.25。'
        },
        {
          id: 'q3',
          prompt: '在 C甲(d) = 2d + 6 中，斜率 2 的实际含义是？',
          options: [
            { key: 'A', text: '每增加 1 公里，费用增加 2 元' },
            { key: 'B', text: '起步价是 2 元' },
            { key: 'C', text: '每增加 1 元，可以多跑 2 公里' },
            { key: 'D', text: '无论跑多远，费用都是 2 元' }
          ],
          answer: 'A',
          explain: '一次函数 y = kd + b 中，k 是每增加 1 个单位 d 时 y 的增加量，b 才是起步价。'
        }
      ]
    }
  ];

  window.XL_CURRICULUM = { course, lessons };
})();

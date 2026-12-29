# 析理 · 数学与编程思维实验室

一个用 **JavaScript** 开发的互动教学项目：六种思维方法，六次动手推演，六道代码实战。每课从一个具体问题出发，先读懂概念，再到推演台动手实验，然后用 JavaScript 写出解法，最后用自测和复述把方法留下来。

没有构建步骤，没有第三方依赖。双击 `index.html` 就能用，也可以启动本地服务器访问。

- 在线体验：https://qiutongproject.github.io/xili-thinking-lab/
- 源码仓库：https://github.com/QiutongProject/xili-thinking-lab

![学习路径首页](docs/screenshots/home.jpg)

## 快速开始

```bash
# 方式一：直接打开
# 双击 index.html，或把它拖进浏览器

# 方式二：克隆后启动本地服务器（默认 http://127.0.0.1:4173）
git clone https://github.com/QiutongProject/xili-thinking-lab.git
cd xili-thinking-lab
npm start

# 运行课程内容与参考实现的自动测试（Node 22+）
npm test
```

需要现代浏览器（Chrome、Edge、Safari、Firefox）。Node 只用于跑测试和本地服务器，学习过程本身不需要安装任何东西。

## 课程地图

| 第几课 | 思维方法 | 驱动问题 | 推演台 | 代码实战 | 核心概念 |
| --- | --- | --- | --- | --- | --- |
| 1 | 抽象 | 24 米栅栏靠墙围菜地，怎样围面积最大？ | 靠墙菜地 | `fenceArea(width, total)` | 变量、常量、函数、定义域 |
| 2 | 逻辑 | “先修课已修完，且测验及格或老师批准”到底在说什么？ | 资格判定台 | `canEnroll(done, score, approved)` | 真值表、且或非、德摩根律、优先级 |
| 3 | 递推 | 跳上 n 级台阶，每次跨 1 或 2 级，有多少种跳法？ | 跳格子 | `climbWays(n)` | 基础情形、递推关系、递归与循环 |
| 4 | 计数与概率 | 50 人里至少两人同一天生日的可能性有多大？ | 生日实验室 | `sharedBirthdayChance(n)` | 乘法原理、补集、排列组合、模拟 |
| 5 | 算法与效率 | 1 到 100 猜数，为什么最多 7 次就能猜中？ | 猜数裁判 | `binarySearch(sorted, target)` | 二分查找、循环不变量、对数 |
| 6 | 函数与建模 | 跑腿 8 公里，选甲还是选乙？ | 跑腿比价 | `cheaperPlan(km)` | 一次函数、斜率、截距、交点、定义域 |

每一课都有四步：**概念 → 推演 → 实战 → 检验**。四步都留下记录，才算掌握一种方法；首页和复盘本会如实显示进度。

## 里有什么

- **六座可以动手的推演台**：滑杆、开关、真值表、柱状图、模拟曲线、100 格候选数，全部原生 DOM + SVG 绘制，不依赖图表库。
- **真正会运行代码的实战页**：在 Web Worker 中执行学习者写的函数，逐条显示测试结果、期望值与实际值；2.5 秒超时后自动终止并提示检查循环或递归。Worker 不可用时自动退回主线程执行。
- **十八道带解释的选择题**：答错会显示解释、把错题收进复盘本；答对后标记为“已订正”。每课还配一道开放式的“讲给自己听”复述框。
- **复盘本**：按课查看 24 个学习步骤的掌握情况，集中回看错过的题与最近动态，也可以一键清空本机记录。
- **全局搜索**：按 `/` 聚焦搜索框，检索课程、概念、推演、实战和检验；支持方向键与回车跳转。
- **自适应布局**：桌面端是侧栏 + 纸面工作区；平板和手机折叠为顶栏 + 抽屉导航，推演台和实战页按单列重新排布。
- **纯本机记录**：学习进度、代码草稿、选择题记录和复述笔记都保存在浏览器 `localStorage`，不上传任何数据。

## 截图

| 推演台：靠墙菜地 | 实战：二分查找 |
| --- | --- |
| ![靠墙菜地](docs/screenshots/lab-fence.jpg) | ![二分查找实战](docs/screenshots/practice.jpg) |

| 复盘本 | 手机端首页 |
| --- | --- |
| ![复盘本](docs/screenshots/review.jpg) | ![手机端首页](docs/screenshots/mobile-home.jpg) |

## 项目结构

```text
.
├── index.html                  页面外壳、侧栏/顶栏骨架、对话框
├── assets/
│   ├── styles.css              设计 token、布局、组件与响应式样式
│   ├── curriculum.js           六课内容：阅读、要点、推演元数据、代码题、选择题
│   ├── labs.js                 六个推演台组件（原生 DOM + SVG）
│   ├── runner.js               Web Worker 代码运行器与结果判定
│   ├── app.js                  hash 路由、本机状态、页面渲染、搜索、对话框
│   └── fonts/                  IBM Plex Sans / Mono 的本地 woff2 文件与 OFL 许可
├── scripts/serve.mjs           零依赖本地静态服务器
├── tests/curriculum.test.mjs   课程结构、数学期望值、参考实现与资源检查
├── docs/
│   ├── TEACHING.md             教师指南：节奏、逐课教学卡、量规、纸笔替代
│   └── screenshots/            README 使用的界面截图
├── LICENSE                     MIT License
├── package.json
└── README.md
```

## 内容与数据

`assets/curriculum.js` 是唯一的内容来源。它把课程组织成 `window.XL_CURRICULUM = { course, lessons }`，不依赖任何框架。一课的数据大致如下：

```js
{
  id: 'abstraction',
  n: 1,
  method: '抽象',
  title: '把问题变成变量',
  question: '24 米栅栏，靠墙围一块矩形菜地，怎样围面积最大？',
  summary: '……',
  goal: '……',
  concepts: ['变量', '常量', '函数', '定义域'],
  read: [ { type: 'p', html: '……' }, { type: 'formula', expr: 'A(x) = x(24 − 2x)' }, { type: 'code', code: '……' } ],
  keyPoints: ['……'],
  remember: '……',
  lab: { title: '靠墙菜地', brief: '……', conclusion: '……', questions: ['……'] },
  code: {
    fn: 'fenceArea',
    prompt: '……',
    starter: 'function fenceArea(width, total) {\n  // ……\n}',
    solution: 'function fenceArea(width, total) {\n  const length = total - 2 * width;\n  return width * length;\n}',
    hints: ['……'],
    tests: [ { name: '宽 6，总长 24', args: [6, 24], expected: 72 } ]
  },
  quiz: [ { id: 'q1', prompt: '……', options: [{ key: 'A', text: '……' }], answer: 'A', explain: '……' } ]
}
```

### 想再加一课？

1. 在 `lessons` 数组里追加一课，填好上面的字段；首页、课程目录、搜索、复盘本和实战列表会自动出现。
2. 在 `assets/labs.js` 里写一个推演台函数，并注册到文件末尾的 `factories` 映射。
3. 在 `tests/curriculum.test.mjs` 里补一条数学期望值断言，运行 `npm test`。
4. 若新增了代码题，建议在浏览器里实际跑一遍初始代码（应失败）和参考实现（应通过）。

### 状态结构

`localStorage` 键名是 `xili.state.v1`，结构为：

```js
{
  version: 1,
  lastLesson: 'abstraction',
  stages: { abstraction: { read: true, lab: true, code: false, quiz: false } },
  code: { abstraction: { source: '……', passedSource: '……', attempts: 3, revealed: false } },
  quiz: { abstraction: { solved: { q1: true }, wrong: { q2: ['B'] } } },
  notes: { abstraction: '我的复述……' },
  activity: [ { ts: 1767000000000, lessonId: 'abstraction', type: 'lab', text: '推演 · 靠墙菜地' } ]
}
```

加载时会做一次规范化：缺失的课程补齐默认值，未知字段忽略，损坏的 JSON 回退为空进度。代码通过时同时记录 `passedSource`，这样重置代码或改动草稿后，页面不会继续显示“已通过”的旧状态。

## 测试与检查

```bash
npm test
```

九组 Node 测试覆盖：

- 课程结构、四步元数据与四道延伸思考题；
- 三道选择题的选项、答案与解释是否完整；
- 六道代码题的参考实现是否通过全部 31 组测试，初始骨架是否保留函数名与引导注释；
- 概率、围栏、比价、二分、递推与结课实战的数学期望值；
- 面向学习者的文本中是否混入占位词、emoji 或长破折号；
- 页面资源引用和字体文件是否齐全。

开发过程中还用真实 Chrome（1440 / 768 / 390 三个宽度）做过以下验证：六个推演台的交互与数值、六道代码题的通过路径、超时 / 语法错误 / 缺失函数三种失败路径、草稿跨页面保留、搜索与跳转、移动端抽屉与搜索、复盘本与清空记录对话框，以及 `file://` 直接打开。所有主要页面在桌面、平板、手机宽度下均无横向溢出。

## 设计说明

- **方向**：`framed-sheet`（seed 751355822），未做重绘。蓝绿灰的低饱和框架同时托住侧栏与顶栏，白色纸面承载学习内容，层次来自色调而不是阴影。
- **产品面孔**：框架取“实验记录纸”的蓝绿灰；正文与标题用 IBM Plex Sans，IBM Plex Mono 只用于代码、函数名和少量数字标识；主强调色是深青色，只在数据、进度和当前状态上出现。
- **签名元素**：首页的“思维阶梯”把六种方法排成从左到右逐级升高的台阶，每一级用四段进度条表示四步完成情况；六个推演台各自拥有一张可操作的数据图。
- **交互与反馈**：按下、悬停、聚焦、标签页切换、对话框与 toast 都有明确状态；同时遵循 `prefers-reduced-motion`。
- **字体离线可用**：IBM Plex Sans（可变字重 400 到 600）与 IBM Plex Mono（400 / 500）的拉丁字符 woff2 文件放在 `assets/fonts/`，中文回退到系统黑体。

## 许可

- 项目代码与原创课程内容采用 [MIT License](LICENSE)。
- IBM Plex Sans 与 IBM Plex Mono 字体文件按 SIL Open Font License 1.1 授权，许可全文见 [assets/fonts/OFL.txt](assets/fonts/OFL.txt)。

## 边界与说明

- 代码运行器用于学习基础语法，**不是安全沙箱**：它限制执行时间并隔离在 Worker 中，但没有禁用网络或浏览器 API。请只运行你自己或学生写的代码。
- 学习记录只存在当前浏览器；换浏览器、无痕窗口或清空站点数据后不会保留，也没有账号同步。
- 数学内容以建立思维为主，概率部分采用“365 天等可能、忽略闰年”的课堂模型；更严谨的讨论见教师指南中的拓展问题。

## 教师使用

带课节奏、逐课教学卡、常见误区、评估量规、纸笔替代方案与结课实战参考答案，见 [docs/TEACHING.md](docs/TEACHING.md)。

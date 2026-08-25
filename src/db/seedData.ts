import { db, generateId, generateQuestionNumber } from '../db/database'
import type { Question } from '../types'

const sampleQuestions: Omit<Question, 'id' | 'number' | 'createdAt' | 'updatedAt' | 'viewCount'>[] = [
  {
    type: 'single_choice',
    content: '已知集合 $A = \\{x \\mid x^2 - 3x + 2 \\leq 0\\}$，$B = \\{x \\mid x > 0\\}$，则 $A \\cap B =$',
    options: [
      { content: '$[1, 2]$', images: [], tables: [] },
      { content: '$(0, 2]$', images: [], tables: [] },
      { content: '$[1, +\\infty)$', images: [], tables: [] },
      { content: '$(0, +\\infty)$', images: [], tables: [] },
    ],
    solutions: [{
      id: generateId(),
      answer: 'A',
      analysis: '解不等式 $x^2 - 3x + 2 \\leq 0$ 得 $A = [1, 2]$，又 $B = (0, +\\infty)$，所以 $A \\cap B = [1, 2]$。',
      label: '解法一',
      images: [],
      tables: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }],
    tags: ['高考真题', '易错题'],
    difficulty: 2,
    source: '2024年新高考I卷',
    grade: '高一',
    knowledgePoints: ['kp-1-1-3-2'],
    errorType: 'none',
    images: [],
  },
  {
    type: 'fill',
    content: '函数 $f(x) = \\frac{\\ln x}{x}$ 的最大值为 ____。',
    solutions: [{
      id: generateId(),
      answer: '$\\frac{1}{e}$',
      analysis: "求导：$f'(x) = \\frac{1 - \\ln x}{x^2}$，令 $f'(x) = 0$ 得 $x = e$。当 $0 < x < e$ 时 $f'(x) > 0$，当 $x > e$ 时 $f'(x) < 0$，故 $f(x)$ 在 $x = e$ 处取最大值 $f(e) = \\frac{1}{e}$。",
      label: '解法一',
      images: [],
      tables: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }],
    tags: ['经典题', '压轴题'],
    difficulty: 3,
    source: '教材例题改编',
    grade: '高二',
    knowledgePoints: ['kp-2-2-2-3'],
    errorType: 'none',
    images: [],
  },
  {
    type: 'solution',
    content: '已知椭圆 $C: \\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1 \\ (a > b > 0)$ 的离心率为 $\\frac{1}{2}$，且过点 $(1, \\frac{3}{2})$。\n\n(1) 求椭圆 $C$ 的方程；\n(2) 设直线 $l: y = x + m$ 与椭圆 $C$ 交于 $A, B$ 两点，若 $|AB| = \\frac{4\\sqrt{2}}{3}$，求 $m$ 的值。',
    solutions: [
      {
        id: generateId(),
        answer: '(1) $\\frac{x^2}{4} + \\frac{y^2}{3} = 1$；(2) $m = \\pm 1$',
        analysis: "(1) 由 $e = \\frac{c}{a} = \\frac{1}{2}$ 得 $a = 2c$，$b^2 = a^2 - c^2 = 3c^2$。代入点 $(1, \\frac{3}{2})$：$\\frac{1}{4c^2} + \\frac{9/4}{3c^2} = 1$，解得 $c^2 = 1$，故 $a^2 = 4$，$b^2 = 3$。椭圆方程为 $\\frac{x^2}{4} + \\frac{y^2}{3} = 1$。",
        label: '解法一',
        images: [],
        tables: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        id: generateId(),
        answer: '',
        analysis: "(2) 联立 $\\frac{x^2}{4} + \\frac{(x+m)^2}{3} = 1$ 得 $7x^2 + 8mx + 4m^2 - 12 = 0$。由弦长公式 $|AB| = \\sqrt{1+1} \\cdot \\sqrt{\\Delta / 49} = \\frac{4\\sqrt{2}}{3}$，解得 $\\Delta = 16(12 - 3m^2)/49 \\cdot 49 = 16(12-3m^2)$，进而 $m = \\pm 1$。",
        label: '解法二',
        images: [],
        tables: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
    tags: ['高考真题', '压轴题'],
    difficulty: 5,
    source: '2024年新高考II卷第21题',
    grade: '高三',
    knowledgePoints: ['kp-7-3-1-1', 'kp-7-3-4-1'],
    errorType: 'teacher',
    images: [],
  },
  {
    type: 'single_choice',
    content: '若 $\\sin\\alpha = \\frac{3}{5}$，$\\alpha \\in (0, \\frac{\\pi}{2})$，则 $\\cos 2\\alpha =$',
    options: [
      { content: '$\\frac{7}{25}$', images: [], tables: [] },
      { content: '$\\frac{16}{25}$', images: [], tables: [] },
      { content: '$-\\frac{7}{25}$', images: [], tables: [] },
      { content: '$\\frac{18}{25}$', images: [], tables: [] },
    ],
    solutions: [{
      id: generateId(),
      answer: 'A',
      analysis: '由 $\\sin\\alpha = \\frac{3}{5}$，$\\alpha \\in (0, \\frac{\\pi}{2})$，得 $\\cos\\alpha = \\frac{4}{5}$。$\\cos 2\\alpha = 1 - 2\\sin^2\\alpha = 1 - \\frac{18}{25} = \\frac{7}{25}$。',
      label: '解法一',
      images: [],
      tables: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }],
    tags: ['月考题'],
    difficulty: 2,
    source: '2024年3月月考',
    grade: '高一',
    knowledgePoints: ['kp-3-1-4-2'],
    errorType: 'student',
    images: [],
  },
  {
    type: 'multiple_choice',
    content: '下列函数中，既是奇函数又在区间 $(0, +\\infty)$ 上单调递增的是（　）',
    options: [
      { content: '$y = x^3$', images: [], tables: [] },
      { content: '$y = \\sin x$', images: [], tables: [] },
      { content: '$y = x$', images: [], tables: [] },
      { content: '$y = x + \\frac{1}{x}$', images: [], tables: [] },
    ],
    solutions: [{
      id: generateId(),
      answer: 'AC',
      analysis: '$y = x^3$ 与 $y = x$ 都是奇函数且在 $(0, +\\infty)$ 上单调递增；$y = \\sin x$ 是奇函数但不是单调函数；$y = x + \\frac{1}{x}$ 是奇函数，但在 $(0, +\\infty)$ 上先减后增（$x = 1$ 处取极小值 $2$），不满足单调递增。故选 $A、C$。',
      label: '解法一',
      images: [],
      tables: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }],
    tags: ['经典题', '易错题'],
    difficulty: 3,
    source: '教材例题改编',
    grade: '高一',
    knowledgePoints: ['kp-2-1-1-1', 'kp-2-1-4-2'],
    errorType: 'none',
    images: [],
  },
]

export async function seedSampleData() {
  const count = await db.questions.count()
  if (count > 0) return

  const now = Date.now()
  for (const sq of sampleQuestions) {
    const number = await generateQuestionNumber()
    const question: Question = {
      ...sq,
      id: generateId(),
      number,
      createdAt: now,
      updatedAt: now,
      viewCount: 0,
    }
    await db.questions.add(question)
  }
}

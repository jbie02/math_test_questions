/**
 * 将 OCR 识别出的 Unicode 数学符号 / 常见排版转换为 LaTeX 命令。
 * 覆盖高中数学常见符号：根号、上标、下标、分数、集合、希腊字母、箭头等。
 * 转换不完美是预期行为——用户可在校对弹窗中手动修正。
 */

// 上标字符映射
const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', 'ⁿ': 'n', 'ˣ': 'x',
}

// 下标字符映射
const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '₊': '+', '₋': '-', 'ₐ': 'a', 'ₑ': 'e', 'ₓ': 'x', 'ₙ': 'n',
}

// 常用分数（Unicode vulgar fractions）
const FRACTION_MAP: Record<string, string> = {
  '½': '\\frac{1}{2}', '⅓': '\\frac{1}{3}', '⅔': '\\frac{2}{3}',
  '¼': '\\frac{1}{4}', '¾': '\\frac{3}{4}', '⅕': '\\frac{1}{5}',
  '⅖': '\\frac{2}{5}', '⅗': '\\frac{3}{5}', '⅘': '\\frac{4}{5}',
  '⅙': '\\frac{1}{6}', '⅚': '\\frac{5}{6}', '⅐': '\\frac{1}{7}',
  '⅛': '\\frac{1}{8}', '⅜': '\\frac{3}{8}', '⅝': '\\frac{5}{8}',
  '⅞': '\\frac{7}{8}', '⅑': '\\frac{1}{9}', '⅒': '\\frac{1}{10}',
}

// 数学符号 → LaTeX 命令
const SYMBOL_MAP: Record<string, string> = {
  // 关系符号
  '≤': '\\leq', '≥': '\\geq', '≠': '\\neq', '≈': '\\approx',
  '≡': '\\equiv', '≅': '\\cong', '≌': '\\cong', '∼': '\\sim',
  '∽': '\\sim', '≃': '\\simeq', '∝': '\\propto',
  '＜': '<', '＞': '>', '＝': '=', '＋': '+', '－': '-',
  '±': '\\pm', '∓': '\\mp',
  // 运算符号
  '×': '\\times', '÷': '\\div', '·': '\\cdot', '⋅': '\\cdot',
  '∗': '\\ast', '∘': '\\circ', '∙': '\\bullet',
  '⋆': '\\star', '％': '\\%', '‰': '\\%',
  // 集合
  '∈': '\\in', '∉': '\\notin', '∋': '\\ni', '∌': '\\notni',
  '∩': '\\cap', '∪': '\\cup', '⊂': '\\subset', '⊃': '\\supset',
  '⊆': '\\subseteq', '⊇': '\\supseteq', '⊄': '\\not\\subset',
  '∅': '\\varnothing',
  'ℕ': '\\mathbb{N}', 'ℤ': '\\mathbb{Z}', 'ℚ': '\\mathbb{Q}',
  'ℝ': '\\mathbb{R}', 'ℂ': '\\mathbb{C}',
  // 逻辑量词
  '∀': '\\forall', '∃': '\\exists', '∄': '\\nexists',
  '∧': '\\land', '∨': '\\lor', '¬': '\\neg',
  '∴': '\\therefore', '∵': '\\because',
  // 极限/积分/求和
  '∑': '\\sum', '∏': '\\prod', '∫': '\\int', '∮': '\\oint',
  '∂': '\\partial', '∇': '\\nabla',
  // 几何
  '∠': '\\angle', '⊥': '\\perp', '∥': '\\parallel',
  '△': '\\triangle', '∆': '\\triangle', '□': '\\square',
  // 箭头
  '→': '\\to', '←': '\\leftarrow', '↔': '\\leftrightarrow',
  '⇒': '\\Rightarrow', '⇐': '\\Leftarrow', '⇔': '\\Leftrightarrow',
  '⟶': '\\to', '⟹': '\\Rightarrow', '⟺': '\\Leftrightarrow',
  '↑': '\\uparrow', '↓': '\\downarrow',
  // 其他
  '∞': '\\infty', '′': "'", '″': "''",
  '°': '^{\\circ}', '℃': '^{\\circ}\\mathrm{C}',
  '…': '\\dots', '⋯': '\\cdots',
  // 希腊字母（小写）
  'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta',
  'ε': '\\varepsilon', 'ζ': '\\zeta', 'η': '\\eta', 'θ': '\\theta',
  'ι': '\\iota', 'κ': '\\kappa', 'λ': '\\lambda', 'μ': '\\mu',
  'ν': '\\nu', 'ξ': '\\xi', 'π': '\\pi', 'ρ': '\\rho',
  'σ': '\\sigma', 'τ': '\\tau', 'υ': '\\upsilon', 'φ': '\\varphi',
  'χ': '\\chi', 'ψ': '\\psi', 'ω': '\\omega',
  // 希腊字母（大写）
  'Γ': '\\Gamma', 'Δ': '\\Delta', 'Θ': '\\Theta', 'Λ': '\\Lambda',
  'Ξ': '\\Xi', 'Π': '\\Pi', 'Σ': '\\Sigma', 'Υ': '\\Upsilon',
  'Φ': '\\Phi', 'Ψ': '\\Psi', 'Ω': '\\Omega',
}

// 全角 → 半角（仅限数字/字母，避免破坏中文标点）
function fullWidthToHalf(text: string): string {
  return text.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[Ａ-Ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[ａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
}

// √2 → \sqrt{2}；√(x+1) → \sqrt{x+1}；√x → \sqrt{x}
function convertSqrt(text: string): string {
  return text.replace(/√(?:\(([^()]*)\)|([A-Za-z0-9]+))/g, (_m, a: string, b: string) => {
    const inner = (a ?? b ?? '').trim()
    return inner ? `\\sqrt{${inner}}` : '\\sqrt{}'
  })
}

// x² → x^{2}；a²ⁿ → a^{2n}
function convertSuperscripts(text: string): string {
  return text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ]+/g, (run) => {
    const inner = run.split('').map((c) => SUPERSCRIPT_MAP[c] ?? c).join('')
    return `^{${inner}}`
  })
}

// x₁ → x_{1}
function convertSubscripts(text: string): string {
  return text.replace(/[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₓₙ]+/g, (run) => {
    const inner = run.split('').map((c) => SUBSCRIPT_MAP[c] ?? c).join('')
    return `_{${inner}}`
  })
}

// 常见分数
function convertFractions(text: string): string {
  return text.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/g, (c) => FRACTION_MAP[c] ?? c)
}

// 逐个替换符号映射表
function convertSymbols(text: string): string {
  let s = text
  for (const [key, value] of Object.entries(SYMBOL_MAP)) {
    s = s.split(key).join(value)
  }
  return s
}

/** 判断一个字符是否是"数学信号"——出现即认为该段是公式 */
const MATH_SIGNAL = /[\\=+<>≤≥≠≈≡∈∩∪⊆⊂∅×÷±·∗∘∙^_{}|()\[\],−\-]/

/**
 * 将包含 LaTeX 命令或数学符号的连续片段包裹为行内公式 $...$。
 * 规则：非中文连续片段中若出现反斜杠命令或数学信号字符，则整体包成 $...$；
 * 纯文字（如年份、英文单词）不包裹。
 */
export function wrapMathInDollars(text: string): string {
  // 按中文/空白/中文标点切分，保留分隔符
  const parts = text.split(/([\u4e00-\u9fff\u3000-\u303f\uff01-\uff5e，。；：、！？（）【】""''《》、\s]+)/g)
  return parts
    .map((part) => {
      if (!part) return part
      // 分隔符（中文/标点/空白）原样保留
      if (/[\u4e00-\u9fff\u3000-\u303f\uff01-\uff5e，。；：、！？（）【】""''《》、\s]/.test(part)) {
        return part
      }
      // 已经是 $...$ 包裹的跳过
      if (part.startsWith('$') && part.endsWith('$')) return part
      // 含数学信号的片段包裹
      if (MATH_SIGNAL.test(part)) {
        return `$${part}$`
      }
      return part
    })
    .join('')
}

/**
 * 整体转换入口：OCR 文本 → 含 LaTeX 命令的文本。
 * 注意：不负责 $...$ 包裹（由 wrapMathInDollars 处理）。
 */
export function unicodeToLatex(text: string): string {
  let s = text
  s = fullWidthToHalf(s)
  s = convertSqrt(s)
  s = convertSuperscripts(s)
  s = convertSubscripts(s)
  s = convertFractions(s)
  s = convertSymbols(s)
  // 清理残留：连续空格合并（保留换行）
  s = s.replace(/[ \t]{2,}/g, ' ')
  return s
}

/** 一站式：转换 + 包裹，供解析器调用 */
export function toLatex(text: string): string {
  if (!text) return ''
  return wrapMathInDollars(unicodeToLatex(text))
}

import katex from 'katex'

// 将含有 LaTeX 的文本渲染为 HTML
// 支持 $...$ 行内公式和 $$...$$ 独立公式
export function renderLatex(text: string): string {
  if (!text) return ''

  // 分段处理：先分离独立公式，再处理行内公式和普通文本
  // 这样可以避免把 KaTeX 生成的 HTML（尤其是 SVG path 中的换行）再次替换成 <br>
  const segments = splitIntoSegments(text)
  return segments
    .map((seg) => {
      if (seg.type === 'display') {
        return renderDisplayMath(seg.content)
      }
      if (seg.type === 'inline') {
        return renderInlineMath(seg.content)
      }
      // 普通文本：转义 HTML，换行转成 <br>
      return escapeHtml(seg.content).replace(/\n/g, '<br>')
    })
    .join('')
}

// 文本段类型
type Segment =
  | { type: 'text'; content: string }
  | { type: 'inline'; content: string }
  | { type: 'display'; content: string }

function splitIntoSegments(text: string): Segment[] {
  const result: Segment[] = []
  // 按 $$...$$ 拆分，保留分隔符
  const displayParts = text.split(/(\$\$[\s\S]+?\$\$)/g)

  displayParts.forEach((part) => {
    if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
      result.push({ type: 'display', content: part.slice(2, -2) })
      return
    }

    // 再按 $...$ 拆分
    const inlineParts = part.split(/(\$[^\n$]+?\$)/g)
    inlineParts.forEach((inline) => {
      if (inline.startsWith('$') && inline.endsWith('$') && inline.length >= 2) {
        result.push({ type: 'inline', content: inline.slice(1, -1) })
      } else if (inline) {
        result.push({ type: 'text', content: inline })
      }
    })
  })

  return result
}

function renderDisplayMath(math: string): string {
  try {
    const rendered = katex.renderToString(normalizeLatex(math.trim(), false), {
      displayMode: true,
      throwOnError: false,
    })
    return `<div class="katex-display-block">${rendered}</div>`
  } catch {
    return `<div class="katex-error">${escapeHtml(math)}</div>`
  }
}

function renderInlineMath(math: string): string {
  try {
    return katex.renderToString(normalizeLatex(math.trim(), true), {
      displayMode: false,
      throwOnError: false,
    })
  } catch {
    return `<span class="katex-error">${escapeHtml(math)}</span>`
  }
}

// 修正因复制、中文输入法或全角字符导致的常见 LaTeX 输入错误
function normalizeLatex(math: string, isInline: boolean): string {
  let s = math

  // 1. 全角反斜杠 -> 半角反斜杠
  s = s.replace(/＼/g, '\\')

  // 2. 全角美元符号 -> 半角美元符号
  s = s.replace(/＄/g, '$')

  // 3. 行内公式中，连续两个及以上反斜杠通常来自 Markdown/聊天工具的转义复制，归一化为单反斜杠。
  //    独立公式保留原样，避免破坏多行对齐环境（如矩阵、 cases）。
  if (isInline) {
    s = s.replace(/\\{2,}/g, '\\')
  }

  // 4. 顿号误输入：中文输入法按 \ 键有时会输出顿号 "。"
  //    在公式内部，把 "、字母" 修复为 "\字母"。
  s = s.replace(/、([a-zA-Z])/g, '\\$1')

  return s
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// 题型中文名称
export const typeNameMap: Record<string, string> = {
  single_choice: '单选题',
  multiple_choice: '多选题',
  fill: '填空题',
  solution: '解答题',
  // 兼容旧数据
  choice: '选择题',
}

// 错题类型中文名称
export const errorTypeNameMap: Record<string, string> = {
  none: '普通',
  student: '学生错题',
  teacher: '教师错题',
}

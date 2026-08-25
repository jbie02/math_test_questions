/**
 * 将 OCR 原始文本解析为结构化题目数据：
 * 题干（stem）、选项（options A-D）、答案（answer）、解析（analysis）。
 * 所有文本均经过 LaTeX 转换（unicodeToLatex + wrapMathInDollars）。
 */
import { toLatex } from './mathToLatex'

export interface OcrParseResult {
  stem: string        // 题干（已转 LaTeX）
  options: string[]   // 选项内容（已转 LaTeX），无选项则为空数组
  answer: string      // 答案：选择题为字母串（如 "AC"），否则为 LaTeX 文本
  analysis: string    // 解析（已转 LaTeX）
}

// 噪声行：页码、装饰线、纯数字
function isNoiseLine(line: string): boolean {
  return (
    /^\s*第?\s*\d+\s*[页版]\s*$/.test(line) ||
    /^[—\-=_~*·•。.\s]+$/.test(line) ||
    /^\s*\d+\s*$/.test(line)
  )
}

// 去除题干前的题号，如 "1."、"1、"、"1．"、"（1）"、"题目："、"试题："
function stripQuestionNumber(line: string): string {
  return line
    .replace(/^\s*[第]?\s*\d+\s*[\.、．)）:：]\s*/, '')
    .replace(/^\s*[（(]\s*\d+\s*[)）]\s*/, '')
    .replace(/^(?:题目|试题|例题)\s*[:：]?\s*/, '')
    .trim()
}

// 答案行：答案/参考答案/正确答案/标准答案，支持 【答案】A 形式（锚定行首，避免行中误判）
const ANSWER_RE = /^\s*(?:【\s*)?(?:参考答案|正确答案|标准答案|答案)(?:\s*】)?\s*[:：]?\s*(.+)/
// 解析行（锚定行首；"解"必须跟冒号/空格，避免误匹配"解方程"）
const ANALYSIS_RE = /^\s*(?:【\s*)?(?:解题过程|解题思路|解析|解答|详解|解法|解)(?:\s*】)?\s*(?:[:：]\s*|\s+)(.*)/

interface OptionMarker {
  letter: string
  index: number
  end: number
}

// 查找一行中的选项标记，如 "A." "B、" "C)" "D：" "A．"
function findOptionMarkers(line: string): OptionMarker[] {
  const markers: OptionMarker[] = []
  const re = /([A-Da-d])\s*[\.、．)）:：]/g
  let m: RegExpExecArray | null
  while ((m = re.exec(line)) !== null) {
    markers.push({ letter: m[1].toUpperCase(), index: m.index, end: m.index + m[0].length })
  }
  return markers
}

export function parseOcrText(raw: string): OcrParseResult {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  let answerText = ''
  const analysisParts: string[] = []
  const kept: string[] = []
  let inAnalysis = false

  for (const line of lines) {
    if (isNoiseLine(line)) continue

    const ansMatch = line.match(ANSWER_RE)
    if (ansMatch) {
      answerText = ansMatch[1].trim()
      continue
    }

    const anaMatch = line.match(ANALYSIS_RE)
    if (anaMatch) {
      inAnalysis = true
      if (anaMatch[1].trim()) analysisParts.push(anaMatch[1].trim())
      continue
    }

    if (inAnalysis) {
      analysisParts.push(line)
      continue
    }

    kept.push(line)
  }

  // ---- 选项解析 ----
  const options: string[] = []
  const stemLines: string[] = []
  let inOptions = false

  for (const line of kept) {
    const markers = findOptionMarkers(line)
    if (markers.length >= 1 && markers[0].index === 0) {
      inOptions = true
      if (markers.length === 1) {
        options.push(line.slice(markers[0].end).trim())
      } else {
        // 同一行多个选项："A. xx B. yy C. zz D. ww"
        let pos = 0
        for (let i = 0; i < markers.length; i++) {
          const segStart = markers[i].end
          const segEnd = i + 1 < markers.length ? markers[i + 1].index : line.length
          const seg = line.slice(segStart, segEnd).trim()
          if (seg) {
            options.push(seg)
          } else {
            options.push('')
          }
          pos = segEnd
        }
        void pos
      }
    } else if (inOptions && markers.length === 0) {
      // 选项续行
      const last = options.length - 1
      if (last >= 0) options[last] = (options[last] + ' ' + line).trim()
    } else {
      stemLines.push(line)
    }
  }

  // ---- 题干 ----
  let stem = stemLines.map((l, i) => (i === 0 ? stripQuestionNumber(l) : l)).join('\n').trim()

  // ---- 答案 ----
  let answer = ''
  const letters = (answerText.match(/[A-D]/gi) ?? []).map((c) => c.toUpperCase())
  if (options.length > 0 && letters.length > 0) {
    // 选择题：答案为字母串（去重、排序）
    answer = [...new Set(letters)].sort().join('')
  } else if (answerText) {
    // 填空/解答：答案为文本（转 LaTeX）
    answer = toLatex(answerText)
  }

  // ---- 解析 ----
  const analysis = toLatex(analysisParts.join('\n'))

  // ---- LaTeX 转换 ----
  if (stem) stem = toLatex(stem)
  const latexOptions = options.filter((o) => o.trim()).map((o) => toLatex(o))

  return { stem, options: latexOptions, answer, analysis }
}

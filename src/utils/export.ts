import type { Question, Exam, ExamTemplate, TableData } from '../types'
import { isChoiceType } from '../types'
import { renderLatex } from './latex'
import { typeNameMap } from './latex'
import { normalizeOptions, normalizeQuestion } from './normalize'

// 试卷模板配置
export const templateConfigs: Record<ExamTemplate, { name: string; description: string }> = {
  standard: { name: '标准卷', description: '适合期中期末考试，含大题号和小题号' },
  quiz: { name: '小测验', description: '适合课堂小测，简洁排版' },
  topic: { name: '专题练习', description: '适合专题训练，按知识点分组' },
}

// 渲染表格为 HTML
function renderTableHTML(table: TableData): string {
  if (!table || table.length === 0) return ''
  let html = '<table class="q-table">'
  table.forEach((row) => {
    html += '<tr>'
    row.forEach((cell) => {
      html += `<td>${renderLatex(cell || '')}</td>`
    })
    html += '</tr>'
  })
  html += '</table>'
  return html
}

// 生成试卷 HTML
export function generateExamHTML(
  exam: Exam,
  questions: Question[],
  showAnalysis: boolean,
): string {
  const config = exam.config
  const sortedQuestions = [...questions].sort((a, b) => {
    const aItem = exam.questions.find((q) => q.questionId === a.id)
    const bItem = exam.questions.find((q) => q.questionId === b.id)
    return (aItem?.order || 0) - (bItem?.order || 0)
  })

  // 按题型分组
  const grouped: Record<string, Question[]> = { single_choice: [], multiple_choice: [], fill: [], solution: [] }
  sortedQuestions.forEach((q) => {
    const nq = normalizeQuestion(q)
    if (grouped[nq.type]) grouped[nq.type].push(nq)
    else {
      // 兼容旧数据：choice 类型归入 single_choice
      grouped.single_choice.push(nq)
    }
  })

  const typeLabels: Record<string, string> = {
    single_choice: '一、单选题',
    multiple_choice: '二、多选题',
    fill: '三、填空题',
    solution: '四、解答题',
  }

  let questionNumber = 0
  const renderQuestion = (q: Question, isLast: boolean): string => {
    const nq = normalizeQuestion(q)
    questionNumber++
    const examItem = exam.questions.find((item) => item.questionId === nq.id)
    const score = examItem?.score || 0

    let html = `<div class="question">`
    html += `<div class="question-header"><span class="q-num">${questionNumber}.</span>`
    if (config.showScore) {
      html += `<span class="q-score">（${score}分）</span>`
    }
    html += `</div>`
    html += `<div class="q-content">${renderLatex(nq.content)}${nq.type === 'multiple_choice' ? '<span class="q-multi">（多选）</span>' : ''}</div>`

    // 题干图片
    if (nq.images && nq.images.length > 0) {
      nq.images.forEach((img) => {
        html += `<div class="q-image"><img src="${img}" alt="" /></div>`
      })
    }

    // 题干表格
    if (nq.tables && nq.tables.length > 0) {
      nq.tables.forEach((t) => {
        html += renderTableHTML(t)
      })
    }

    // 选择题选项（含选项图片/表格）
    if (isChoiceType(nq.type) && nq.options) {
      html += `<div class="q-options">`
      normalizeOptions(nq.options).forEach((opt, i) => {
        html += `<div class="q-option"><span class="opt-letter">${String.fromCharCode(65 + i)}.</span> ${renderLatex(opt.content)}`
        if (opt.images && opt.images.length > 0) {
          opt.images.forEach((img) => {
            html += `<div class="q-image"><img src="${img}" alt="" /></div>`
          })
        }
        if (opt.tables && opt.tables.length > 0) {
          opt.tables.forEach((t) => {
            html += renderTableHTML(t)
          })
        }
        html += `</div>`
      })
      html += `</div>`
    }

    if (showAnalysis) {
      // 选择题答案：圆角矩形框（取第一解法答案）
      if (isChoiceType(nq.type)) {
        const answer = nq.solutions[0]?.answer
        if (answer) {
          html += `<div class="q-solution"><span class="sol-tag">答案</span> <span class="answer-box">${answer}</span></div>`
        }
      }
      nq.solutions.forEach((sol, i) => {
        html += `<div class="q-solution">`
        html += `<div class="sol-label">${sol.label || `解法${i + 1}`}：</div>`
        if (sol.answer && !isChoiceType(nq.type)) {
          html += `<div class="sol-answer"><span class="sol-tag">答案</span> <span class="answer-box">${renderLatex(sol.answer)}</span></div>`
        }
        if (sol.analysis) {
          html += `<div class="sol-analysis"><span class="sol-tag">解析</span> ${renderLatex(sol.analysis)}</div>`
        }
        if (sol.images && sol.images.length > 0) {
          sol.images.forEach((img) => {
            html += `<div class="q-image"><img src="${img}" alt="" /></div>`
          })
        }
        if (sol.tables && sol.tables.length > 0) {
          sol.tables.forEach((t) => {
            html += renderTableHTML(t)
          })
        }
        html += `</div>`
      })
    } else if (config.showAnswerSpace && nq.type === 'solution') {
      html += `<div class="answer-space"></div>`
      html += `<div class="answer-space"></div>`
      html += `<div class="answer-space"></div>`
    } else if (config.showAnswerSpace && nq.type === 'fill') {
      html += `<div class="answer-space-short"></div>`
    }

    html += `</div>`
    return html
  }

  let body = ''
  ;(Object.keys(grouped) as string[]).forEach((type) => {
    if (grouped[type].length === 0) return
    body += `<div class="section"><h3>${typeLabels[type]}</h3>`
    grouped[type].forEach((q, i, arr) => {
      body += renderQuestion(q, i === arr.length - 1)
    })
    body += `</div>`
  })

  const totalScore = exam.questions.reduce((sum, q) => sum + q.score, 0)

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>${exam.title}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]});"></script>
<style>
  @page { margin: 2cm; }
  body { font-family: 'Times New Roman', '宋体', serif; font-size: 12pt; line-height: 1.8; color: #000; max-width: 800px; margin: 0 auto; padding: 20px; }
  .exam-header { text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #000; }
  .exam-header h1 { font-size: 18pt; margin: 0 0 8px; }
  .exam-header .info { font-size: 10pt; color: #444; }
  .exam-header .info span { margin: 0 10px; }
  .total-score { text-align: right; font-size: 11pt; margin-bottom: 15px; }
  .section { margin-bottom: 20px; }
  .section h3 { font-size: 13pt; margin: 15px 0 10px; font-weight: bold; }
  .question { margin-bottom: 15px; page-break-inside: avoid; }
  .question-header { display: inline; }
  .q-num { font-weight: bold; }
  .q-score { font-size: 10pt; color: #666; }
  .q-content { display: inline; }
  .q-multi { color: #666; font-size: 10pt; }
  .q-options { margin: 8px 0 8px 20px; }
  .q-option { margin: 4px 0; }
  .opt-letter { font-weight: bold; margin-right: 2px; }
  .q-image img { max-width: 100%; max-height: 200px; margin: 5px 0; }
  .q-table { border-collapse: collapse; margin: 6px 0; max-width: 100%; }
  .q-table td { border: 1px solid #333; padding: 4px 12px; text-align: center; }
  .q-solution { margin-top: 8px; padding: 8px; background: #f8f8f8; border-left: 3px solid #3b82f6; }
  .sol-label { font-weight: bold; font-size: 10pt; margin-bottom: 4px; }
  .sol-answer { margin: 4px 0; }
  .sol-analysis { margin: 4px 0; }
  .sol-tag { font-size: 9pt; color: #666; background: #e0e0e0; padding: 1px 6px; border-radius: 3px; margin-right: 4px; }
  .answer-box { display: inline-block; border: 1px solid #22c55e; background: #f0fdf4; color: #15803d; border-radius: 8px; padding: 1px 12px; font-weight: bold; }
  .answer-space { border-bottom: 1px dashed #999; min-height: 60px; margin: 10px 0; }
  .answer-space-short { border-bottom: 1px dashed #999; min-height: 24px; margin: 5px 0; width: 200px; display: inline-block; }
  .katex-display { margin: 0.5em 0; }
  @media print { body { max-width: none; padding: 0; } .no-print { display: none; } }
</style>
</head>
<body>
  <div class="exam-header">
    <h1>${exam.title}</h1>
    <div class="info">
      ${config.schoolName ? `<span>${config.schoolName}</span>` : ''}
      ${config.subjectName ? `<span>${config.subjectName}</span>` : ''}
      ${config.examDuration ? `<span>考试时间：${config.examDuration}</span>` : ''}
    </div>
  </div>
  <div class="total-score">总分：${totalScore} 分</div>
  ${config.notes ? `<div style="font-size:10pt;color:#555;margin-bottom:15px;">${config.notes}</div>` : ''}
  ${body}
  ${showAnalysis ? '' : '<div class="no-print" style="margin-top:30px;text-align:center;"><button onclick="window.print()" style="padding:8px 24px;font-size:12pt;cursor:pointer;">打印 / 导出PDF</button></div>'}
</body>
</html>`
}

// 导出 Word 文档（通过 HTML 转 docx）
export async function exportToWord(
  exam: Exam,
  questions: Question[],
  showAnalysis: boolean,
): Promise<void> {
  const html = generateExamHTML(exam, questions, showAnalysis)
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${exam.title}_${showAnalysis ? '解析版' : '试题版'}.doc`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 导出 HTML 文件
export async function exportToHTML(
  exam: Exam,
  questions: Question[],
  showAnalysis: boolean,
): Promise<void> {
  const html = generateExamHTML(exam, questions, showAnalysis)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${exam.title}_${showAnalysis ? '解析版' : '试题版'}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 预览试卷（在新窗口打开）
export function previewExam(
  exam: Exam,
  questions: Question[],
  showAnalysis: boolean,
): void {
  const html = generateExamHTML(exam, questions, showAnalysis)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

import type { ChoiceOption, Question, Solution, TableData } from '../types'
import { normalizeQuestionType } from '../types'

// 兼容旧数据：options 可能是 string[]（旧格式），统一转为 ChoiceOption[]
export function normalizeOptions(options?: (string | ChoiceOption)[] | null): ChoiceOption[] {
  if (!options) return []
  return options.map((o) => {
    if (typeof o === 'string') return { content: o }
    return {
      content: o.content ?? '',
      images: o.images ?? [],
      tables: o.tables ?? [],
    }
  })
}

// 兼容旧数据：solutions 可能没有 images/tables 字段
export function normalizeSolution(sol: Solution): Solution {
  return { ...sol, images: sol.images ?? [], tables: sol.tables ?? [] }
}

// 兼容旧数据：Question 整体归一化（读取时使用）
export function normalizeQuestion(q: Question): Question {
  const { choiceMode, ...rest } = q as any
  return {
    ...rest,
    type: normalizeQuestionType(q.type, choiceMode),
    options: normalizeOptions(q.options),
    tables: q.tables ?? [],
    images: q.images ?? [],
    solutions: q.solutions.map(normalizeSolution),
  }
}

// 默认 4 个空选项
export function defaultOptions(count = 4): ChoiceOption[] {
  return Array.from({ length: count }, () => ({ content: '', images: [], tables: [] }))
}

// 判断选项是否有实际内容（文本或附件）
export function optionHasContent(opt: ChoiceOption): boolean {
  return (
    (opt.content ?? '').trim() !== '' ||
    !!(opt.images && opt.images.length > 0) ||
    !!(opt.tables && opt.tables.length > 0)
  )
}

// 创建默认表格（rows x cols）
export function createEmptyTable(rows = 3, cols = 3): TableData {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''))
}

// 创建默认 3x3 带表头示例表格
export function createSampleTable(): TableData {
  return [
    ['表头1', '表头2', '表头3'],
    ['', '', ''],
    ['', '', ''],
  ]
}

// 获取表格行列数（兼容空表格）
export function tableSize(table: TableData): { rows: number; cols: number } {
  const rows = table.length || 1
  const cols = table.length > 0 ? table[0].length : 1
  return { rows, cols }
}

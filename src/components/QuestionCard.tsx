import { useState } from 'react'
import { Edit2, Trash2, Eye, FileText, CheckCircle2, Circle } from 'lucide-react'
import type { Question } from '../types'
import { isChoiceType } from '../types'
import { LatexRenderer } from './LatexRenderer'
import { TableRenderer } from './TableRenderer'
import { StarRating } from './StarRating'
import { typeNameMap, errorTypeNameMap } from '../utils/latex'
import { normalizeOptions } from '../utils/normalize'
import { cn } from '../utils/cn'
import { useStore } from '../store/useStore'

interface QuestionCardProps {
  question: Question
  onDelete: (id: string) => void
  showExamCheckbox?: boolean
}

export function QuestionCard({ question, onDelete, showExamCheckbox = true }: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { startEdit, examQuestionIds, toggleExamQuestion } = useStore()
  const isSelected = examQuestionIds.has(question.id)
  const options = normalizeOptions(question.options)
  const isChoice = isChoiceType(question.type)
  const isMultiple = question.type === 'multiple_choice'

  const typeColors: Record<string, string> = {
    single_choice: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
    multiple_choice: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
    fill: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    solution: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  }

  const errorColors: Record<string, string> = {
    none: '',
    student: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    teacher: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  }

  return (
    <div
      className={cn(
        'border rounded-lg p-4 transition-all',
        isSelected
          ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/20'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600',
      )}
    >
      <div className="flex items-start gap-3">
        {showExamCheckbox && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleExamQuestion(question.id)}
            className="mt-1.5 w-4 h-4 accent-brand-600 cursor-pointer"
          />
        )}

        <div className="flex-1 min-w-0">
          {/* 头部信息 */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs font-mono text-slate-400">{question.number}</span>
            <span className={cn('text-xs px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5', typeColors[question.type])}>
              {typeNameMap[question.type]}
              {isChoice && (
                isMultiple ? (
                  <span className="flex items-center gap-0.5"><CheckCircle2 size={10} />多选</span>
                ) : (
                  <span className="flex items-center gap-0.5"><Circle size={10} />单选</span>
                )
              )}
            </span>
            {question.errorType !== 'none' && (
              <span className={cn('text-xs px-1.5 py-0.5 rounded font-medium', errorColors[question.errorType])}>
                {errorTypeNameMap[question.errorType]}
              </span>
            )}
            <StarRating value={question.difficulty} readOnly size={13} />
            {question.grade && (
              <span className="text-xs text-slate-400">{question.grade}</span>
            )}
          </div>

          {/* 题干内容 */}
          <div
            className="text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
            onClick={() => setExpanded(!expanded)}
          >
            <LatexRenderer content={question.content} />
          </div>

          {/* 题干图片 */}
          {question.images && question.images.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {question.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt=""
                  className="max-w-full max-h-40 rounded-lg border border-slate-200 dark:border-slate-600 cursor-zoom-in"
                  onClick={() => window.open(img, '_blank')}
                />
              ))}
            </div>
          )}

          {/* 题干表格 */}
          {question.tables && question.tables.length > 0 && (
            <div className="mt-2">
              {question.tables.map((t, i) => (
                <TableRenderer key={i} data={t} />
              ))}
            </div>
          )}

          {/* 选择题选项：始终跟随题干显示 */}
          {isChoice && options.length > 0 && (
            <div className="mt-2 space-y-1.5 pl-4">
              {options.map((opt, i) => (
                <div key={i} className="text-sm text-slate-600 dark:text-slate-300">
                  <div className="flex items-start gap-1">
                    <span className="font-medium shrink-0">{String.fromCharCode(65 + i)}.</span>
                    <div className="min-w-0">
                      <LatexRenderer content={opt.content} />
                      {opt.images && opt.images.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {opt.images.map((img, j) => (
                            <img
                              key={j}
                              src={img}
                              alt=""
                              className="max-h-24 rounded border border-slate-200 dark:border-slate-600 cursor-zoom-in"
                              onClick={() => window.open(img, '_blank')}
                            />
                          ))}
                        </div>
                      )}
                      {opt.tables && opt.tables.map((t, j) => (
                        <TableRenderer key={j} data={t} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 展开后显示答案和解析 */}
          {expanded && question.solutions.length > 0 && (
            <div className="mt-3 space-y-3 border-t border-slate-100 dark:border-slate-700 pt-3">
              {/* 选择题答案：圆角矩形框 */}
              {isChoice && (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400">答案：</span>
                  <span className="inline-block rounded-lg border border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    {question.solutions[0]?.answer || '—'}
                  </span>
                </div>
              )}
              {question.solutions.map((sol, i) => (
                <div key={sol.id} className="space-y-1">
                  <div className="text-xs font-medium text-slate-400">
                    {sol.label || `解法${i + 1}`}
                  </div>
                  {!isChoice && sol.answer && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 text-xs mr-1">答案：</span>
                      <span className="inline-block rounded-lg border border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                        <LatexRenderer content={sol.answer} />
                      </span>
                    </div>
                  )}
                  {sol.analysis && (
                    <div className="text-sm">
                      <span className="text-slate-400 text-xs mr-1">解析：</span>
                      <LatexRenderer content={sol.analysis} className="text-slate-600 dark:text-slate-300" />
                    </div>
                  )}
                  {sol.images && sol.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {sol.images.map((img, j) => (
                        <img
                          key={j}
                          src={img}
                          alt=""
                          className="max-h-32 rounded border border-slate-200 dark:border-slate-600 cursor-zoom-in"
                          onClick={() => window.open(img, '_blank')}
                        />
                      ))}
                    </div>
                  )}
                  {sol.tables && sol.tables.map((t, j) => (
                    <TableRenderer key={j} data={t} />
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* 底部信息 */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2 flex-wrap">
              {question.source && (
                <span className="text-xs text-slate-400 flex items-center gap-0.5">
                  <FileText size={11} />
                  {question.source}
                </span>
              )}
              {question.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded transition-colors"
                title={expanded ? '收起' : '展开'}
              >
                <Eye size={16} />
              </button>
              <button
                onClick={() => startEdit(question.id)}
                className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded transition-colors"
                title="编辑"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => {
                  if (confirm(`确认删除题目 ${question.number}？`)) {
                    onDelete(question.id)
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                title="删除"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

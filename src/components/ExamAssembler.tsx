import { useState, useEffect, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  FileText, Download, Eye, Trash2, ArrowUp, ArrowDown,
  FileDown, FileCode, Save, Plus, Settings2, Printer,
} from 'lucide-react'
import { db, generateId } from '../db/database'
import type { Question, Exam, ExamTemplate } from '../types'
import { LatexRenderer } from './LatexRenderer'
import { useStore } from '../store/useStore'
import { typeNameMap } from '../utils/latex'
import { exportToWord, exportToHTML, previewExam, templateConfigs } from '../utils/export'
import { normalizeQuestion } from '../utils/normalize'
import { cn } from '../utils/cn'

export function ExamAssembler() {
  const { examQuestionIds, clearExamSelection, setExamQuestions, setView } = useStore()

  // 加载选中的题目
  const selectedQuestions = useLiveQuery(
    () => db.questions.bulkGet(Array.from(examQuestionIds)),
    [examQuestionIds],
  )

  // 加载历史试卷
  const savedExams = useLiveQuery(() => db.exams.orderBy('updatedAt').reverse().toArray(), [], [])

  // 试卷配置
  const [title, setTitle] = useState('数学测试卷')
  const [template, setTemplate] = useState<ExamTemplate>('standard')
  const [scores, setScores] = useState<Record<string, number>>({})
  const [order, setOrder] = useState<string[]>([])
  const [showAnswerSpace, setShowAnswerSpace] = useState(true)
  const [showScore, setShowScore] = useState(true)
  const [schoolName, setSchoolName] = useState('')
  const [subjectName, setSubjectName] = useState('数学')
  const [examDuration, setExamDuration] = useState('120分钟')
  const [notes, setNotes] = useState('注意事项：请将答案写在答题卡上。')
  const [showSettings, setShowSettings] = useState(false)

  // 初始化排序
  useEffect(() => {
    if (selectedQuestions && selectedQuestions.length > 0 && order.length === 0) {
      setOrder(selectedQuestions.map((q) => q!.id))
    }
  }, [selectedQuestions])

  // 同步选中题目到排序
  useEffect(() => {
    if (selectedQuestions) {
      const ids = selectedQuestions.map((q) => q!.id)
      // 添加新选中的
      const newIds = ids.filter((id) => !order.includes(id))
      if (newIds.length > 0) {
        setOrder([...order, ...newIds])
      }
      // 移除取消选中的
      const filtered = order.filter((id) => ids.includes(id))
      if (filtered.length !== order.length) {
        setOrder(filtered)
      }
    }
  }, [selectedQuestions])

  // 排序后的题目
  const orderedQuestions = useMemo(() => {
    if (!selectedQuestions) return []
    return order
      .map((id) => selectedQuestions.find((q) => q?.id === id))
      .filter(Boolean)
      .map((q) => normalizeQuestion(q as Question)) as Question[]
  }, [order, selectedQuestions])

  // 总分
  const totalScore = useMemo(() => {
    return Object.values(scores).reduce((sum, s) => sum + (s || 0), 0)
  }, [scores])

  // 按题型分组统计
  const typeStats = useMemo(() => {
    const stats: Record<string, number> = { single_choice: 0, multiple_choice: 0, fill: 0, solution: 0 }
    orderedQuestions.forEach((q) => {
      stats[q.type] = (stats[q.type] || 0) + 1
    })
    return stats
  }, [orderedQuestions])

  // 移动题目顺序
  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...order]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= newOrder.length) return
    ;[newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]]
    setOrder(newOrder)
  }

  // 移除题目
  const removeQuestion = (id: string) => {
    const newScores = { ...scores }
    delete newScores[id]
    setScores(newScores)
    setOrder(order.filter((o) => o !== id))
    setExamQuestions(order.filter((o) => o !== id))
  }

  // 构建试卷对象
  const buildExam = (): Exam => {
    return {
      id: generateId(),
      title,
      template,
      questions: order.map((id, i) => ({
        questionId: id,
        score: scores[id] || 0,
        order: i,
      })),
      totalScore,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      config: {
        showScore,
        showAnswerSpace,
        schoolName,
        subjectName,
        examDuration,
        notes,
      },
    }
  }

  // 保存试卷配置
  const handleSaveExam = async () => {
    const exam = buildExam()
    await db.exams.add(exam)
    alert(`试卷"${exam.title}"已保存`)
  }

  // 加载历史试卷
  const loadExam = async (examId: string) => {
    const exam = await db.exams.get(examId)
    if (!exam) return
    setTitle(exam.title)
    setTemplate(exam.template)
    setScores(Object.fromEntries(exam.questions.map((q) => [q.questionId, q.score])))
    setOrder(exam.questions.sort((a, b) => a.order - b.order).map((q) => q.questionId))
    setShowScore(exam.config.showScore)
    setShowAnswerSpace(exam.config.showAnswerSpace)
    setSchoolName(exam.config.schoolName || '')
    setSubjectName(exam.config.subjectName || '数学')
    setExamDuration(exam.config.examDuration || '120分钟')
    setNotes(exam.config.notes || '')
    setExamQuestions(exam.questions.map((q) => q.questionId))
  }

  // 快速设置分值
  const quickSetScores = (perChoice: number, perFill: number, perSolution: number) => {
    const newScores: Record<string, number> = {}
    orderedQuestions.forEach((q) => {
      if (q.type === 'single_choice' || q.type === 'multiple_choice') newScores[q.id] = perChoice
      else if (q.type === 'fill') newScores[q.id] = perFill
      else newScores[q.id] = perSolution
    })
    setScores(newScores)
  }

  if (orderedQuestions.length === 0) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">组卷导出</h1>
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <FileText size={48} className="mb-3 opacity-50" />
          <p className="text-sm mb-2">还没有选中任何题目</p>
          <p className="text-xs text-slate-400 mb-4">在"题库浏览"页面勾选题目，或加载历史试卷</p>
          <div className="flex gap-2">
            <button
              onClick={() => setView('browser')}
              className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white text-sm rounded-lg hover:bg-brand-700 transition-colors"
            >
              <Plus size={16} />
              去选题
            </button>
          </div>
        </div>

        {/* 历史试卷 */}
        {savedExams && savedExams.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-medium text-slate-500 mb-2">历史试卷</h2>
            <div className="space-y-2">
              {savedExams.map((exam) => (
                <div
                  key={exam.id}
                  className="flex items-center justify-between p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 hover:border-brand-300 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{exam.title}</div>
                    <div className="text-xs text-slate-400">
                      {exam.questions.length} 题 / {exam.totalScore} 分 / {new Date(exam.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    onClick={() => loadExam(exam.id)}
                    className="text-xs text-brand-600 hover:text-brand-700"
                  >
                    加载
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* 顶部 */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">组卷导出</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 text-sm border rounded-lg transition-colors',
              showSettings
                ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50',
            )}
          >
            <Settings2 size={16} />
            设置
          </button>
          <button
            onClick={handleSaveExam}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            <Save size={16} />
            保存配置
          </button>
        </div>
      </div>

      {/* 试卷信息 */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 mb-4 space-y-3">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs text-slate-400 mb-1 block">试卷标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="w-40">
            <label className="text-xs text-slate-400 mb-1 block">模板</label>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value as ExamTemplate)}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300"
            >
              {Object.entries(templateConfigs).map(([key, cfg]) => (
                <option key={key} value={key}>{cfg.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 统计信息 */}
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span>单选 {typeStats.single_choice} 题</span>
          <span>多选 {typeStats.multiple_choice} 题</span>
          <span>填空 {typeStats.fill} 题</span>
          <span>解答 {typeStats.solution} 题</span>
          <span>共 {orderedQuestions.length} 题</span>
          <span className="font-bold text-brand-600">总分 {totalScore} 分</span>
        </div>

        {/* 快速设分 */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">快速设分：</span>
          <button onClick={() => quickSetScores(5, 5, 12)} className="px-2 py-1 border border-slate-200 dark:border-slate-600 rounded hover:border-brand-400 text-slate-500 dark:text-slate-400">选择5/填空5/解答12</button>
          <button onClick={() => quickSetScores(5, 5, 10)} className="px-2 py-1 border border-slate-200 dark:border-slate-600 rounded hover:border-brand-400 text-slate-500 dark:text-slate-400">选择5/填空5/解答10</button>
          <button onClick={() => quickSetScores(4, 4, 10)} className="px-2 py-1 border border-slate-200 dark:border-slate-600 rounded hover:border-brand-400 text-slate-500 dark:text-slate-400">选择4/填空4/解答10</button>
        </div>
      </div>

      {/* 设置面板 */}
      {showSettings && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 mb-4 space-y-3 animate-fadeIn">
          <h3 className="text-sm font-medium text-slate-500">试卷设置</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">学校名称</label>
              <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="如：XX中学" className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">科目</label>
              <input type="text" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">考试时间</label>
              <input type="text" value={examDuration} onChange={(e) => setExamDuration(e.target.value)} className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300" />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">注意事项</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={showScore} onChange={(e) => setShowScore(e.target.checked)} className="accent-brand-600" />
              显示分值
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={showAnswerSpace} onChange={(e) => setShowAnswerSpace(e.target.checked)} className="accent-brand-600" />
              答题留白
            </label>
          </div>
        </div>
      )}

      {/* 导出按钮 */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs text-slate-400 mr-1">导出：</span>
        <button
          onClick={() => previewExam(buildExam(), orderedQuestions, false)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
        >
          <Eye size={15} />
          预览试题版
        </button>
        <button
          onClick={() => previewExam(buildExam(), orderedQuestions, true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Eye size={15} />
          预览解析版
        </button>
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-600 mx-1" />
        <button
          onClick={() => exportToHTML(buildExam(), orderedQuestions, false)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <FileCode size={15} />
          HTML试题版
        </button>
        <button
          onClick={() => exportToHTML(buildExam(), orderedQuestions, true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <FileCode size={15} />
          HTML解析版
        </button>
        <button
          onClick={() => exportToWord(buildExam(), orderedQuestions, false)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <FileDown size={15} />
          Word试题版
        </button>
        <button
          onClick={() => exportToWord(buildExam(), orderedQuestions, true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <FileDown size={15} />
          Word解析版
        </button>
        <div className="flex-1" />
        <button
          onClick={clearExamSelection}
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-500 hover:text-red-600 transition-colors"
        >
          <Trash2 size={15} />
          清空选择
        </button>
      </div>

      {/* 题目列表 */}
      <div className="space-y-2">
        {orderedQuestions.map((q, index) => (
          <div
            key={q.id}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-start gap-3"
          >
            <div className="flex flex-col items-center gap-0.5 pt-1">
              <button
                onClick={() => moveQuestion(index, 'up')}
                disabled={index === 0}
                className="p-0.5 text-slate-300 hover:text-brand-600 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowUp size={14} />
              </button>
              <span className="text-xs font-bold text-slate-400">{index + 1}</span>
              <button
                onClick={() => moveQuestion(index, 'down')}
                disabled={index === orderedQuestions.length - 1}
                className="p-0.5 text-slate-300 hover:text-brand-600 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowDown size={14} />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded">{typeNameMap[q.type]}</span>
                <span className="text-xs text-slate-400">{q.number}</span>
                {q.source && <span className="text-xs text-slate-400">{q.source}</span>}
              </div>
              <LatexRenderer content={q.content} className="text-sm text-slate-700 dark:text-slate-200" />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                value={scores[q.id] || ''}
                onChange={(e) => setScores({ ...scores, [q.id]: parseInt(e.target.value) || 0 })}
                className="w-14 px-2 py-1 text-sm text-center border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500"
                placeholder="分值"
              />
              <span className="text-xs text-slate-400">分</span>
              <button
                onClick={() => removeQuestion(q.id)}
                className="p-1 text-slate-300 hover:text-red-500"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 历史试卷 */}
      {savedExams && savedExams.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-medium text-slate-500 mb-2">历史试卷</h2>
          <div className="space-y-1">
            {savedExams.map((exam) => (
              <div
                key={exam.id}
                className="flex items-center justify-between p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-700 dark:text-slate-200">{exam.title}</span>
                  <span className="text-xs text-slate-400">{exam.questions.length} 题 / {exam.totalScore} 分</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => loadExam(exam.id)} className="text-xs text-brand-600 hover:text-brand-700">加载</button>
                  <button
                    onClick={async () => {
                      if (confirm('删除此试卷配置？')) await db.exams.delete(exam.id)
                    }}
                    className="text-xs text-red-400 hover:text-red-500"
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

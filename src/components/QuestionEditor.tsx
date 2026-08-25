import { useState, useEffect, useCallback } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Save, ArrowLeft, Plus, Trash2, Eye, EyeOff, FileText,
  ImagePlus, CheckCircle2, Circle, ScanText,
} from 'lucide-react'
import { db, generateQuestionNumber, generateId } from '../db/database'
import type { Question, QuestionType, Solution, ErrorType, ChoiceOption, TableData } from '../types'
import { isChoiceType, normalizeQuestionType } from '../types'
import { LatexRenderer } from './LatexRenderer'
import { StarRating } from './StarRating'
import { TagInput } from './TagInput'
import { KnowledgeTree } from './KnowledgeTree'
import { AttachmentEditor } from './AttachmentEditor'
import { TableRenderer } from './TableRenderer'
import { useStore } from '../store/useStore'
import { typeNameMap } from '../utils/latex'
import { normalizeOptions, normalizeQuestion, defaultOptions, optionHasContent } from '../utils/normalize'
import { cn } from '../utils/cn'
import { OcrDialog, type OcrConfirmResult } from './OcrDialog'

const defaultTags = ['高考真题', '易错题', '压轴题', '经典题', '模拟题', '月考题', '期中考试', '期末考试', '竞赛题']

const LETTERS = 'ABCDEFGHIJ'

export function QuestionEditor() {
  const { editingQuestionId, setView } = useStore()
  const editingQuestion = useLiveQuery(
    () => (editingQuestionId ? db.questions.get(editingQuestionId) : undefined),
    [editingQuestionId],
  )

  const [type, setType] = useState<QuestionType>('single_choice')
  const [content, setContent] = useState('')
  const [options, setOptions] = useState<ChoiceOption[]>(defaultOptions(4))
  const [choiceAnswer, setChoiceAnswer] = useState('')
  const [solutions, setSolutions] = useState<Solution[]>([
    { id: generateId(), answer: '', analysis: '', label: '解法一', images: [], tables: [], createdAt: Date.now(), updatedAt: Date.now() },
  ])
  const [tags, setTags] = useState<string[]>([])
  const [difficulty, setDifficulty] = useState(3)
  const [source, setSource] = useState('')
  const [grade, setGrade] = useState('高一')
  const [knowledgePoints, setKnowledgePoints] = useState<string[]>([])
  const [errorType, setErrorType] = useState<ErrorType>('none')
  const [images, setImages] = useState<string[]>([])
  const [tables, setTables] = useState<TableData[]>([])
  const [expandedOptionIdx, setExpandedOptionIdx] = useState<number | null>(null)
  const [showPreview, setShowPreview] = useState(true)
  const [saving, setSaving] = useState(false)
  const [ocrOpen, setOcrOpen] = useState(false)

  // 加载编辑数据
  useEffect(() => {
    if (editingQuestion) {
      const q = normalizeQuestion(editingQuestion)
      setType(q.type)
      setContent(q.content)
      setOptions(normalizeOptions(q.options))
      setChoiceAnswer(isChoiceType(q.type) ? (q.solutions[0]?.answer ?? '') : '')
      setSolutions(editingQuestion.solutions.length > 0 ? editingQuestion.solutions.map((s) => ({
        ...s,
        images: s.images ?? [],
        tables: s.tables ?? [],
      })) : [
        { id: generateId(), answer: '', analysis: '', label: '解法一', images: [], tables: [], createdAt: Date.now(), updatedAt: Date.now() },
      ])
      setTags(editingQuestion.tags)
      setDifficulty(editingQuestion.difficulty)
      setSource(editingQuestion.source)
      setGrade(editingQuestion.grade)
      setKnowledgePoints(editingQuestion.knowledgePoints)
      setErrorType(editingQuestion.errorType)
      setImages(editingQuestion.images || [])
      setTables(editingQuestion.tables || [])
    }
  }, [editingQuestion])

  // 题型模板
  const applyTemplate = (t: QuestionType) => {
    setType(t)
    if (isChoiceType(t)) {
      if (options.length < 4) {
        setOptions(defaultOptions(4))
      }
    }
  }

  // 选项操作
  const updateOption = (i: number, patch: Partial<ChoiceOption>) => {
    setOptions(options.map((o, idx) => (idx === i ? { ...o, ...patch } : o)))
  }

  const removeOption = (i: number) => {
    setOptions(options.filter((_, idx) => idx !== i))
  }

  // 切换选项答案（单选/多选）
  const toggleChoiceAnswer = (letter: string) => {
    if (type === 'single_choice') {
      setChoiceAnswer(choiceAnswer === letter ? '' : letter)
    } else {
      const chars = choiceAnswer.split('')
      if (chars.includes(letter)) {
        setChoiceAnswer(chars.filter((c) => c !== letter).join(''))
      } else {
        setChoiceAnswer([...chars, letter].sort().join(''))
      }
    }
  }

  // 添加解法
  const addSolution = () => {
    setSolutions([
      ...solutions,
      {
        id: generateId(),
        answer: '',
        analysis: '',
        label: `解法${['一', '二', '三', '四', '五', '六', '七', '八'][solutions.length] || `解法${solutions.length + 1}`}`,
        images: [],
        tables: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ])
  }

  // 更新解法（支持字符串和数组字段）
  const updateSolution = <K extends keyof Solution>(id: string, field: K, value: Solution[K]) => {
    setSolutions((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value, updatedAt: Date.now() } : s)))
  }

  // 删除解法
  const removeSolution = (id: string) => {
    if (solutions.length <= 1) return
    setSolutions(solutions.filter((s) => s.id !== id))
  }

  // 保存
  const handleSave = useCallback(async () => {
    if (!content.trim()) {
      alert('请输入题目内容')
      return
    }
    if (isChoiceType(type) && options.filter(optionHasContent).length < 2) {
      alert('选择题至少需要 2 个选项')
      return
    }
    if (isChoiceType(type) && !choiceAnswer) {
      alert('请选择正确答案')
      return
    }
    setSaving(true)
    try {
      const now = Date.now()
      // 选择题：答案点选同步到所有解法
      const finalSolutions = isChoiceType(type)
        ? solutions.map((s) => ({ ...s, answer: choiceAnswer, updatedAt: now }))
        : solutions

      if (editingQuestionId) {
        // 更新
        const updated: Question = {
          ...editingQuestion!,
          type,
          content,
          options: isChoiceType(type) ? options.filter(optionHasContent) : undefined,
          solutions: finalSolutions,
          tags,
          difficulty,
          source,
          grade,
          knowledgePoints,
          errorType,
          images,
          tables,
          updatedAt: now,
        }
        await db.questions.put(updated)

        // 记录历史
        await db.histories.add({
          id: generateId(),
          questionId: editingQuestionId,
          action: 'edit',
          snapshot: { content: editingQuestion!.content },
          timestamp: now,
        })
      } else {
        // 新建
        const number = await generateQuestionNumber()
        const newQuestion: Question = {
          id: generateId(),
          number,
          type,
          content,
          options: isChoiceType(type) ? options.filter(optionHasContent) : undefined,
          solutions: finalSolutions,
          tags,
          difficulty,
          source,
          grade,
          knowledgePoints,
          errorType,
          images,
          tables,
          createdAt: now,
          updatedAt: now,
          viewCount: 0,
        }
        await db.questions.add(newQuestion)

        await db.histories.add({
          id: generateId(),
          questionId: newQuestion.id,
          action: 'create',
          snapshot: {},
          timestamp: now,
        })
      }
      setView('browser')
    } catch (err) {
      console.error('保存失败:', err)
      alert('保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }, [editingQuestionId, editingQuestion, type, choiceAnswer, content, options, solutions, tags, difficulty, source, grade, knowledgePoints, errorType, images, tables, setView])

  // 图片识别结果 → 填入编辑器（题型由用户在上方自行指定）
  const handleOcrConfirm = useCallback((r: OcrConfirmResult) => {
    if (r.stem) setContent(r.stem)

    // 选项（至少识别出 2 个选项才填入，不足补齐 4 个空位）
    const filled = r.options.filter((o) => o.trim())
    if (filled.length >= 2) {
      const newOptions: ChoiceOption[] = filled.map((content) => ({ content, images: [], tables: [] }))
      while (newOptions.length < 4) newOptions.push({ content: '', images: [], tables: [] })
      setOptions(newOptions)
    }

    if (isChoiceType(type)) {
      // 选择题：答案取字母（去重排序），解析写入第一解法
      const letters = [...new Set((r.answer.match(/[A-D]/gi) ?? []).map((c) => c.toUpperCase()))].sort().join('')
      if (letters) {
        setChoiceAnswer(letters)
      } else if (r.answer) {
        setSolutions((prev) => prev.map((s, i) => (i === 0 ? { ...s, answer: r.answer, updatedAt: Date.now() } : s)))
      }
      if (r.analysis) {
        setSolutions((prev) => prev.map((s, i) => (i === 0 ? { ...s, analysis: r.analysis, updatedAt: Date.now() } : s)))
      }
    } else {
      // 填空/解答：答案与解析写入第一解法
      setSolutions((prev) => prev.map((s, i) => (i === 0
        ? {
            ...s,
            answer: r.answer || s.answer,
            analysis: r.analysis || s.analysis,
            updatedAt: Date.now(),
          }
        : s)))
    }
  }, [type])

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* 顶部 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView('browser')}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {editingQuestionId ? '编辑题目' : '添加题目'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOcrOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-brand-300 dark:border-brand-700 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 rounded-lg hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
          >
            <ScanText size={16} />
            图片识别
          </button>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPreview ? '关闭预览' : '开启预览'}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>

      <div className={cn('grid gap-4', showPreview ? 'lg:grid-cols-2' : 'grid-cols-1')}>
        {/* 编辑区 */}
        <div className="space-y-4">
          {/* 题型选择 */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
            <label className="text-xs font-medium text-slate-400 mb-2 block">题型</label>
            <div className="flex gap-2 flex-wrap">
              {(['single_choice', 'multiple_choice', 'fill', 'solution'] as QuestionType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => applyTemplate(t)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-lg border transition-colors',
                    type === t
                      ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                      : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500',
                  )}
                >
                  {typeNameMap[t]}
                </button>
              ))}
            </div>
          </div>

          {/* 题干输入 */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-400 mb-2 block">
                题干内容 <span className="text-brand-500">（支持 LaTeX：$公式$ 行内，$$公式$$ 独立）</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="输入题目内容... 例如：求函数 $f(x) = x^2 - 2x + 1$ 在 $[0, 3]$ 上的最小值。"
                rows={5}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>
            {/* 题干附件：图片 + 表格 */}
            <AttachmentEditor
              images={images}
              tables={tables}
              onChange={(imgs, tbs) => { setImages(imgs); setTables(tbs) }}
              hint="支持几何图形、函数图像、数据表格等"
            />
          </div>

          {/* 选择题选项 */}
          {isChoiceType(type) && (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
              <label className="text-xs font-medium text-slate-400 mb-2 block">选项（每个选项可添加图片/表格）</label>
              <div className="space-y-2">
                {options.map((opt, i) => (
                  <div key={i}>
                    <div className="flex items-center gap-2">
                      <span className="w-6 text-sm font-medium text-slate-400 shrink-0">
                        {LETTERS[i]}.
                      </span>
                      <input
                        type="text"
                        value={opt.content}
                        onChange={(e) => updateOption(i, { content: e.target.value })}
                        placeholder={`选项 ${LETTERS[i]} 内容`}
                        className="flex-1 px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                      <button
                        onClick={() => setExpandedOptionIdx(expandedOptionIdx === i ? null : i)}
                        className={cn(
                          'p-1.5 rounded transition-colors',
                          expandedOptionIdx === i
                            ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/30'
                            : 'text-slate-300 hover:text-brand-600',
                        )}
                        title="添加图片/表格"
                      >
                        <ImagePlus size={16} />
                      </button>
                      {options.length > 2 && (
                        <button
                          onClick={() => removeOption(i)}
                          className="p-1 text-slate-300 hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    {expandedOptionIdx === i && (
                      <div className="mt-1.5 pl-8">
                        <AttachmentEditor
                          images={opt.images || []}
                          tables={opt.tables || []}
                          compact
                          onChange={(imgs, tbs) => updateOption(i, { images: imgs, tables: tbs })}
                        />
                      </div>
                    )}
                  </div>
                ))}
                {options.length < 6 && (
                  <button
                    onClick={() => setOptions([...options, { content: '', images: [], tables: [] }])}
                    className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
                  >
                    <Plus size={12} />
                    添加选项
                  </button>
                )}
              </div>

              {/* 正确答案点选 */}
              <div className="mt-3 border-t border-slate-100 dark:border-slate-700 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-slate-400">
                    正确答案（{type === 'single_choice' ? '单选' : '多选，可多选'}）
                  </label>
                  {choiceAnswer && (
                    <button onClick={() => setChoiceAnswer('')} className="text-xs text-red-500 hover:text-red-600">
                      清除
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {options.map((opt, i) => {
                    const letter = LETTERS[i]
                    const selected = choiceAnswer.includes(letter)
                    return (
                      <button
                        key={i}
                        onClick={() => toggleChoiceAnswer(letter)}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors',
                          selected
                            ? 'border-brand-500 bg-brand-600 text-white shadow-sm'
                            : 'border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-brand-400 hover:text-brand-600',
                        )}
                      >
                        {type === 'single_choice' ? (
                          selected ? <Circle size={14} className="fill-current" /> : <Circle size={14} />
                        ) : (
                          selected ? <CheckCircle2 size={14} className="fill-current" /> : <CheckCircle2 size={14} />
                        )}
                        {letter}
                      </button>
                    )
                  })}
                </div>
                {choiceAnswer && (
                  <div className="mt-2 flex items-center gap-1.5 text-sm">
                    <span className="text-xs text-slate-400">当前答案：</span>
                    <span className="inline-block rounded-lg border border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                      {choiceAnswer}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 答案和解析 */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-medium text-slate-400">
                {isChoiceType(type) ? '解析（答案已在选项区选择）' : '答案与解析'}
                （支持多解）
              </label>
              <button
                onClick={addSolution}
                className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
              >
                <Plus size={12} />
                添加解法
              </button>
            </div>
            <div className="space-y-3">
              {solutions.map((sol, i) => (
                <div key={sol.id} className="border border-slate-100 dark:border-slate-700 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={sol.label || ''}
                      onChange={(e) => updateSolution(sol.id, 'label', e.target.value)}
                      className="text-xs font-medium text-slate-500 bg-transparent outline-none border-b border-transparent focus:border-brand-400"
                    />
                    {solutions.length > 1 && (
                      <button
                        onClick={() => removeSolution(sol.id)}
                        className="p-1 text-slate-300 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  {!isChoiceType(type) ? (
                    <div>
                      <label className="text-[10px] text-slate-400">答案</label>
                      <textarea
                        value={sol.answer}
                        onChange={(e) => updateSolution(sol.id, 'answer', e.target.value)}
                        placeholder="输入答案..."
                        rows={1}
                        className="w-full px-2 py-1.5 text-sm border border-slate-200 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 font-mono"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-sm">
                      <span className="text-[10px] text-slate-400">答案：</span>
                      <span className="inline-block rounded-lg border border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                        {choiceAnswer || '未选择'}
                      </span>
                      {!choiceAnswer && (
                        <span className="text-[10px] text-amber-500">请在上方"正确答案"处点选</span>
                      )}
                    </div>
                  )}
                  <div>
                    <label className="text-[10px] text-slate-400">解析</label>
                    <textarea
                      value={sol.analysis}
                      onChange={(e) => updateSolution(sol.id, 'analysis', e.target.value)}
                      placeholder="输入解析过程..."
                      rows={3}
                      className="w-full px-2 py-1.5 text-sm border border-slate-200 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 font-mono"
                    />
                  </div>
                  {/* 解答附件：图片 + 表格 */}
                  <AttachmentEditor
                    images={sol.images || []}
                    tables={sol.tables || []}
                    compact
                    onChange={(imgs, tbs) => {
                      updateSolution(sol.id, 'images', imgs)
                      updateSolution(sol.id, 'tables', tbs)
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 属性设置 */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
            <label className="text-xs font-medium text-slate-400 block">属性设置</label>

            {/* 年级 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 w-16">年级</span>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300"
              >
                <option value="高一">高一</option>
                <option value="高二">高二</option>
                <option value="高三">高三</option>
              </select>
            </div>

            {/* 难度 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 w-16">难度</span>
              <StarRating value={difficulty} onChange={setDifficulty} size={20} />
            </div>

            {/* 来源 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 w-16 shrink-0">来源</span>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="如：2024年新高考I卷第18题"
                className="flex-1 px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* 错题类型 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 w-16">错题</span>
              <select
                value={errorType}
                onChange={(e) => setErrorType(e.target.value as ErrorType)}
                className="px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300"
              >
                <option value="none">普通题目</option>
                <option value="student">学生错题</option>
                <option value="teacher">教师错题</option>
              </select>
            </div>

            {/* 标签 */}
            <div className="flex items-start gap-3">
              <span className="text-sm text-slate-500 w-16 pt-1.5">标签</span>
              <div className="flex-1">
                <TagInput tags={tags} onChange={setTags} suggestions={defaultTags} />
              </div>
            </div>

            {/* 知识点 */}
            <div className="flex items-start gap-3">
              <span className="text-sm text-slate-500 w-16 pt-1.5">知识点</span>
              <div className="flex-1">
                <KnowledgeTree selectedIds={knowledgePoints} onChange={setKnowledgePoints} />
              </div>
            </div>
          </div>
        </div>

        {/* 预览区 */}
        {showPreview && (
          <div className="space-y-4">
            <div className="sticky top-6">
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-700">
                  <FileText size={16} className="text-slate-400" />
                  <span className="text-sm font-medium text-slate-500">实时预览</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs px-2 py-0.5 bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 rounded font-medium">
                      {typeNameMap[type]}
                      {type === 'multiple_choice' && '（多选）'}
                      {type === 'single_choice' && '（单选）'}
                    </span>
                    <StarRating value={difficulty} readOnly size={14} />
                  </div>
                  {content ? (
                    <LatexRenderer content={content} className="text-sm text-slate-700 dark:text-slate-200" />
                  ) : (
                    <p className="text-sm text-slate-300 dark:text-slate-600 italic">题干内容将在此显示...</p>
                  )}
                  {/* 题干图片 */}
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {images.map((img, i) => (
                        <img key={i} src={img} alt="" className="max-w-full max-h-40 rounded-lg border border-slate-200 dark:border-slate-600" />
                      ))}
                    </div>
                  )}
                  {/* 题干表格 */}
                  {tables.map((t, i) => (
                    <TableRenderer key={i} data={t} />
                  ))}
                  {/* 选项（始终显示） */}
                  {isChoiceType(type) && options.some(optionHasContent) && (
                    <div className="space-y-1.5 pl-4">
                      {options.filter(optionHasContent).map((opt, i) => (
                        <div key={i}>
                          <div className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-1">
                            <span className="font-medium shrink-0">{LETTERS[i]}.</span>
                            <div className="min-w-0">
                              <LatexRenderer content={opt.content} />
                              {opt.images && opt.images.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                  {opt.images.map((img, j) => (
                                    <img key={j} src={img} alt="" className="max-h-24 rounded border border-slate-200 dark:border-slate-600" />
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
                  {/* 答案（圆角框）与解析 */}
                  {(isChoiceType(type) ? choiceAnswer : solutions.some((s) => s.answer || s.analysis || (s.images && s.images.length) || (s.tables && s.tables.length))) && (
                    <div className="border-t border-slate-100 dark:border-slate-700 pt-2 space-y-2">
                      {isChoiceType(type) && choiceAnswer && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-400">答案：</span>
                          <span className="inline-block rounded-lg border border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                            {choiceAnswer}
                          </span>
                        </div>
                      )}
                      {solutions.map((sol, i) =>
                        (sol.answer || sol.analysis || (sol.images && sol.images.length > 0) || (sol.tables && sol.tables.length > 0)) && (
                          <div key={sol.id} className="space-y-1.5">
                            <div className="text-xs font-medium text-slate-400">{sol.label || `解法${i + 1}`}</div>
                            {!isChoiceType(type) && sol.answer && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-slate-400">答案：</span>
                                <span className="inline-block rounded-lg border border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                  <LatexRenderer content={sol.answer} />
                                </span>
                              </div>
                            )}
                            {sol.analysis && (
                              <div className="text-sm">
                                <span className="text-slate-400 text-xs">解析：</span>
                                <LatexRenderer content={sol.analysis} className="text-slate-600 dark:text-slate-300" />
                              </div>
                            )}
                            {sol.images && sol.images.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {sol.images.map((img, j) => (
                                  <img key={j} src={img} alt="" className="max-h-32 rounded border border-slate-200 dark:border-slate-600" />
                                ))}
                              </div>
                            )}
                            {sol.tables && sol.tables.map((t, j) => (
                              <TableRenderer key={j} data={t} />
                            ))}
                          </div>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 图片识别弹窗 */}
      {ocrOpen && (
        <OcrDialog
          onClose={() => setOcrOpen(false)}
          onConfirm={handleOcrConfirm}
        />
      )}
    </div>
  )
}

import { useState, useMemo, useCallback } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Search, SlidersHorizontal, Plus, X, SortDesc, AlertCircle } from 'lucide-react'
import { db } from '../db/database'
import type { Question, QuestionType, ErrorType } from '../types'
import { QuestionCard } from './QuestionCard'
import { StarRating } from './StarRating'
import { KnowledgeTree } from './KnowledgeTree'
import { useStore } from '../store/useStore'
import { cn } from '../utils/cn'
import { getDescendantIds, knowledgeTree, getKnowledgePath } from '../data/knowledgePoints'
import { normalizeOptions, normalizeQuestion } from '../utils/normalize'

type SortField = 'createdAt' | 'updatedAt' | 'difficulty' | 'number'

export function QuestionBrowser() {
  const { startEdit } = useStore()
  const allQuestions = useLiveQuery(() => db.questions.orderBy('createdAt').reverse().toArray().then(qs => qs.map(normalizeQuestion)), [], [])

  // 搜索与筛选
  const [searchText, setSearchText] = useState('')
  const [filterType, setFilterType] = useState<QuestionType | 'all'>('all')
  const [filterGrade, setFilterGrade] = useState<string>('all')
  const [filterDifficulty, setFilterDifficulty] = useState<number>(0)
  const [filterErrorType, setFilterErrorType] = useState<ErrorType | 'all'>('all')
  const [filterTag, setFilterTag] = useState<string>('')
  const [filterKnowledgeIds, setFilterKnowledgeIds] = useState<string[]>([])
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [showFilters, setShowFilters] = useState(false)

  // 根据选中的知识点，计算需要匹配的所有知识点 ID（包含后代）
  const knowledgeMatchIds = useMemo(() => {
    const ids = new Set<string>()
    filterKnowledgeIds.forEach((id) => {
      getDescendantIds(knowledgeTree, id).forEach((descId) => ids.add(descId))
    })
    return ids
  }, [filterKnowledgeIds])

  // 收集所有标签
  const allTags = useMemo(() => {
    const set = new Set<string>()
    allQuestions?.forEach((q) => q.tags.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [allQuestions])

  // 过滤后的题目
  const filteredQuestions = useMemo(() => {
    if (!allQuestions) return []
    let result = allQuestions

    // 全文搜索
    if (searchText) {
      const lower = searchText.toLowerCase()
      result = result.filter(
        (q) =>
          q.content.toLowerCase().includes(lower) ||
          q.source.toLowerCase().includes(lower) ||
          q.tags.some((t) => t.toLowerCase().includes(lower)) ||
          q.solutions.some(
            (s) => s.answer.toLowerCase().includes(lower) || s.analysis.toLowerCase().includes(lower),
          ) ||
          normalizeOptions(q.options).some((o) => (o.content || '').toLowerCase().includes(lower)),
      )
    }

    // 题型
    if (filterType !== 'all') {
      result = result.filter((q) => q.type === filterType)
    }

    // 年级
    if (filterGrade !== 'all') {
      result = result.filter((q) => q.grade === filterGrade)
    }

    // 难度
    if (filterDifficulty > 0) {
      result = result.filter((q) => q.difficulty === filterDifficulty)
    }

    // 错题类型
    if (filterErrorType !== 'all') {
      result = result.filter((q) => q.errorType === filterErrorType)
    }

    // 标签
    if (filterTag) {
      result = result.filter((q) => q.tags.includes(filterTag))
    }

    // 知识点筛选（包含选中节点的所有后代）
    if (knowledgeMatchIds.size > 0) {
      result = result.filter((q) => q.knowledgePoints.some((id) => knowledgeMatchIds.has(id)))
    }

    // 排序
    const sorted = [...result]
    switch (sortField) {
      case 'createdAt':
        sorted.sort((a, b) => b.createdAt - a.createdAt)
        break
      case 'updatedAt':
        sorted.sort((a, b) => b.updatedAt - a.updatedAt)
        break
      case 'difficulty':
        sorted.sort((a, b) => b.difficulty - a.difficulty)
        break
      case 'number':
        sorted.sort((a, b) => a.number.localeCompare(b.number))
        break
    }

    return sorted
  }, [allQuestions, searchText, filterType, filterGrade, filterDifficulty, filterErrorType, filterTag, knowledgeMatchIds, sortField])

  const handleDelete = useCallback(async (id: string) => {
    await db.questions.delete(id)
  }, [])

  const hasFilters =
    filterType !== 'all' ||
    filterGrade !== 'all' ||
    filterDifficulty > 0 ||
    filterErrorType !== 'all' ||
    !!filterTag ||
    filterKnowledgeIds.length > 0

  const clearFilters = () => {
    setFilterType('all')
    setFilterGrade('all')
    setFilterDifficulty(0)
    setFilterErrorType('all')
    setFilterTag('')
    setFilterKnowledgeIds([])
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">题库浏览</h1>
        <button
          onClick={() => startEdit(null)}
          className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          添加题目
        </button>
      </div>

      {/* 搜索栏 */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="搜索题目内容、答案、解析、来源..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors',
            showFilters || hasFilters
              ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
              : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50',
          )}
        >
          <SlidersHorizontal size={16} />
          筛选
          {hasFilters && <span className="w-2 h-2 rounded-full bg-brand-500" />}
        </button>
        <div className="flex items-center gap-1.5 px-3 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800">
          <SortDesc size={16} className="text-slate-400" />
          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortField)}
            className="text-sm bg-transparent outline-none text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <option value="createdAt">按添加时间</option>
            <option value="updatedAt">按修改时间</option>
            <option value="difficulty">按难度</option>
            <option value="number">按编号</option>
          </select>
        </div>
      </div>

      {/* 筛选面板 */}
      {showFilters && (
        <div className="mb-4 p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">高级筛选</span>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600"
              >
                <X size={12} />
                清除筛选
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* 题型 */}
            <div>
              <label className="text-xs text-slate-400 mb-1 block">题型</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as QuestionType | 'all')}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300"
              >
                <option value="all">全部</option>
                <option value="single_choice">单选题</option>
                <option value="multiple_choice">多选题</option>
                <option value="fill">填空题</option>
                <option value="solution">解答题</option>
              </select>
            </div>
            {/* 年级 */}
            <div>
              <label className="text-xs text-slate-400 mb-1 block">年级</label>
              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300"
              >
                <option value="all">全部</option>
                <option value="高一">高一</option>
                <option value="高二">高二</option>
                <option value="高三">高三</option>
              </select>
            </div>
            {/* 难度 */}
            <div>
              <label className="text-xs text-slate-400 mb-1 block">难度</label>
              <div className="flex items-center gap-2 h-[34px]">
                <StarRating
                  value={filterDifficulty}
                  onChange={setFilterDifficulty}
                  size={18}
                />
                {filterDifficulty > 0 && (
                  <button onClick={() => setFilterDifficulty(0)} className="text-xs text-slate-400 hover:text-red-500">
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            {/* 错题类型 */}
            <div>
              <label className="text-xs text-slate-400 mb-1 block">错题类型</label>
              <select
                value={filterErrorType}
                onChange={(e) => setFilterErrorType(e.target.value as ErrorType | 'all')}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300"
              >
                <option value="all">全部</option>
                <option value="none">普通题目</option>
                <option value="student">学生错题</option>
                <option value="teacher">教师错题</option>
              </select>
            </div>
          </div>
          {/* 标签 */}
          {allTags.length > 0 && (
            <div>
              <label className="text-xs text-slate-400 mb-1 block">标签筛选</label>
              <div className="flex flex-wrap gap-1.5">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setFilterTag(filterTag === tag ? '' : tag)}
                    className={cn(
                      'px-2 py-0.5 text-xs rounded transition-colors',
                      filterTag === tag
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600',
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* 知识点筛选 */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400 block">知识点筛选</label>
              {filterKnowledgeIds.length > 0 && (
                <button
                  onClick={() => setFilterKnowledgeIds([])}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  清除
                </button>
              )}
            </div>
            <KnowledgeTree selectedIds={filterKnowledgeIds} onChange={setFilterKnowledgeIds} />
          </div>
        </div>
      )}

      {/* 统计信息 */}
      <div className="mb-3 text-sm text-slate-400">
        共 {filteredQuestions.length} 题
        {allQuestions && filteredQuestions.length < allQuestions.length && (
          <span> / 总计 {allQuestions.length} 题</span>
        )}
      </div>

      {/* 题目列表 */}
      {filteredQuestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <AlertCircle size={48} className="mb-3 opacity-50" />
          <p className="text-sm">
            {allQuestions && allQuestions.length > 0
              ? '没有匹配筛选条件的题目'
              : '题库还是空的，点击"添加题目"开始录入吧'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((q: Question) => (
            <QuestionCard key={q.id} question={q} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}

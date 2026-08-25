import { useState, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Database, Download, Upload, AlertTriangle, CheckCircle, History, Info } from 'lucide-react'
import { db } from '../db/database'
import type { Question, Exam, EditHistory } from '../types'
import { knowledgeTree, flattenKnowledgeTree } from '../data/knowledgePoints'
import { LatexRenderer } from './LatexRenderer'
import { cn } from '../utils/cn'

export function Settings() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [importMessage, setImportMessage] = useState('')

  const questionCount = useLiveQuery(() => db.questions.count(), [], 0)
  const examCount = useLiveQuery(() => db.exams.count(), [], 0)
  const historyCount = useLiveQuery(() => db.histories.count(), [], 0)
  const histories = useLiveQuery(() => db.histories.orderBy('timestamp').reverse().limit(50).toArray(), [], [])
  const allQuestions = useLiveQuery(() => db.questions.toArray(), [], [])

  const allKnowledgePoints = flattenKnowledgeTree(knowledgeTree)

  // 导出全部数据
  const handleExport = async () => {
    const [questions, exams, historiesData] = await Promise.all([
      db.questions.toArray(),
      db.exams.toArray(),
      db.histories.toArray(),
    ])
    const data = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      questions,
      exams,
      histories: historiesData,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `数学题库备份_${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // 导入数据
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!data.questions || !Array.isArray(data.questions)) {
        throw new Error('数据格式不正确')
      }

      const replace = confirm(
        `检测到 ${data.questions.length} 道题目。\n点击"确定"将覆盖现有数据，点击"取消"将追加到现有数据。`,
      )

      if (replace) {
        await db.questions.clear()
        await db.exams.clear()
        await db.histories.clear()
      }

      await db.questions.bulkPut(data.questions as Question[])
      if (data.exams) await db.exams.bulkPut(data.exams as Exam[])
      if (data.histories) await db.histories.bulkPut(data.histories as EditHistory[])

      setImportStatus('success')
      setImportMessage(`成功导入 ${data.questions.length} 道题目`)
    } catch (err) {
      setImportStatus('error')
      setImportMessage(`导入失败: ${err instanceof Error ? err.message : '未知错误'}`)
    }
    e.target.value = ''
  }

  const getQuestionContent = (questionId: string) => {
    const q = allQuestions?.find((item) => item.id === questionId)
    if (!q) return '(已删除)'
    return q.content.slice(0, 60) + (q.content.length > 60 ? '...' : '')
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">数据管理</h1>

      {/* 数据统计 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-brand-600">{questionCount}</div>
          <div className="text-xs text-slate-400 mt-1">题目总数</div>
        </div>
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-emerald-600">{examCount}</div>
          <div className="text-xs text-slate-400 mt-1">试卷配置</div>
        </div>
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{historyCount}</div>
          <div className="text-xs text-slate-400 mt-1">操作历史</div>
        </div>
      </div>

      {/* 备份与恢复 */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
        <h2 className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
          <Database size={16} />
          备份与恢复
        </h2>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
          >
            <Download size={16} />
            导出全部数据
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            <Upload size={16} />
            从备份恢复
          </button>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
        </div>
        {importStatus !== 'idle' && (
          <div
            className={cn(
              'mt-3 flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
              importStatus === 'success'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400',
            )}
          >
            {importStatus === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
            {importMessage}
          </div>
        )}
        <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
          <Info size={14} className="shrink-0 mt-0.5" />
          <span>导出的 JSON 文件包含所有题目、试卷配置和历史记录，可用于跨设备迁移数据。导入时可选择覆盖或追加。</span>
        </div>
      </div>

      {/* 知识点体系 */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
        <h2 className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
          <Database size={16} />
          知识点体系
          <span className="text-xs text-slate-400 font-normal">（共 {allKnowledgePoints.length} 个知识点）</span>
        </h2>
        <div className="max-h-64 overflow-y-auto border border-slate-100 dark:border-slate-700 rounded-lg p-2">
          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
            {knowledgeTree.map((node) => (
              <div key={node.id}>
                <div className="font-medium text-slate-600 dark:text-slate-300 py-1">{node.name}</div>
                {node.children?.map((child) => (
                  <div key={child.id} className="pl-4">
                    <div className="text-slate-500 dark:text-slate-400 py-0.5">{child.name}</div>
                    {child.children?.map((grandchild) => (
                      <div key={grandchild.id} className="pl-4">
                        <span className="text-slate-400">{grandchild.name}</span>
                        {grandchild.children && grandchild.children.length > 0 && (
                          <span className="text-slate-300 dark:text-slate-600">（{grandchild.children.length}个细目）</span>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 修改历史 */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
        <h2 className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
          <History size={16} />
          最近操作历史
        </h2>
        {histories && histories.length > 0 ? (
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {histories.map((h) => (
              <div key={h.id} className="flex items-center gap-3 py-1.5 px-2 text-xs border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded font-medium',
                    h.action === 'create' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                    h.action === 'edit' && 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
                    h.action === 'delete' && 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                  )}
                >
                  {h.action === 'create' ? '创建' : h.action === 'edit' ? '编辑' : '删除'}
                </span>
                <span className="flex-1 text-slate-500 dark:text-slate-400 truncate">
                  <LatexRenderer content={getQuestionContent(h.questionId)} />
                </span>
                <span className="text-slate-300 dark:text-slate-600 shrink-0">
                  {new Date(h.timestamp).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">暂无操作历史</p>
        )}
      </div>
    </div>
  )
}

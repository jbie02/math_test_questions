import { Library, FilePlus, FileStack, Settings, Moon, Sun, Calculator } from 'lucide-react'
import { useStore, type ViewType } from '../store/useStore'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { cn } from '../utils/cn'

const navItems: { type: ViewType; label: string; icon: typeof Library }[] = [
  { type: 'browser', label: '题库浏览', icon: Library },
  { type: 'editor', label: '添加题目', icon: FilePlus },
  { type: 'exam', label: '组卷导出', icon: FileStack },
  { type: 'settings', label: '数据管理', icon: Settings },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const { currentView, setView, darkMode, toggleDarkMode, examQuestionIds, startEdit } = useStore()
  const totalCount = useLiveQuery(() => db.questions.count(), [], 0)

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      {/* 侧边栏 */}
      <aside className="w-56 shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col">
        {/* Logo */}
        <div className="h-14 flex items-center gap-2 px-4 border-b border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <Calculator size={18} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-100">数学题库</div>
            <div className="text-[10px] text-slate-400">个人管理系统</div>
          </div>
        </div>

        {/* 导航 */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = currentView === item.type
            const badge = item.type === 'exam' && examQuestionIds.size > 0 ? examQuestionIds.size : 0
            const badge2 = item.type === 'browser' ? totalCount : 0

            return (
              <button
                key={item.type}
                onClick={() => {
                  if (item.type === 'editor') {
                    startEdit(null)
                  } else {
                    setView(item.type)
                  }
                }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  active
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50',
                )}
              >
                <Icon size={18} />
                <span className="flex-1 text-left">{item.label}</span>
                {badge > 0 && (
                  <span className="px-1.5 min-w-[20px] h-5 flex items-center justify-center text-[10px] font-bold bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300 rounded-full">
                    {badge}
                  </span>
                )}
                {badge2 > 0 && !badge && (
                  <span className="px-1.5 min-w-[20px] h-5 flex items-center justify-center text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400 rounded-full">
                    {badge2}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* 底部 */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={toggleDarkMode}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{darkMode ? '浅色模式' : '深色模式'}</span>
          </button>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

import { create } from 'zustand'

export type ViewType = 'browser' | 'editor' | 'exam' | 'settings'

interface AppState {
  // 导航
  currentView: ViewType
  setView: (view: ViewType) => void

  // 编辑相关
  editingQuestionId: string | null
  startEdit: (id: string | null) => void

  // 主题
  darkMode: boolean
  toggleDarkMode: () => void

  // 侧边栏
  sidebarCollapsed: boolean
  toggleSidebar: () => void

  // 组卷选中的题目 ID
  examQuestionIds: Set<string>
  toggleExamQuestion: (id: string) => void
  clearExamSelection: () => void
  setExamQuestions: (ids: string[]) => void
}

export const useStore = create<AppState>((set) => ({
  currentView: 'browser',
  setView: (view) => set({ currentView: view }),

  editingQuestionId: null,
  startEdit: (id) => {
    set({ editingQuestionId: id, currentView: 'editor' })
  },

  darkMode: localStorage.getItem('darkMode') === 'true',
  toggleDarkMode: () =>
    set((state) => {
      const darkMode = !state.darkMode
      localStorage.setItem('darkMode', String(darkMode))
      if (darkMode) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
      return { darkMode }
    }),

  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  examQuestionIds: new Set<string>(),
  toggleExamQuestion: (id) =>
    set((state) => {
      const newSet = new Set(state.examQuestionIds)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return { examQuestionIds: newSet }
    }),
  clearExamSelection: () => set({ examQuestionIds: new Set() }),
  setExamQuestions: (ids) => set({ examQuestionIds: new Set(ids) }),
}))

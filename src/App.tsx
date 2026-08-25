import { Layout } from './components/Layout'
import { QuestionBrowser } from './components/QuestionBrowser'
import { QuestionEditor } from './components/QuestionEditor'
import { ExamAssembler } from './components/ExamAssembler'
import { Settings } from './components/Settings'
import { useStore } from './store/useStore'

export default function App() {
  const { currentView } = useStore()

  return (
    <Layout>
      {currentView === 'browser' && <QuestionBrowser />}
      {currentView === 'editor' && <QuestionEditor />}
      {currentView === 'exam' && <ExamAssembler />}
      {currentView === 'settings' && <Settings />}
    </Layout>
  )
}

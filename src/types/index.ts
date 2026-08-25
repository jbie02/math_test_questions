// 题目类型：单选题 / 多选题 / 填空题 / 解答题
export type QuestionType = 'single_choice' | 'multiple_choice' | 'fill' | 'solution'

// 判断是否为选择题类型
export function isChoiceType(type: string): boolean {
  return type === 'single_choice' || type === 'multiple_choice'
}

// 兼容旧数据：'choice' + choiceMode → 新类型
export function normalizeQuestionType(type: string, choiceMode?: string): QuestionType {
  if (type === 'choice') {
    return choiceMode === 'multiple' ? 'multiple_choice' : 'single_choice'
  }
  return type as QuestionType
}

// 错题类型
export type ErrorType = 'none' | 'student' | 'teacher'

// 表格数据：二维字符串数组，每格支持 LaTeX
export type TableData = string[][]

// 选择题选项（支持文本 + 图片 + 表格）
export interface ChoiceOption {
  content: string        // 选项内容（支持 LaTeX）
  images?: string[]      // 选项图片（base64）
  tables?: TableData[]   // 选项表格
}

// 解答
export interface Solution {
  id: string
  answer: string      // 答案
  analysis: string    // 解析
  label?: string      // 解法标签，如"解法一""方法二"
  images?: string[]   // 解答图片（base64）
  tables?: TableData[] // 解答表格
  createdAt: number
  updatedAt: number
}

// 题目
export interface Question {
  id: string
  number: string              // 自动编号，如 Q0001
  type: QuestionType          // 题型（单选题/多选题/填空题/解答题）
  content: string             // 题干（支持 LaTeX）
  options?: ChoiceOption[]    // 选择题选项
  tables?: TableData[]        // 题干表格
  solutions: Solution[]       // 多解
  tags: string[]              // 标签
  difficulty: number          // 1-5 星
  source: string              // 来源
  grade: string               // 高一/高二/高三
  knowledgePoints: string[]   // 知识点路径数组
  errorType: ErrorType        // 错题类型
  images: string[]            // base64 图片
  createdAt: number
  updatedAt: number
  viewCount: number           // 查看次数
}

// 试卷题目项
export interface ExamQuestion {
  questionId: string
  score: number
  order: number
}

// 试卷模板
export type ExamTemplate = 'standard' | 'quiz' | 'topic'

// 试卷
export interface Exam {
  id: string
  title: string
  template: ExamTemplate
  questions: ExamQuestion[]
  totalScore: number
  createdAt: number
  updatedAt: number
  config: {
    showScore: boolean
    showAnswerSpace: boolean
    schoolName?: string
    subjectName?: string
    examDuration?: string
    notes?: string
  }
}

// 编辑历史
export interface EditHistory {
  id: string
  questionId: string
  action: 'create' | 'edit' | 'delete'
  snapshot: Partial<Question>
  timestamp: number
}

// 知识点节点
export interface KnowledgeNode {
  id: string
  name: string
  level: number        // 1-4
  children?: KnowledgeNode[]
}

// 分类节点（学段/年级/知识点统一结构）
export interface CategoryNode {
  id: string
  name: string
  level: number
  parentId: string | null
  children?: CategoryNode[]
}

// 试卷模板配置
export interface TemplateConfig {
  type: ExamTemplate
  name: string
  description: string
}

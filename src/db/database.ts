import Dexie, { type Table } from 'dexie'
import type { Question, Exam, EditHistory } from '../types'

export class QuestionBankDB extends Dexie {
  questions!: Table<Question, string>
  exams!: Table<Exam, string>
  histories!: Table<EditHistory, string>

  constructor() {
    super('MathQuestionBank')
    this.version(1).stores({
      questions: 'id, number, type, difficulty, grade, source, errorType, createdAt, updatedAt, *tags, *knowledgePoints',
      exams: 'id, title, template, createdAt, updatedAt',
      histories: 'id, questionId, timestamp',
    })
  }
}

export const db = new QuestionBankDB()

// 生成题目编号
export async function generateQuestionNumber(): Promise<string> {
  const count = await db.questions.count()
  return `Q${String(count + 1).padStart(4, '0')}`
}

// 生成唯一 ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskStatus = 'todo' | 'done'

export interface Course {
  id: string
  name: string
  teacher?: string
  term?: string
  description?: string
  color?: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  courseId: string
  title: string
  description?: string
  dueDate?: string
  priority: TaskPriority
  status: TaskStatus
  createdAt: string
  updatedAt: string
  completedAt?: string
}

export interface Note {
  id: string
  courseId?: string
  title: string
  content: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface StudyRecord {
  id: string
  courseId?: string
  date: string
  durationMinutes: number
  description?: string
}

export interface AppSettings {
  theme?: 'light' | 'dark'
  weekStartsOn?: 0 | 1
  schemaVersion: number
}

export type CourseInput = Omit<Course, 'id' | 'createdAt' | 'updatedAt'>
export type TaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>
export type NoteInput = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>
export type StudyRecordInput = Omit<StudyRecord, 'id'>

/** 统一错误：code 用于区分「未找到 / 校验失败 / 冲突 / 存储失败」 */
export class ApiError extends Error {
  code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'STORAGE'
  constructor(code: ApiError['code'], message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

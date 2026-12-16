import type {
  Course,
  CourseInput,
  Note,
  NoteInput,
  StudyRecord,
  StudyRecordInput,
  Task,
  TaskInput,
} from '@/types'
import { ApiError } from '@/types'
import { KEYS, ensureSeeded, readJson, writeJson } from '@/storage/storage'
import { seedData } from '@/storage/seed'
import { createId } from '@/utils/id'
import { filterNotes, type NoteFilter } from '@/utils/notes'
import { validateNote, validateRecord } from '@/utils/validation'
import { readData, validateData, withStorageRollback } from './backup'

export { getSettings, updateSettings, exportData, importData, clearData, resetData } from './backup'

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))
const now = () => new Date().toISOString()
function list<T>(key: string): T[] {
  const rows = readJson<T[]>(key, [])
  if (!Array.isArray(rows)) throw new ApiError('STORAGE', `本地数据格式错误：${key}`)
  return rows
}
const save = (key: string, value: unknown) => writeJson(key, value)

// 所有接口第一次调用前确保示例数据存在
let booted = false
function boot() {
  if (booted) return
  ensureSeeded(seedData)
  const data = readData()
  const originalRecords = JSON.stringify(data.records)
  validateData(data, true)
  if (JSON.stringify(data.records) !== originalRecords) save(KEYS.records, data.records)
  booted = true
}

function find<T extends { id: string }>(items: T[], id: string, label: string): T {
  const item = items.find((i) => i.id === id)
  if (!item) throw new ApiError('NOT_FOUND', `${label}不存在或已被删除`)
  return item
}

// ---------------- 课程 ----------------

export async function listCourses(): Promise<Course[]> {
  boot()
  await delay()
  return list<Course>(KEYS.courses)
}

export async function getCourse(id: string): Promise<Course> {
  boot()
  await delay()
  return find(list<Course>(KEYS.courses), id, '课程')
}

// 课程名校验：非空且不重名
function checkCourseName(name: string | undefined, courses: Course[], ignoreId?: string): string {
  const trimmed = name?.trim()
  if (!trimmed) throw new ApiError('VALIDATION', '课程名称不能为空')
  if (courses.some((c) => c.name === trimmed && c.id !== ignoreId)) {
    throw new ApiError('CONFLICT', '已存在同名课程')
  }
  return trimmed
}

export async function createCourse(input: CourseInput): Promise<Course> {
  boot()
  await delay()
  const courses = list<Course>(KEYS.courses)
  const course: Course = {
    ...input,
    name: checkCourseName(input.name, courses),
    id: createId('c'),
    createdAt: now(),
    updatedAt: now(),
  }
  save(KEYS.courses, [...courses, course])
  return course
}

export async function updateCourse(id: string, patch: Partial<CourseInput>): Promise<Course> {
  boot()
  await delay()
  const courses = list<Course>(KEYS.courses)
  const next: Course = { ...find(courses, id, '课程'), ...patch, updatedAt: now() }
  next.name = checkCourseName(next.name, courses, id)
  save(
    KEYS.courses,
    courses.map((c) => (c.id === id ? next : c)),
  )
  return next
}

// 删除前统计关联数量，给确认弹窗用
export async function countCourseDependents(id: string) {
  boot()
  return {
    tasks: list<Task>(KEYS.tasks).filter((t) => t.courseId === id).length,
    notes: list<Note>(KEYS.notes).filter((n) => n.courseId === id).length,
    records: list<StudyRecord>(KEYS.records).filter((r) => r.courseId === id).length,
  }
}

// 默认拒绝删除有依赖的课程，cascade 为 true 才连带删除
export async function deleteCourse(id: string, cascade = false): Promise<void> {
  boot()
  await delay()
  const courses = list<Course>(KEYS.courses)
  find(courses, id, '课程')
  const deps = await countCourseDependents(id)
  if (!cascade && deps.tasks + deps.notes > 0) {
    throw new ApiError('CONFLICT', `该课程下还有 ${deps.tasks} 个任务、${deps.notes} 篇笔记`)
  }
  withStorageRollback(() => {
    if (cascade) {
      save(
        KEYS.tasks,
        list<Task>(KEYS.tasks).filter((t) => t.courseId !== id),
      )
      save(
        KEYS.notes,
        list<Note>(KEYS.notes).filter((n) => n.courseId !== id),
      )
    }
    // 删课只解除学习时长的关联，历史趋势保持不变。
    if (deps.records) {
      save(
        KEYS.records,
        list<StudyRecord>(KEYS.records).map((r) =>
          r.courseId === id ? { ...r, courseId: undefined } : r,
        ),
      )
    }
    save(
      KEYS.courses,
      courses.filter((c) => c.id !== id),
    )
  })
}

// ---------------- 任务 ----------------

export async function listTasks(filter?: {
  courseId?: string
  status?: Task['status']
}): Promise<Task[]> {
  boot()
  await delay()
  return list<Task>(KEYS.tasks).filter(
    (t) =>
      (!filter?.courseId || t.courseId === filter.courseId) &&
      (!filter?.status || t.status === filter.status),
  )
}

export async function createTask(input: TaskInput): Promise<Task> {
  boot()
  await delay()
  const task: Task = {
    ...input,
    title: input.title?.trim(),
    dueDate: input.dueDate || undefined,
    id: createId('t'),
    status: input.status ?? 'todo',
    createdAt: now(),
    updatedAt: now(),
  }
  if (task.status === 'done') task.completedAt = task.updatedAt
  saveTasks([...list<Task>(KEYS.tasks), task])
  return task
}

// 新增和修改任务采用与导入、启动相同的关联校验，避免下一次刷新无法加载。
function saveTasks(tasks: Task[]) {
  validateData({ ...readData(), tasks })
  save(KEYS.tasks, tasks)
}

export async function updateTask(id: string, patch: Partial<TaskInput>): Promise<Task> {
  boot()
  await delay()
  const tasks = list<Task>(KEYS.tasks)
  const next: Task = { ...find(tasks, id, '任务'), ...patch, updatedAt: now() }
  next.title = next.title?.trim()
  if (!next.dueDate) delete next.dueDate
  if (next.status === 'done' && !next.completedAt) next.completedAt = next.updatedAt
  if (next.status === 'todo') delete next.completedAt
  saveTasks(tasks.map((t) => (t.id === id ? next : t)))
  return next
}

export async function toggleTask(id: string): Promise<Task> {
  boot()
  const task = find(list<Task>(KEYS.tasks), id, '任务')
  return updateTask(id, { status: task.status === 'done' ? 'todo' : 'done' })
}

export async function deleteTask(id: string): Promise<void> {
  boot()
  await delay()
  const tasks = list<Task>(KEYS.tasks)
  find(tasks, id, '任务')
  save(
    KEYS.tasks,
    tasks.filter((t) => t.id !== id),
  )
}

// ---------------- 笔记 ----------------

export async function listNotes(filter?: NoteFilter): Promise<Note[]> {
  boot()
  await delay()
  return filterNotes(list<Note>(KEYS.notes), filter)
}

export function searchNotes(keyword: string, courseId?: string): Promise<Note[]> {
  return listNotes({ keyword, courseId })
}

export async function createNote(input: NoteInput): Promise<Note> {
  boot()
  await delay()
  const fields = validateNote(input, list<Course>(KEYS.courses))
  const timestamp = now()
  const note = { ...fields, id: createId('n'), createdAt: timestamp, updatedAt: timestamp }
  save(KEYS.notes, [...list<Note>(KEYS.notes), note])
  return note
}

export async function updateNote(id: string, patch: Partial<NoteInput>): Promise<Note> {
  boot()
  await delay()
  const notes = list<Note>(KEYS.notes)
  const original = find(notes, id, '笔记')
  const fields = validateNote({ ...original, ...patch }, list<Course>(KEYS.courses))
  const note = { ...original, ...fields, updatedAt: now() }
  save(
    KEYS.notes,
    notes.map((item) => (item.id === id ? note : item)),
  )
  return note
}

export async function deleteNote(id: string): Promise<void> {
  boot()
  await delay()
  const notes = list<Note>(KEYS.notes)
  find(notes, id, '笔记')
  save(
    KEYS.notes,
    notes.filter((note) => note.id !== id),
  )
}

// ---------------- 学习记录 ----------------

export async function listRecords(): Promise<StudyRecord[]> {
  boot()
  await delay()
  return list<StudyRecord>(KEYS.records)
}

export async function createRecord(input: StudyRecordInput): Promise<StudyRecord> {
  boot()
  await delay()
  const fields = validateRecord(input, list<Course>(KEYS.courses))
  const record = { ...fields, id: createId('r') }
  save(KEYS.records, [...list<StudyRecord>(KEYS.records), record])
  return record
}

export async function deleteRecord(id: string): Promise<void> {
  boot()
  await delay()
  const records = list<StudyRecord>(KEYS.records)
  find(records, id, '学习记录')
  save(
    KEYS.records,
    records.filter((record) => record.id !== id),
  )
}

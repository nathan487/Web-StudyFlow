import type { Course, CourseInput, Note, Task, TaskInput } from '@/types'
import { ApiError } from '@/types'
import { KEYS, ensureSeeded, readJson, writeJson } from '@/storage/storage'
import { seedData } from '@/storage/seed'
import { createId } from '@/utils/id'

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))
const now = () => new Date().toISOString()
const list = <T>(key: string) => readJson<T[]>(key, [])
const save = (key: string, value: unknown) => writeJson(key, value)

// 所有接口第一次调用前确保示例数据存在
let booted = false
function boot() {
  if (booted) return
  ensureSeeded(seedData)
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
  if (patch.name !== undefined) next.name = checkCourseName(patch.name, courses, id)
  save(KEYS.courses, courses.map((c) => (c.id === id ? next : c)))
  return next
}

// 删除前统计关联数量，给确认弹窗用
export async function countCourseDependents(id: string): Promise<{ tasks: number; notes: number }> {
  boot()
  return {
    tasks: list<Task>(KEYS.tasks).filter((t) => t.courseId === id).length,
    notes: list<Note>(KEYS.notes).filter((n) => n.courseId === id).length,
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
  if (cascade) {
    save(KEYS.tasks, list<Task>(KEYS.tasks).filter((t) => t.courseId !== id))
    save(KEYS.notes, list<Note>(KEYS.notes).filter((n) => n.courseId !== id))
  }
  save(KEYS.courses, courses.filter((c) => c.id !== id))
}

// ---------------- 任务 ----------------

export async function listTasks(filter?: { courseId?: string; status?: Task['status'] }): Promise<Task[]> {
  boot()
  await delay()
  return list<Task>(KEYS.tasks).filter(
    (t) => (!filter?.courseId || t.courseId === filter.courseId) && (!filter?.status || t.status === filter.status),
  )
}

export async function createTask(input: TaskInput): Promise<Task> {
  boot()
  await delay()
  const title = input.title?.trim()
  if (!title) throw new ApiError('VALIDATION', '任务标题不能为空')
  if (!input.courseId) throw new ApiError('VALIDATION', '必须选择所属课程')
  const task: Task = {
    ...input,
    title,
    id: createId('t'),
    status: input.status ?? 'todo',
    createdAt: now(),
    updatedAt: now(),
  }
  save(KEYS.tasks, [...list<Task>(KEYS.tasks), task])
  return task
}

export async function updateTask(id: string, patch: Partial<TaskInput>): Promise<Task> {
  boot()
  await delay()
  const tasks = list<Task>(KEYS.tasks)
  const next: Task = { ...find(tasks, id, '任务'), ...patch, updatedAt: now() }
  if (next.status === 'done' && !next.completedAt) next.completedAt = next.updatedAt
  if (next.status === 'todo') delete next.completedAt
  save(KEYS.tasks, tasks.map((t) => (t.id === id ? next : t)))
  return next
}

export async function toggleTask(id: string): Promise<Task> {
  const task = find(list<Task>(KEYS.tasks), id, '任务')
  return updateTask(id, { status: task.status === 'done' ? 'todo' : 'done' })
}

export async function deleteTask(id: string): Promise<void> {
  boot()
  await delay()
  const tasks = list<Task>(KEYS.tasks)
  find(tasks, id, '任务')
  save(KEYS.tasks, tasks.filter((t) => t.id !== id))
}

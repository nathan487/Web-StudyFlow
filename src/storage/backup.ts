import {
  ApiError,
  type AppSettings,
  type Course,
  type Note,
  type StudyRecord,
  type Task,
} from '@/types'
import { validateNote, validateRecord } from '@/utils/validation'
import { seedData } from './seed'
import {
  KEYS,
  SCHEMA_VERSION,
  ensureSeeded,
  readJson,
  readSettings,
  writeJson,
  writeSettings,
} from './storage'

interface Backup {
  courses: Course[]
  tasks: Task[]
  notes: Note[]
  records: StudyRecord[]
  settings: AppSettings
}

const keys = Object.keys(KEYS) as (keyof Backup)[]

// localStorage 无跨键事务。仅快照本应用的键，同步写入失败时按原样恢复。
export function withStorageRollback(write: () => void): void {
  const snapshot = new Map<string, string | null>()
  try {
    for (const key of Object.values(KEYS)) snapshot.set(key, localStorage.getItem(key))
    write()
  } catch {
    let restored = true
    for (const [key, value] of [...snapshot].reverse()) {
      try {
        if (localStorage.getItem(key) === value) continue
        if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
      } catch {
        restored = false
      }
    }
    throw new ApiError(
      'STORAGE',
      restored
        ? '操作失败，原数据已保留，请检查浏览器存储空间和权限'
        : '存储异常，部分数据未能恢复，请核对数据',
    )
  }
}

function check(valid: unknown, message: string): asserts valid {
  if (!valid) throw new ApiError('VALIDATION', message)
}

const text = (value: unknown) => typeof value === 'string' && value.trim().length > 0
const optionalText = (value: unknown) => value === undefined || typeof value === 'string'
const timestamp = (value: unknown) =>
  typeof value === 'string' && Number.isFinite(Date.parse(value))

function checkSettings(settings: AppSettings) {
  check(settings?.schemaVersion === SCHEMA_VERSION, '不支持此数据版本')
  const { theme, weekStartsOn } = settings
  check(theme === undefined || theme === 'light' || theme === 'dark', '主题设置无效')
  check(weekStartsOn === undefined || weekStartsOn === 0 || weekStartsOn === 1, '周起始日设置无效')
}

// 旧版本删课后可能留下悬空的学习记录。仅本机启动时解除关联，保留分钟数。
export function validateData(data: unknown, allowOrphanRecords = false): asserts data is Backup {
  check(data && typeof data === 'object', '备份格式错误')
  const { courses, tasks, notes, records, settings } = data as Backup
  checkSettings(settings)
  for (const rows of [courses, tasks, notes, records]) {
    check(Array.isArray(rows), '备份缺少数据列表或列表类型错误')
    const ids = new Set<string>()
    for (const row of rows) {
      check(text(row?.id) && !ids.has(row.id), '数据 ID 缺失、类型错误或重复')
      ids.add(row.id)
    }
  }
  for (const row of [...courses, ...tasks, ...notes]) {
    check(timestamp(row.createdAt) && timestamp(row.updatedAt), '创建或更新时间无效')
  }
  // 课程和笔记 ID 会成为单个路由片段，避免浏览器归并路径或重复解码。
  for (const { id } of [...courses, ...notes]) {
    check(
      id !== '.' && id !== '..' && !/[/\\%?#\uD800-\uDFFF]/u.test(id),
      '课程或笔记 ID 无法用于路由',
    )
  }
  const courseIds = new Set(courses.map((course) => course.id))
  const names = new Set<string>()
  for (const { name, teacher, term, description, color } of courses) {
    check(text(name) && !names.has(name.trim()), '课程名称为空或重复')
    names.add(name.trim())
    check([teacher, term, description, color].every(optionalText), '课程信息格式错误')
  }
  for (const task of tasks) {
    check(text(task.title) && optionalText(task.description), '任务信息格式错误')
    check(courseIds.has(task.courseId), '任务关联的课程不存在')
    check(['low', 'medium', 'high'].includes(task.priority), '任务优先级错误')
    check(['todo', 'done'].includes(task.status), '任务状态错误')
    check(task.completedAt === undefined || timestamp(task.completedAt), '任务完成时间无效')
    if (task.dueDate !== undefined) {
      const date = task.dueDate
      check(timestamp(date) && new Date(date).toISOString().slice(0, 10) === date, '截止日期无效')
    }
  }
  for (const note of notes) {
    check(note.id !== 'new', '笔记 ID 与新建入口冲突')
    validateNote(note, courses)
  }
  for (const record of records) {
    if (
      allowOrphanRecords &&
      typeof record.courseId === 'string' &&
      !courseIds.has(record.courseId)
    ) {
      delete record.courseId
    }
    validateRecord(record, courses)
  }
}

export async function getSettings(): Promise<AppSettings> {
  ensureSeeded(seedData)
  const settings = readSettings()
  checkSettings(settings)
  return settings
}

export async function updateSettings(patch: Pick<AppSettings, 'theme'>): Promise<AppSettings> {
  const current = await getSettings()
  check(patch && typeof patch === 'object', '设置格式错误')
  const next = { ...current, ...patch }
  checkSettings(next)
  return writeSettings({ theme: next.theme })
}

export function readData(): Backup {
  return {
    settings: readSettings(),
    courses: readJson(KEYS.courses, []),
    tasks: readJson(KEYS.tasks, []),
    notes: readJson(KEYS.notes, []),
    records: readJson(KEYS.records, []),
  }
}

export async function exportData(): Promise<string> {
  ensureSeeded(seedData)
  const data = readData()
  validateData(data, true)
  return JSON.stringify(data, null, 2)
}

// 调用方在覆盖前确认，成功后重新加载各模块的 store。
export async function importData(json: string): Promise<void> {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new ApiError('VALIDATION', '无法解析 JSON 文件')
  }
  validateData(data)
  withStorageRollback(() => {
    for (const key of keys) writeJson(KEYS[key], data[key])
  })
}

export async function clearData(): Promise<void> {
  withStorageRollback(() => {
    // 保留空数组，防止下次启动再次灌入示例数据。
    for (const key of keys)
      writeJson(KEYS[key], key === 'settings' ? { schemaVersion: SCHEMA_VERSION } : [])
  })
}

export async function resetData(): Promise<void> {
  withStorageRollback(() => {
    seedData()
    writeJson(KEYS.settings, { schemaVersion: SCHEMA_VERSION })
  })
}

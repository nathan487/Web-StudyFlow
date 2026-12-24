import { ApiError, type AppSettings } from '@/types'

export const SCHEMA_VERSION = 1

export const KEYS = {
  courses: 'studyflow_courses',
  tasks: 'studyflow_tasks',
  notes: 'studyflow_notes',
  records: 'studyflow_study_records',
  legacyRecords: 'studyflow_records',
  settings: 'studyflow_settings',
} as const

// 只有键确实不存在时才用默认值，避免覆盖无法解析的原始数据。
export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    throw new ApiError('STORAGE', `无法读取 ${key}，请检查浏览器权限或恢复有效备份`)
  }
}

// 写失败抛错，交给上层提示用户（比如容量满了）
export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new ApiError('STORAGE', `本地存储写入失败，可能是容量已满：${key}`)
  }
}

export function readSettings(): AppSettings {
  return readJson<AppSettings>(KEYS.settings, { schemaVersion: SCHEMA_VERSION })
}

export function writeSettings(patch: Partial<AppSettings>): AppSettings {
  const next = { ...readSettings(), ...patch }
  writeJson(KEYS.settings, next)
  return next
}

// 首次打开时灌入示例数据
export function ensureSeeded(seed: () => void): void {
  try {
    // 旧键名迁移：学习记录改用文档建议的 studyflow_study_records
    const legacy = localStorage.getItem(KEYS.legacyRecords)
    if (legacy !== null && localStorage.getItem(KEYS.records) === null) {
      localStorage.setItem(KEYS.records, legacy)
      localStorage.removeItem(KEYS.legacyRecords)
    }
    if (Object.values(KEYS).every((key) => localStorage.getItem(key) === null)) seed()
    if (localStorage.getItem(KEYS.settings) === null)
      writeSettings({ schemaVersion: SCHEMA_VERSION })
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('STORAGE', '请允许浏览器访问本地存储后重试')
  }
}

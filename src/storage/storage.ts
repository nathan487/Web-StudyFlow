import type { AppSettings } from '@/types'

export const SCHEMA_VERSION = 1

export const KEYS = {
  courses: 'studyflow_courses',
  tasks: 'studyflow_tasks',
  notes: 'studyflow_notes',
  records: 'studyflow_records',
  settings: 'studyflow_settings',
} as const

// 读失败回退默认值，避免整页白屏
export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

// 写失败抛错，交给上层提示用户（比如容量满了）
export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error(`本地存储写入失败，可能是容量已满：${key}`)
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
  if (!localStorage.getItem(KEYS.courses)) seed()
  writeSettings({ schemaVersion: SCHEMA_VERSION })
}

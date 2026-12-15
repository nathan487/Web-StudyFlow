// 本地时区日期，YYYY-MM-DD（不能用 toISOString，晚上会差一天）
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function today(now: Date = new Date()): string {
  return toISODate(now)
}

// 展示用：空值给破折号
export function formatDate(value?: string | null): string {
  return value || '—'
}

// 只比日期，今天到期不算逾期
export function isOverdue(dueDate?: string | null, now: Date = new Date()): boolean {
  return !!dueDate && dueDate < toISODate(now)
}

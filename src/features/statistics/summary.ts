import dayjs from 'dayjs'
import type { Course, Note, StudyRecord, Task } from '@/types'

export interface CourseProgress {
  id?: string
  name: string
  done: number
  total: number
  notes: number
}

export function courseProgress(courses: Course[], tasks: Task[], notes: Note[]): CourseProgress[] {
  const groups = new Map<string, CourseProgress>()
  for (const { id, name } of courses) {
    groups.set(id, { id, name, done: 0, total: 0, notes: 0 })
  }

  // 未关联课程的笔记、失去课程引用的旧数据也要计入总数。
  const other = { name: '未分类', done: 0, total: 0, notes: 0 }
  for (const task of tasks) {
    const group = groups.get(task.courseId) ?? other
    group.total++
    if (task.status === 'done') group.done++
  }
  for (const note of notes) {
    const group = (note.courseId && groups.get(note.courseId)) || other
    group.notes++
  }

  const rows = Array.from(groups.values())
  if (other.total || other.notes) rows.push(other)
  return rows
}

// 以本地日历为准，含截止日。先生成完整日期序列，没记录的日期也显示 0。
export function dailyMinutes(records: StudyRecord[], endDate: string, days: 7 | 30) {
  const end = dayjs(endDate)
  const totals = new Map<string, number>()
  for (let offset = days - 1; offset >= 0; offset--) {
    totals.set(end.subtract(offset, 'day').format('YYYY-MM-DD'), 0)
  }
  for (const { date, durationMinutes } of records) {
    const current = totals.get(date)
    if (current !== undefined) totals.set(date, current + durationMinutes)
  }
  return Array.from(totals, ([date, minutes]) => ({ date, minutes }))
}

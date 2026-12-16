import { describe, expect, it } from 'vitest'
import { courseProgress, dailyMinutes } from '@/features/statistics/summary'
import type { Course, Note, StudyRecord, Task } from '@/types'

const timestamps = { createdAt: '2026-01-01', updatedAt: '2026-01-01' }
const courses: Course[] = [
  { id: 'web', name: 'Web 编程', ...timestamps },
  { id: 'db', name: '数据库系统', ...timestamps },
]
const note: Note = { id: 'n', title: '标题', content: '正文', tags: [], ...timestamps }
const task: Task = {
  id: 't',
  title: '任务',
  courseId: 'web',
  status: 'done',
  priority: 'high',
  ...timestamps,
}

describe('按课程汇总', () => {
  it('完成数、总数和笔记数按课程 ID 关联，保留空课程和未分类笔记', () => {
    const rows = courseProgress(
      courses,
      [task, { ...task, id: 't2', status: 'todo' }],
      [note, { ...note, id: 'n2', courseId: 'web' }],
    )
    expect(rows).toEqual([
      { id: 'web', name: 'Web 编程', done: 1, total: 2, notes: 1 },
      { id: 'db', name: '数据库系统', done: 0, total: 0, notes: 0 },
      { name: '未分类', done: 0, total: 0, notes: 1 },
    ])
  })

  it('课程引用失效时，不漏计任务或笔记', () => {
    expect(courseProgress([], [task], [{ ...note, courseId: 'missing' }])).toEqual([
      { name: '未分类', done: 1, total: 1, notes: 1 },
    ])
    expect(courseProgress([], [], [])).toEqual([])
  })
})

describe('按日汇总学习时长', () => {
  it('跨年含首尾，同一天累加，空白日期补零，范围之外不计入', () => {
    const records: StudyRecord[] = [
      { id: 'a', date: '2025-12-28', durationMinutes: 120 },
      { id: 'b', date: '2025-12-29', durationMinutes: 10, courseId: 'web' },
      { id: 'c', date: '2025-12-29', durationMinutes: 15 },
      { id: 'd', date: '2026-01-04', durationMinutes: 30 },
      { id: 'e', date: '2026-01-05', durationMinutes: 45 },
    ]
    expect(dailyMinutes(records, '2026-01-04', 7)).toEqual([
      { date: '2025-12-29', minutes: 25 },
      { date: '2025-12-30', minutes: 0 },
      { date: '2025-12-31', minutes: 0 },
      { date: '2026-01-01', minutes: 0 },
      { date: '2026-01-02', minutes: 0 },
      { date: '2026-01-03', minutes: 0 },
      { date: '2026-01-04', minutes: 30 },
    ])
  })

  it('30 天周期能正确跨过闰日', () => {
    const series = dailyMinutes([], '2024-03-01', 30)
    expect(series).toHaveLength(30)
    expect(series[0]).toEqual({ date: '2024-02-01', minutes: 0 })
    expect(series[28]).toEqual({ date: '2024-02-29', minutes: 0 })
  })
})

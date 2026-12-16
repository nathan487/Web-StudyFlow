import { describe, expect, it } from 'vitest'
import type { Note, Task } from '@/types'
import { filterNotes } from '@/utils/notes'
import { completionRate, summarize } from '@/utils/stats'
import { isOverdue } from '@/utils/date'
import { validateRecord } from '@/utils/validation'

const time = { createdAt: '2026-01-01', updatedAt: '2026-01-02' }
const todo: Task = {
  ...time,
  id: 'a',
  courseId: 'c1',
  title: '复习',
  priority: 'high',
  status: 'todo',
}
const done: Task = { ...todo, id: 'b', status: 'done' }
const notes: Note[] = [
  { ...time, id: 'n1', courseId: 'c1', title: 'CSS 布局', content: '使用 Flex', tags: ['复习'] },
  {
    ...time,
    id: 'n2',
    courseId: 'c2',
    title: '展示',
    content: '复习 CSS',
    tags: ['课堂'],
    updatedAt: '2026-01-03',
  },
  { ...time, id: 'n3', title: '随记', content: '考试安排', tags: [] },
]

describe('完成率和逾期', () => {
  it('任务为空时完成率为 0', () => expect(completionRate([])).toBe(0))
  it('全部完成', () => expect(completionRate([done])).toBe(1))
  it('部分完成', () =>
    expect(summarize([done, todo])).toEqual({ total: 2, done: 1, todo: 1, rate: 0.5 }))
  it.each([
    ['2026-01-01', true],
    ['2026-01-02', false],
    ['2026-01-03', false],
    [undefined, false],
  ] as const)('截止日 %s', (due, expected) => {
    expect(isOverdue(due, new Date(2026, 0, 2, 0, 1))).toBe(expected)
  })
})

describe('笔记筛选', () => {
  it('标题和正文匹配、忽略大小写和首尾空格、新笔记在前且不影响原数组', () => {
    expect(filterNotes(notes, { keyword: '  cSs  ' }).map((n) => n.id)).toEqual(['n2', 'n1'])
    expect(notes[0].id).toBe('n1')
  })
  it('可单独检索正文', () => expect(filterNotes(notes, { keyword: 'flex' })).toEqual([notes[0]]))
  it('空关键词返回全部', () => expect(filterNotes(notes, { keyword: '   ' })).toHaveLength(3))
  it('无匹配返回空数组', () => expect(filterNotes(notes, { keyword: '算法' })).toEqual([]))
  it('未分类可单独过滤', () => expect(filterNotes(notes, { courseId: '' })).toEqual([notes[2]]))
  it('多个条件同时生效', () => {
    expect(filterNotes(notes, { keyword: 'CSS', courseId: 'c1', tag: '复习' })).toEqual([notes[0]])
    expect(filterNotes(notes, { keyword: 'CSS', courseId: 'c1', tag: '课堂' })).toEqual([])
  })
})

describe('学习记录边界', () => {
  it.each([0, -1, 1.5, 1441, NaN, Infinity])('拒绝 %s 分钟', (durationMinutes) => {
    expect(() => validateRecord({ date: '2024-02-29', durationMinutes }, [])).toThrow(/整数分钟/)
  })
  it.each(['2025-02-29', '2026-2-1', '2026-04-31', '9999-01-01'])('拒绝日期 %s', (date) => {
    expect(() => validateRecord({ date, durationMinutes: 15 }, [])).toThrow(/日期/)
  })
  it.each([1, 1440])('允许 %s 分钟', (durationMinutes) => {
    expect(validateRecord({ date: '2024-02-29', durationMinutes }, []).durationMinutes).toBe(
      durationMinutes,
    )
  })
})

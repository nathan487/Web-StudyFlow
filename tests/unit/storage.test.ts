// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import * as api from '@/storage/mockApi'
import { KEYS, readJson } from '@/storage/storage'
import { useNotesStore } from '@/store/notesStore'
import { useRecordsStore } from '@/store/recordsStore'
import { useCoursesStore } from '@/store/coursesStore'
import { selectCompletionRate, selectTasksByCourse, useTasksStore } from '@/store/tasksStore'

const input = {
  title: '  函数  ',
  content: '返回值',
  tags: [' 课堂 ', '课堂', ''],
  courseId: 'c_web',
}

beforeEach(async () => {
  await api.resetData()
  await Promise.all([
    useNotesStore.getState().fetch(),
    useTasksStore.getState().fetch(),
    useRecordsStore.getState().fetch(),
    useCoursesStore.getState().fetch(),
  ])
})

it('订阅笔记状态的组件在保存成功后收到新内容', async () => {
  const { result, unmount } = renderHook(() => useNotesStore((s) => s.notes))
  expect(result.current).toEqual([])
  await act(async () => {
    await useNotesStore.getState().create(input)
  })
  expect(result.current[0].title).toBe('函数')
  expect(result.current).toEqual(await api.listNotes())
  unmount()
})

it('笔记创建、更新、搜索、删除与未找到', async () => {
  const note = await api.createNote(input)
  expect(note).toMatchObject({ title: '函数', tags: ['课堂'] })
  expect(await api.searchNotes('返回', 'c_web')).toEqual([note])
  expect(await api.searchNotes('函数', 'c_db')).toEqual([])
  const edited = await api.updateNote(note.id, { title: '参数', courseId: undefined })
  expect(edited.createdAt).toBe(note.createdAt)
  expect(edited.updatedAt > note.updatedAt).toBe(true)
  expect(await api.listNotes({ courseId: '' })).toEqual([edited])
  await api.deleteNote(note.id)
  expect(await api.listNotes()).toEqual([])
  await expect(api.updateNote(note.id, input)).rejects.toMatchObject({ code: 'NOT_FOUND' })
})

it('标题、正文和课程关联在写入前校验', async () => {
  for (const patch of [{ title: ' ' }, { content: '\n' }, { courseId: 'missing' }]) {
    await expect(api.createNote({ ...input, ...patch })).rejects.toMatchObject({
      code: 'VALIDATION',
    })
  }
  await expect(
    api.createRecord({ courseId: 'missing', durationMinutes: 1, date: '2025-01-01' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' })
  expect(await api.listNotes()).toEqual([])
})

it('撤销或确认课程级联，联动刷新选择器、笔记和历史分钟', async () => {
  await useNotesStore.getState().create(input)
  await useRecordsStore
    .getState()
    .create({ courseId: 'c_web', date: '2025-01-02', durationMinutes: 25 })
  expect(await api.countCourseDependents('c_web')).toEqual({ tasks: 1, notes: 1, records: 1 })
  const remove = useCoursesStore.getState().remove
  await expect(remove('c_web')).rejects.toMatchObject({ code: 'CONFLICT' })
  expect(await api.listNotes()).toHaveLength(1)
  expect(selectTasksByCourse('c_web')(useTasksStore.getState())).toHaveLength(1)
  expect(selectCompletionRate(useTasksStore.getState())).toBe(0.5)
  await remove('c_web', true)
  expect(useNotesStore.getState().notes).toEqual([])
  expect(selectTasksByCourse()(useTasksStore.getState())).toHaveLength(1)
  expect(selectCompletionRate(useTasksStore.getState())).toBe(1)
  expect(useRecordsStore.getState().records[0].courseId).toBeUndefined()
  expect((await api.listRecords())[0].durationMinutes).toBe(25)
  expect(await api.listNotes()).toEqual([])
})

it('任务关联失效和空标题会被拒绝，切换完成后统计更新', async () => {
  const task = { courseId: 'missing', title: '题目', priority: 'high', status: 'todo' } as const
  await expect(api.createTask(task)).rejects.toMatchObject({ code: 'VALIDATION' })
  await expect(api.updateTask('t_1', { courseId: 'missing' })).rejects.toMatchObject({
    code: 'VALIDATION',
  })
  await expect(api.updateTask('t_1', { title: '  ' })).rejects.toMatchObject({ code: 'VALIDATION' })
  await useTasksStore.getState().toggle('t_1')
  expect(selectCompletionRate(useTasksStore.getState())).toBe(1)
  await useTasksStore.getState().toggle('t_1')
  expect(selectCompletionRate(useTasksStore.getState())).toBe(0.5)
})

it('损坏的本地 JSON 不被当成空列表覆盖', async () => {
  localStorage.setItem(KEYS.notes, '{')
  expect(() => readJson(KEYS.notes, [])).toThrow(/无法读取/)
  await expect(api.createNote(input)).rejects.toMatchObject({ code: 'STORAGE' })
  expect(localStorage.getItem(KEYS.notes)).toBe('{')
})

it('写入异常不产生未保存的笔记', async () => {
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('quota')
  })
  try {
    await expect(useNotesStore.getState().create(input)).rejects.toMatchObject({ code: 'STORAGE' })
    expect(useNotesStore.getState().notes).toEqual([])
  } finally {
    spy.mockRestore()
  }
})

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearData,
  exportData,
  getSettings,
  importData,
  resetData,
  updateSettings,
  validateData,
} from '@/storage/backup'
import { KEYS, SCHEMA_VERSION } from '@/storage/storage'

const stamp = '2026-01-01T00:00:00.000Z'
const times = { createdAt: stamp, updatedAt: stamp }
const course = { id: 'c1', name: 'Web', ...times }
const task = { id: 't1', courseId: 'c1', title: '练习', priority: 'low', status: 'todo', ...times }
const note = { id: 'n1', courseId: 'c1', title: '复习', content: '样式', tags: ['CSS'], ...times }
const record = { id: 'r1', date: '2025-01-01', durationMinutes: 30 }
const data = {
  courses: [course],
  tasks: [task],
  notes: [note],
  records: [record],
  settings: { schemaVersion: SCHEMA_VERSION, theme: 'dark' },
}

describe('备份与设置', () => {
  beforeEach(async () => {
    await resetData()
    localStorage.setItem('other-app', '同一站点的其他应用数据')
  })
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.removeItem('other-app')
    for (const key of Object.values(KEYS)) localStorage.removeItem(key)
  })

  it('导入、导出、清空、重新导入及恢复示例均保留其他键', async () => {
    await importData(JSON.stringify(data))
    const backup = await exportData()
    expect(JSON.parse(backup)).toEqual(data)
    await clearData()
    const empty = {
      courses: [],
      tasks: [],
      notes: [],
      records: [],
      settings: { schemaVersion: SCHEMA_VERSION },
    }
    expect(JSON.parse(await exportData())).toEqual(empty)
    await importData(backup)
    expect(JSON.parse(await exportData())).toEqual(data)
    await resetData()
    const example = JSON.parse(await exportData())
    expect(example.courses.length).toBeGreaterThan(0)
    expect(example.notes).toEqual([])
    expect(example.settings).toEqual(empty.settings)
    expect(localStorage.getItem('other-app')).toBe('同一站点的其他应用数据')
  })

  it('只接受支持的主题并保留版本', async () => {
    await updateSettings({ theme: 'dark' })
    await updateSettings({})
    // @ts-expect-error 模拟来自不可信输入的非法主题
    await expect(updateSettings({ theme: 'blue' })).rejects.toMatchObject({ code: 'VALIDATION' })
    expect(await getSettings()).toEqual(data.settings)
  })

  it('仅本机旧数据允许解除失效课程关联，保留记录的日期和时长', async () => {
    const legacy = { ...data, records: [{ ...record, courseId: 'deleted' }] }
    await expect(importData(JSON.stringify(legacy))).rejects.toMatchObject({ code: 'VALIDATION' })
    validateData(legacy, true)
    expect(legacy.records).toEqual([record])
  })

  it.each([
    ['无效 JSON', '{'],
    ['不支持的版本', JSON.stringify({ ...data, settings: { schemaVersion: SCHEMA_VERSION + 1 } })],
    ['缺少整个列表', JSON.stringify({ ...data, records: undefined })],
    ['缺少必要字段', JSON.stringify({ ...data, notes: [{ ...note, content: undefined }] })],
    ['错误字段类型', JSON.stringify({ ...data, courses: [{ ...course, teacher: 1 }] })],
    ['空条目', JSON.stringify({ ...data, records: [null] })],
    ['非文本标签', JSON.stringify({ ...data, notes: [{ ...note, tags: [1] }] })],
    ['重复 ID', JSON.stringify({ ...data, tasks: [task, task] })],
    [
      '课程相对路径',
      JSON.stringify({ ...data, courses: [course, { ...course, name: '其他', id: '.' }] }),
    ],
    ['笔记上级路径', JSON.stringify({ ...data, notes: [{ ...note, id: '..' }] })],
    ['笔记路由保留字', JSON.stringify({ ...data, notes: [{ ...note, id: 'new' }] })],
    ['异常路径片段', JSON.stringify({ ...data, notes: [{ ...note, id: 'a%2Fb' }] })],
    ['失效课程引用', JSON.stringify({ ...data, courses: [] })],
    ['错误日期', JSON.stringify({ ...data, tasks: [{ ...task, dueDate: '2026-02-30' }] })],
    ['无效时长', JSON.stringify({ ...data, records: [{ ...record, durationMinutes: 0 }] })],
  ])('拒绝%s并保留原数据', async (_, json) => {
    const before = await exportData()
    await expect(importData(json)).rejects.toMatchObject({ code: 'VALIDATION' })
    expect(await exportData()).toEqual(before)
  })

  it('写入中途容量不足时恢复已更新的键', async () => {
    const before = await exportData()
    const setItem = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === KEYS.notes) throw new DOMException('容量已满', 'QuotaExceededError')
      setItem.call(this, key, value)
    })
    await expect(importData(JSON.stringify(data))).rejects.toMatchObject({ code: 'STORAGE' })
    expect(await exportData()).toEqual(before)
  })
})

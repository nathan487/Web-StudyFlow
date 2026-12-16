import { create } from 'zustand'
import type { Task, TaskInput } from '@/types'
import * as api from '@/storage/mockApi'
import { completionRate } from '@/utils/stats'

interface TasksState {
  tasks: Task[]
  loading: boolean
  error?: string
  fetch: () => Promise<void>
  create: (input: TaskInput) => Promise<Task>
  update: (id: string, patch: Partial<TaskInput>) => Promise<Task>
  toggle: (id: string) => Promise<void>
  remove: (id: string) => Promise<void>
}

// 任务列表状态：请求成功后再写回，页面共用这一份
export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  loading: false,
  error: undefined,

  fetch: async () => {
    set({ loading: true, error: undefined })
    try {
      set({ tasks: await api.listTasks(), loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
    }
  },

  create: async (input) => {
    const created = await api.createTask(input)
    set({ tasks: [...get().tasks, created] })
    return created
  },

  update: async (id, patch) => {
    const updated = await api.updateTask(id, patch)
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) })
    return updated
  },

  toggle: async (id) => {
    const updated = await api.toggleTask(id)
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) })
  },

  remove: async (id) => {
    await api.deleteTask(id)
    set({ tasks: get().tasks.filter((t) => t.id !== id) })
  },
}))

// 统计模块只读这两个选择器，不要直接改 tasks 数组
export const selectTasksByCourse = (courseId?: string) => (s: TasksState) =>
  courseId === undefined ? s.tasks : s.tasks.filter((t) => t.courseId === courseId)

export const selectCompletionRate = (s: TasksState) => completionRate(s.tasks)

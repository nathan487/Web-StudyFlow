import { create } from 'zustand'
import type { Course, CourseInput } from '@/types'
import * as api from '@/storage/mockApi'
import { useNotesStore } from './notesStore'
import { useTasksStore } from './tasksStore'
import { useRecordsStore } from './recordsStore'

interface CoursesState {
  courses: Course[]
  loading: boolean
  error?: string
  fetch: () => Promise<void>
  create: (input: CourseInput) => Promise<Course>
  update: (id: string, patch: Partial<CourseInput>) => Promise<Course>
  remove: (id: string, cascade?: boolean) => Promise<void>
}

// 课程列表状态：请求成功后再写回，页面共用这一份
export const useCoursesStore = create<CoursesState>((set, get) => ({
  courses: [],
  loading: false,
  error: undefined,

  fetch: async () => {
    set({ loading: true, error: undefined })
    try {
      set({ courses: await api.listCourses(), loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
    }
  },

  create: async (input) => {
    const created = await api.createCourse(input)
    set({ courses: [...get().courses, created] })
    return created
  },

  update: async (id, patch) => {
    const updated = await api.updateCourse(id, patch)
    set({ courses: get().courses.map((c) => (c.id === id ? updated : c)) })
    return updated
  },

  remove: async (id, cascade = false) => {
    await api.deleteCourse(id, cascade)
    set({ courses: get().courses.filter((c) => c.id !== id) })
    // 级联会修改其它集合，读取已落库的结果，避免继续显示旧关联。
    await Promise.all([
      useRecordsStore.getState().fetch(),
      ...(cascade ? [useTasksStore.getState().fetch(), useNotesStore.getState().fetch()] : []),
    ])
  },
}))

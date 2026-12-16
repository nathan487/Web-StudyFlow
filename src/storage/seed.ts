import type { Course, Task } from '@/types'
import { KEYS, writeJson } from './storage'

// 首次打开灌入的示例数据：两门课、两个任务
export function seedData(): void {
  const now = new Date().toISOString()

  const courses: Course[] = [
    {
      id: 'c_web',
      name: 'Web 编程',
      teacher: '蔡树彬',
      term: '2026 秋',
      color: '#1677ff',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'c_db',
      name: '数据库系统',
      term: '2026 秋',
      color: '#52c41a',
      createdAt: now,
      updatedAt: now,
    },
  ]

  const tasks: Task[] = [
    {
      id: 't_1',
      courseId: 'c_web',
      title: '完成课程管理模块',
      priority: 'high',
      status: 'todo',
      dueDate: '2026-12-20',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 't_2',
      courseId: 'c_db',
      title: '第三章习题',
      priority: 'medium',
      status: 'done',
      createdAt: now,
      updatedAt: now,
      completedAt: now,
    },
  ]

  writeJson(KEYS.courses, courses)
  writeJson(KEYS.tasks, tasks)
  writeJson(KEYS.notes, [])
  writeJson(KEYS.records, [])
}

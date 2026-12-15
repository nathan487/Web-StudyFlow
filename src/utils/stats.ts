import type { Task } from '@/types'

// 完成率 0—1，空集返回 0 而不是 NaN
export function completionRate(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  return tasks.filter((t) => t.status === 'done').length / tasks.length
}

export interface TaskSummary {
  total: number
  done: number
  todo: number
  rate: number
}

export function summarize(tasks: Task[]): TaskSummary {
  const done = tasks.filter((t) => t.status === 'done').length
  return { total: tasks.length, done, todo: tasks.length - done, rate: completionRate(tasks) }
}

// 按课程分组，供「课程任务分布」统计用
export function groupByCourse(tasks: Task[]): Record<string, Task[]> {
  return tasks.reduce<Record<string, Task[]>>((acc, task) => {
    ;(acc[task.courseId] ??= []).push(task)
    return acc
  }, {})
}

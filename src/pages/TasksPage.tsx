import { useEffect, useState } from 'react'
import { Alert, App, Button, Space, Typography } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Task, TaskInput } from '@/types'
import TaskFilters, { type TaskFilterValue } from '@/features/tasks/TaskFilters'
import TaskForm from '@/features/tasks/TaskForm'
import TaskTable from '@/features/tasks/TaskTable'
import { useCoursesStore } from '@/store/coursesStore'
import { useTasksStore } from '@/store/tasksStore'

// 任务管理：筛选、新建/编辑、完成状态切换、删除
export default function TasksPage() {
  const { message } = App.useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const tasks = useTasksStore((s) => s.tasks)
  const loading = useTasksStore((s) => s.loading)
  const error = useTasksStore((s) => s.error)
  const [filter, setFilter] = useState<TaskFilterValue>({})
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [actionError, setActionError] = useState<string>()

  useEffect(() => {
    useCoursesStore.getState().fetch()
    useTasksStore.getState().fetch()
  }, [])

  // ?new=1 打开弹窗后把参数清掉，保证再次点击快捷新增仍能重新打开
  useEffect(() => {
    if (new URLSearchParams(location.search).get('new') === '1') {
      setEditing(null)
      setFormOpen(true)
      navigate('/tasks', { replace: true })
    }
  }, [location.key, location.search, navigate])

  const filtered = tasks.filter(
    (t) =>
      (!filter.courseId || t.courseId === filter.courseId) &&
      (!filter.status || t.status === filter.status) &&
      (!filter.priority || t.priority === filter.priority),
  )

  const handleSubmit = async (input: TaskInput) => {
    setActionError(undefined)
    try {
      if (editing) await useTasksStore.getState().update(editing.id, input)
      else await useTasksStore.getState().create(input)
      setFormOpen(false)
      message.success(editing ? '任务已更新' : '任务已创建')
    } catch (err) {
      setActionError((err as Error).message)
    }
  }

  const run = async (fn: () => Promise<void>) => {
    setActionError(undefined)
    try {
      await fn()
    } catch (err) {
      setActionError((err as Error).message)
    }
  }

  return (
    <>
      <Space style={{ justifyContent: 'space-between', width: '100%', marginBottom: 12 }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          按课程、状态、优先级筛选；点状态框切换完成，点截止日期表头排序。
        </Typography.Paragraph>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          新建任务
        </Button>
      </Space>

      <div style={{ marginBottom: 16 }}>
        <TaskFilters value={filter} courses={courses} onChange={setFilter} />
      </div>

      {(actionError || error) && (
        <Alert
          type="error"
          showIcon
          message={actionError ?? error}
          style={{ marginBottom: 16 }}
          closable
        />
      )}

      <TaskTable
        tasks={filtered}
        courses={courses}
        loading={loading}
        onToggle={(task) => run(() => useTasksStore.getState().toggle(task.id))}
        onEdit={(task) => {
          setEditing(task)
          setFormOpen(true)
        }}
        onRemove={(task) => run(() => useTasksStore.getState().remove(task.id))}
      />

      <TaskForm
        open={formOpen}
        initial={editing}
        courses={courses}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
    </>
  )
}

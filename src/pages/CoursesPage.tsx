import { useEffect, useState } from 'react'
import { Alert, App, Button, Empty, Space, Typography } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import type { Course, CourseInput } from '@/types'
import CourseForm from '@/features/courses/CourseForm'
import CourseTable from '@/features/courses/CourseTable'
import { useCoursesStore } from '@/store/coursesStore'
import { useTasksStore } from '@/store/tasksStore'
import { countCourseDependents } from '@/storage/mockApi'

// 课程管理：列表、新建/编辑、删除前检查关联任务和笔记
export default function CoursesPage() {
  const { modal } = App.useApp()
  const courses = useCoursesStore((s) => s.courses)
  const loading = useCoursesStore((s) => s.loading)
  const error = useCoursesStore((s) => s.error)
  const tasks = useTasksStore((s) => s.tasks)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Course | null>(null)
  const [actionError, setActionError] = useState<string>()

  useEffect(() => {
    useCoursesStore.getState().fetch()
    useTasksStore.getState().fetch()
  }, [])

  const taskCounts = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.courseId] = (acc[t.courseId] ?? 0) + 1
    return acc
  }, {})

  const handleSubmit = async (input: CourseInput) => {
    setActionError(undefined)
    try {
      if (editing) await useCoursesStore.getState().update(editing.id, input)
      else await useCoursesStore.getState().create(input)
      setFormOpen(false)
    } catch (err) {
      setActionError((err as Error).message)
    }
  }

  const handleDelete = async (course: Course) => {
    setActionError(undefined)
    try {
      const deps = await countCourseDependents(course.id)
      if (deps.tasks + deps.notes === 0) {
        await useCoursesStore.getState().remove(course.id)
        return
      }
      modal.confirm({
        title: `「${course.name}」下还有关联数据`,
        content: `该课程下还有 ${deps.tasks} 个任务、${deps.notes} 篇笔记。删除课程会一并删除这些数据，且不可恢复。`,
        okText: '连同关联数据一并删除',
        okButtonProps: { danger: true },
        cancelText: '取消',
        onOk: async () => {
          await useCoursesStore.getState().remove(course.id, true)
          await useTasksStore.getState().fetch()
        },
      })
    } catch (err) {
      setActionError((err as Error).message)
    }
  }

  return (
    <>
      <Space style={{ justifyContent: 'space-between', width: '100%', marginBottom: 16 }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          课程名称、教师、学期，以及每门课的任务数。
        </Typography.Paragraph>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          新建课程
        </Button>
      </Space>

      {(actionError || error) && (
        <Alert type="error" showIcon message={actionError ?? error} style={{ marginBottom: 16 }} closable />
      )}

      {!loading && courses.length === 0 ? (
        <Empty description="还没有课程" />
      ) : (
        <CourseTable
          courses={courses}
          loading={loading}
          taskCounts={taskCounts}
          onEdit={(course) => {
            setEditing(course)
            setFormOpen(true)
          }}
          onDelete={handleDelete}
        />
      )}

      <CourseForm open={formOpen} initial={editing} onCancel={() => setFormOpen(false)} onSubmit={handleSubmit} />
    </>
  )
}

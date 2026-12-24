import { useEffect, useState } from 'react'
import { Alert, Button, Empty, Skeleton, Space, Tag, Typography } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import type { Task, TaskInput } from '@/types'
import TaskForm from '@/features/tasks/TaskForm'
import TaskTable from '@/features/tasks/TaskTable'
import { useCoursesStore } from '@/store/coursesStore'
import { useTasksStore } from '@/store/tasksStore'

// 课程详情：课程基本信息 + 该课程下的任务；笔记区等笔记模块接入后补上
export default function CourseDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const tasks = useTasksStore((s) => s.tasks)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string>()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)

  useEffect(() => {
    Promise.all([useCoursesStore.getState().fetch(), useTasksStore.getState().fetch()]).then(() => setReady(true))
  }, [])

  const course = courses.find((c) => c.id === id)
  const courseTasks = tasks.filter((t) => t.courseId === id)

  const handleToggle = async (task: Task) => {
    try {
      await useTasksStore.getState().toggle(task.id)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const handleSubmit = async (input: TaskInput) => {
    try {
      if (editing) await useTasksStore.getState().update(editing.id, input)
      else await useTasksStore.getState().create(input)
      setFormOpen(false)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const handleRemove = async (task: Task) => {
    try {
      await useTasksStore.getState().remove(task.id)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (!ready) return <Skeleton active />

  if (!course) {
    return (
      <Empty description="课程不存在或已被删除">
        <Button type="primary" onClick={() => navigate('/courses')}>
          返回课程列表
        </Button>
      </Empty>
    )
  }

  return (
    <>
      <Button type="link" icon={<ArrowLeftOutlined />} style={{ paddingLeft: 0 }} onClick={() => navigate('/courses')}>
        返回课程列表
      </Button>

      <Space direction="vertical" size={8} style={{ marginBottom: 24 }}>
        <Space>
          <span style={{ width: 12, height: 12, borderRadius: '50%', display: 'inline-block', background: course.color ?? '#bfbfbf' }} />
          <Typography.Title level={4} style={{ margin: 0 }}>
            {course.name}
          </Typography.Title>
        </Space>
        <Space wrap>
          {course.teacher && <Tag>教师：{course.teacher}</Tag>}
          {course.term && <Tag>学期：{course.term}</Tag>}
          <Tag>任务：{courseTasks.length}</Tag>
        </Space>
        {course.description && <Typography.Paragraph type="secondary">{course.description}</Typography.Paragraph>}
      </Space>

      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} closable />}

      <Space style={{ justifyContent: 'space-between', width: '100%', marginBottom: 12 }}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          关联任务
        </Typography.Title>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          新建任务
        </Button>
      </Space>

      <TaskTable
        tasks={courseTasks}
        courses={courses}
        showCourse={false}
        onToggle={handleToggle}
        onEdit={(task) => {
          setEditing(task)
          setFormOpen(true)
        }}
        onRemove={handleRemove}
      />

      <div style={{ marginTop: 24 }}>
        <Typography.Title level={5} style={{ margin: '0 0 12px' }}>
          关联笔记
        </Typography.Title>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="笔记模块接入后在这里展示" />
      </div>

      <TaskForm open={formOpen} initial={editing} courses={courses} onCancel={() => setFormOpen(false)} onSubmit={handleSubmit} />
    </>
  )
}

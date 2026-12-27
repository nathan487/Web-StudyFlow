import { useEffect, useState } from 'react'
import { Alert, Button, Empty, Skeleton, Space, Tag, Typography } from 'antd'
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import type { Task, TaskInput } from '@/types'
import NoteData from '@/features/notes/NoteData'
import NoteList from '@/features/notes/NoteList'
import TaskForm from '@/features/tasks/TaskForm'
import TaskTable from '@/features/tasks/TaskTable'
import { filterNotes } from '@/utils/notes'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { useTasksStore } from '@/store/tasksStore'
import '@/features/notes/course-notes.css'

// 详情页内容：NoteData 保证课程和笔记已加载，这里只管任务
function CourseDetailContent() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const allNotes = useNotesStore((s) => s.notes)
  const tasks = useTasksStore((s) => s.tasks)
  const tasksLoading = useTasksStore((s) => s.loading)
  const [tasksReady, setTasksReady] = useState(false)
  const [error, setError] = useState<string>()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)

  useEffect(() => {
    useTasksStore
      .getState()
      .fetch()
      .then(() => setTasksReady(true))
  }, [])

  const course = courses.find((c) => c.id === id)
  const courseTasks = tasks.filter((t) => t.courseId === id)
  const notes = filterNotes(allNotes, { courseId: id })

  const newNote = () => {
    const params = new URLSearchParams({ courseId: id, fromCourse: id })
    navigate('/notes/new?' + params)
  }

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
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        style={{ paddingLeft: 0 }}
        onClick={() => navigate('/courses')}
      >
        返回课程列表
      </Button>

      <Space style={{ justifyContent: 'space-between', width: '100%', marginBottom: 8 }}>
        <Space>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              display: 'inline-block',
              background: course.color ?? '#bfbfbf',
            }}
          />
          <Typography.Title level={4} style={{ margin: 0 }}>
            {course.name}
          </Typography.Title>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={newNote}>
          新建笔记
        </Button>
      </Space>

      <Space wrap style={{ marginBottom: 8 }}>
        {course.teacher && <Tag>教师：{course.teacher}</Tag>}
        {course.term && <Tag>学期：{course.term}</Tag>}
        <Tag>任务：{courseTasks.length}</Tag>
        <Tag>笔记：{notes.length}</Tag>
      </Space>
      {course.description && (
        <Typography.Paragraph type="secondary">{course.description}</Typography.Paragraph>
      )}

      {error && (
        <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} closable />
      )}

      <Space style={{ justifyContent: 'space-between', width: '100%', margin: '16px 0 12px' }}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          关联笔记
        </Typography.Title>
      </Space>
      {notes.length ? (
        <NoteList notes={notes} courses={courses} fromCourse={course.id} />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="还没有这门课的笔记">
          <Button onClick={newNote}>写第一篇笔记</Button>
        </Empty>
      )}

      <Space style={{ justifyContent: 'space-between', width: '100%', margin: '24px 0 12px' }}>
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
      {!tasksReady ? (
        <Skeleton active />
      ) : (
        <TaskTable
          tasks={courseTasks}
          courses={courses}
          loading={tasksLoading}
          showCourse={false}
          onToggle={handleToggle}
          onEdit={(task) => {
            setEditing(task)
            setFormOpen(true)
          }}
          onRemove={handleRemove}
        />
      )}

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

// 课程详情页：课程信息 + 关联笔记 + 关联任务
export default function CourseDetailPage() {
  return (
    <NoteData>
      <CourseDetailContent />
    </NoteData>
  )
}

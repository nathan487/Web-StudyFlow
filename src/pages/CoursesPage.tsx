import { useEffect, useState } from 'react'
import { Alert, App, Button, Empty, Input, Select, Space, Typography } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { PlusOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { Course, CourseInput } from '@/types'
import CourseForm from '@/features/courses/CourseForm'
import CourseTable from '@/features/courses/CourseTable'
import NoteData from '@/features/notes/NoteData'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { useTasksStore } from '@/store/tasksStore'
import { countCourseDependents } from '@/storage/mockApi'
import '@/features/notes/course-notes.css'

// 课程管理：列表、新建/编辑、删除前检查关联任务和笔记
export default function CoursesPage() {
  const { modal, message } = App.useApp()
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const loading = useCoursesStore((s) => s.loading)
  const error = useCoursesStore((s) => s.error)
  const tasks = useTasksStore((s) => s.tasks)
  const notes = useNotesStore((s) => s.notes)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Course | null>(null)
  const [actionError, setActionError] = useState<string>()
  const [keyword, setKeyword] = useState('')
  const [term, setTerm] = useState<string>()

  useEffect(() => {
    useTasksStore.getState().fetch()
  }, [])

  const countBy = <T extends { courseId?: string }>(items: T[]) =>
    items.reduce<Record<string, number>>((acc, item) => {
      if (item.courseId) acc[item.courseId] = (acc[item.courseId] ?? 0) + 1
      return acc
    }, {})

  const taskCounts = countBy(tasks)
  const noteCounts = countBy(notes)
  const terms = Array.from(new Set(courses.map((c) => c.term).filter((t): t is string => !!t)))
  const kw = keyword.trim().toLowerCase()
  const visible = courses.filter(
    (c) =>
      (!term || c.term === term) &&
      (!kw || [c.name, c.teacher, c.description].some((v) => v?.toLowerCase().includes(kw))),
  )

  const handleSubmit = async (input: CourseInput) => {
    setActionError(undefined)
    try {
      if (editing) {
        await useCoursesStore.getState().update(editing.id, input)
        setFormOpen(false)
        message.success('课程已更新')
      } else {
        const created = await useCoursesStore.getState().create(input)
        setFormOpen(false)
        message.success('课程已创建')
        navigate(`/courses/${encodeURIComponent(created.id)}`)
      }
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
    <NoteData>
      <Space style={{ justifyContent: 'space-between', width: '100%', marginBottom: 16 }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          课程名称、教师、学期，以及每门课的任务数和笔记数。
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
        <Alert
          type="error"
          showIcon
          message={actionError ?? error}
          style={{ marginBottom: 16 }}
          closable
        />
      )}

      <Space wrap style={{ marginBottom: 16 }}>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="按课程名、教师或简介搜索"
          style={{ width: 240 }}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <Select
          allowClear
          placeholder="全部学期"
          style={{ width: 150 }}
          value={term}
          options={terms.map((t) => ({ value: t, label: t }))}
          onChange={(v?: string) => setTerm(v)}
        />
      </Space>

      {!loading && courses.length === 0 ? (
        <Empty description="还没有课程" />
      ) : (
        <CourseTable
          courses={visible}
          loading={loading}
          taskCounts={taskCounts}
          noteCounts={noteCounts}
          onEdit={(course) => {
            setEditing(course)
            setFormOpen(true)
          }}
          onDelete={handleDelete}
        />
      )}

      <CourseForm
        open={formOpen}
        initial={editing}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
    </NoteData>
  )
}

import { App, Button } from 'antd'
import { ClockCircleOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { useNotesStore } from '@/store/notesStore'
import type { Course, Note } from '@/types'
import './notes.css'

interface Props {
  notes: Note[]
  courses: Course[]
  fromCourse?: string
}

const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

export default function NoteList({ notes, courses, fromCourse }: Props) {
  const remove = useNotesStore((s) => s.remove)
  const { modal, message } = App.useApp()
  const courseMap = new Map(courses.map((course) => [course.id, course]))
  const query = fromCourse ? `?fromCourse=${encodeURIComponent(fromCourse)}` : ''

  function confirmDelete(note: Note) {
    modal.confirm({
      title: '删除这篇笔记？',
      content: `《${note.title}》将从笔记列表和课程详情中移除，删除后无法恢复。`,
      okText: '确认删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      autoFocusButton: 'cancel',
      onOk: async () => {
        try {
          await remove(note.id)
          message.success('笔记已删除')
        } catch (error) {
          message.error((error as Error).message)
        }
      },
    })
  }

  return (
    <div className="note-grid">
      {notes.map((note) => {
        const course = note.courseId ? courseMap.get(note.courseId) : undefined
        const url = `/notes/${encodeURIComponent(note.id)}${query}`
        return (
          <article className="note-card" key={note.id}>
            <div className="note-card-top">
              <span className="note-dot" style={{ backgroundColor: course?.color }} />
              {course ? (
                <Link to={`/courses/${encodeURIComponent(course.id)}`}>{course.name}</Link>
              ) : (
                <span>未分类</span>
              )}
              <Button
                type="text"
                icon={<DeleteOutlined />}
                aria-label={`删除笔记《${note.title}》`}
                onClick={() => confirmDelete(note)}
              />
            </div>
            <h2>
              <Link to={url}>{note.title}</Link>
            </h2>
            <p>{note.content}</p>
            <div className="note-tags">
              {note.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
            <footer>
              <ClockCircleOutlined />
              <time dateTime={note.updatedAt} title="上次更新">
                {dateFormat.format(new Date(note.updatedAt))}
              </time>
              <Link to={url}>
                <EditOutlined /> 编辑
              </Link>
            </footer>
          </article>
        )
      })}
    </div>
  )
}

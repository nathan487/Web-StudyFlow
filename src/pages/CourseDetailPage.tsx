import { useEffect } from 'react'
import { Alert, Button, Empty, Tag } from 'antd'
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import NoteData from '@/features/notes/NoteData'
import NoteList from '@/features/notes/NoteList'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { useTasksStore, selectTasksByCourse } from '@/store/tasksStore'
import { filterNotes } from '@/utils/notes'
import '@/features/notes/course-notes.css'

export default function CourseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const course = courses.find((item) => item.id === id)
  const notes = filterNotes(
    useNotesStore((s) => s.notes),
    { courseId: id },
  )
  const tasks = useTasksStore(useShallow(selectTasksByCourse(id)))
  const fetchTasks = useTasksStore((s) => s.fetch)
  const error = useTasksStore((s) => s.error)
  useEffect(() => {
    void fetchTasks()
  }, [fetchTasks])

  function newNote() {
    if (!id) return
    const params = new URLSearchParams({ courseId: id, fromCourse: id })
    navigate('/notes/new?' + params)
  }

  return (
    <NoteData>
      <Link to="/courses">
        <ArrowLeftOutlined /> 返回课程列表
      </Link>
      {!course ? (
        <Alert showIcon type="warning" message="课程不存在或已被删除" />
      ) : (
        <>
          <div className="course-heading">
            <div>
              <h1>{course.name}</h1>
              <span>{[course.term, course.teacher].filter(Boolean).join('　')}</span>
            </div>
            <Button type="primary" size="large" icon={<PlusOutlined />} onClick={newNote}>
              新建笔记
            </Button>
          </div>
          {course.description && <p className="course-description">{course.description}</p>}
          <h2 className="course-label">课程笔记（{notes.length}）</h2>
          {notes.length ? (
            <NoteList notes={notes} courses={courses} fromCourse={course.id} />
          ) : (
            <div className="course-panel">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="还没有这门课的笔记">
                <Button onClick={newNote}>写第一篇笔记</Button>
              </Empty>
            </div>
          )}
          <h2 className="course-label">关联任务（{tasks.length}）</h2>
          {error ? (
            <Alert
              message={error}
              type="error"
              action={<Button onClick={fetchTasks}>重试</Button>}
            />
          ) : (
            <div className="course-panel">
              {!tasks.length && '这门课还没有任务'}
              {tasks.map((task) => (
                <details key={task.id}>
                  <summary>
                    <Tag color={task.status === 'done' ? 'green' : 'blue'}>
                      {task.status === 'done' ? '已完成' : '未完成'}
                    </Tag>
                    {task.title}
                  </summary>
                  {task.description && <p>{task.description}</p>}
                  <span>{task.dueDate ? '截止日期 ' + task.dueDate : '未设置截止日期'}</span>
                </details>
              ))}
            </div>
          )}
        </>
      )}
    </NoteData>
  )
}

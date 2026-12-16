import { Alert, Button } from 'antd'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import NoteData from '@/features/notes/NoteData'
import NoteEditor from '@/features/notes/NoteEditor'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'

export default function NoteEditorPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const notes = useNotesStore((s) => s.notes)
  const courses = useCoursesStore((s) => s.courses)
  const note = notes.find((item) => item.id === id)
  const creating = !id || id === 'new'
  const from = courses.find((course) => course.id === params.get('fromCourse'))
  const preset = courses.find((course) => course.id === params.get('courseId'))

  return (
    <NoteData>
      {!creating && !note ? (
        <Alert
          type="warning"
          showIcon
          message="笔记不存在或已被删除"
          action={<Button onClick={() => navigate('/notes')}>返回笔记列表</Button>}
        />
      ) : (
        <NoteEditor
          key={creating ? `new:${preset?.id ?? ''}` : id}
          note={creating ? undefined : note}
          courses={courses}
          presetCourse={preset?.id}
          fromCourse={from?.id}
          tags={[...new Set(notes.flatMap((item) => item.tags))]}
        />
      )}
    </NoteData>
  )
}

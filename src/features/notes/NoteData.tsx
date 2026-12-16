import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Alert, Button, Skeleton } from 'antd'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import './notes.css'

// 等两份数据都读取完再显示表单，避免刷新编辑页时把已有笔记当成空白笔记。
export default function NoteData({ children }: { children: ReactNode }) {
  const fetchNotes = useNotesStore((s) => s.fetch)
  const fetchCourses = useCoursesStore((s) => s.fetch)
  const noteError = useNotesStore((s) => s.error)
  const courseError = useCoursesStore((s) => s.error)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    await Promise.all([fetchNotes(), fetchCourses()])
    setLoading(false)
  }, [fetchNotes, fetchCourses])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <Skeleton active paragraph={{ rows: 5 }} />
  if (noteError || courseError) {
    return (
      <Alert
        type="error"
        showIcon
        message="无法加载笔记或课程"
        description={noteError || courseError}
        action={<Button onClick={load}>重试</Button>}
      />
    )
  }
  return children
}

import { useState } from 'react'
import { Button, Input, Select } from 'antd'
import { BookOutlined, PlusOutlined, SearchOutlined, TagOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import EmptyNotebook from '@/features/notes/EmptyNotebook'
import NoteData from '@/features/notes/NoteData'
import NoteList from '@/features/notes/NoteList'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { filterNotes } from '@/utils/notes'

export default function NotesPage() {
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const notes = useNotesStore((s) => s.notes)
  const [keyword, setKeyword] = useState('')
  const [courseId, setCourseId] = useState<string>()
  const [tag, setTag] = useState<string>()
  const tags = [...new Set(notes.flatMap((note) => note.tags))]
  const visible = filterNotes(notes, { keyword, courseId, tag })
  const filtered = Boolean(keyword.trim() || courseId !== undefined || tag)

  function clearFilters() {
    setKeyword('')
    setCourseId(undefined)
    setTag(undefined)
  }

  function createNote() {
    navigate(courseId ? `/notes/new?courseId=${encodeURIComponent(courseId)}` : '/notes/new')
  }

  return (
    <NoteData>
      <div className="notes-heading">
        <h1>我的笔记</h1>
        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={createNote}>
          新建笔记
        </Button>
      </div>
      <div className="note-filters">
        <Input
          size="large"
          allowClear
          aria-label="搜索标题或正文"
          placeholder="搜索标题或正文"
          prefix={<SearchOutlined />}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
        <Select
          size="large"
          allowClear
          aria-label="按课程筛选"
          prefix={<BookOutlined />}
          placeholder="全部课程"
          value={courseId}
          onChange={setCourseId}
          options={[
            ...courses.map((course) => ({ label: course.name, value: course.id })),
            { label: '未分类', value: '' },
          ]}
        />
        <Select
          size="large"
          allowClear
          aria-label="按标签筛选"
          prefix={<TagOutlined />}
          placeholder="全部标签"
          notFoundContent="暂无标签"
          value={tag}
          onChange={setTag}
          options={tags.map((value) => ({ label: value, value }))}
        />
      </div>
      <div className="note-result-summary">
        <span aria-live="polite">
          {filtered ? '找到' : '共'} {visible.length} 篇笔记
          {visible.length > 1 && '，最近更新的排在前面'}
        </span>
        {filtered && (
          <Button type="link" size="small" onClick={clearFilters}>
            清空筛选
          </Button>
        )}
      </div>
      {visible.length ? (
        <NoteList notes={visible} courses={courses} />
      ) : (
        <div className="notes-empty">
          <EmptyNotebook />
          <h2>{filtered ? '没有找到匹配的笔记' : '还没有笔记'}</h2>
          <p>
            {filtered
              ? '试试其他关键词，或清空课程和标签筛选。'
              : '记下课堂重点和复习思路，之后可以按课程、标签或关键词查找。'}
          </p>
          {!filtered && <Button onClick={createNote}>写第一篇笔记</Button>}
        </div>
      )}
    </NoteData>
  )
}

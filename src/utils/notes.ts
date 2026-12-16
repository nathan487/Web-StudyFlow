import type { Note } from '@/types'

export interface NoteFilter {
  keyword?: string
  courseId?: string
  tag?: string
}

// 搜索框和 Mock API 共用同一条规则。空字符串代表未分类，undefined 代表所有课程。
export function filterNotes(notes: Note[], filter: NoteFilter = {}): Note[] {
  const keyword = filter.keyword?.trim().toLowerCase() ?? ''
  return notes
    .filter((note) => {
      if (filter.courseId !== undefined && (note.courseId ?? '') !== filter.courseId) return false
      if (filter.tag && !note.tags.includes(filter.tag)) return false
      return (
        !keyword ||
        note.title.toLowerCase().includes(keyword) ||
        note.content.toLowerCase().includes(keyword)
      )
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

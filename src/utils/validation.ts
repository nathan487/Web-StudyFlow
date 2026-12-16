import { ApiError, type Course, type NoteInput, type StudyRecordInput } from '@/types'
import { today, toISODate } from '@/utils/date'

function checkCourse(courseId: string | undefined, courses: Course[]) {
  if (courseId !== undefined && !courses.some((course) => course.id === courseId)) {
    throw new ApiError('VALIDATION', '关联课程不存在，请重新选择')
  }
}

export function validateNote(input: NoteInput, courses: Course[]): NoteInput {
  const { title, content, courseId, tags } = input
  if (typeof title !== 'string' || !title.trim()) throw new ApiError('VALIDATION', '请输入笔记标题')
  if (typeof content !== 'string' || !content.trim())
    throw new ApiError('VALIDATION', '请输入笔记正文')
  if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string')) {
    throw new ApiError('VALIDATION', '笔记标签应为文本列表')
  }
  checkCourse(courseId, courses)
  return {
    title: title.trim(),
    content,
    courseId,
    tags: [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))],
  }
}

export function validateRecord(input: StudyRecordInput, courses: Course[]): StudyRecordInput {
  const { courseId, date, durationMinutes, description } = input
  checkCourse(courseId, courses)
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    toISODate(new Date(date + 'T00:00:00')) !== date ||
    date > today()
  ) {
    throw new ApiError('VALIDATION', '请填写真实的学习日期，不能晚于今天')
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440) {
    throw new ApiError('VALIDATION', '学习时长须为 1 至 1440 之间的整数分钟')
  }
  if (description !== undefined && typeof description !== 'string') {
    throw new ApiError('VALIDATION', '备注应为文本')
  }
  return { courseId, date, durationMinutes, description: description?.trim() || undefined }
}

import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Skeleton } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { CourseOverview, TaskOverview } from '@/features/statistics/Overview'
import { RecordForm, RecordList } from '@/features/statistics/StudyRecords'
import StudyTrend from '@/features/statistics/StudyTrend'
import { courseProgress } from '@/features/statistics/summary'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { useRecordsStore } from '@/store/recordsStore'
import { selectCompletionRate, selectTasksByCourse, useTasksStore } from '@/store/tasksStore'
import { today } from '@/utils/date'
import '@/features/statistics/statistics.css'

export default function StatisticsPage() {
  const { courses, fetch: fetchCourses, error: courseError } = useCoursesStore()
  const { notes, fetch: fetchNotes, error: noteError } = useNotesStore()
  const { records, fetch: fetchRecords, error: recordError } = useRecordsStore()
  const tasks = useTasksStore(selectTasksByCourse())
  const rate = useTasksStore(selectCompletionRate)
  const fetchTasks = useTasksStore((s) => s.fetch)
  const taskError = useTasksStore((s) => s.error)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [days, setDays] = useState<7 | 30>(7)
  const [endDate, setEndDate] = useState(today)

  const load = useCallback(async () => {
    setLoading(true)
    await Promise.all([fetchCourses(), fetchTasks(), fetchNotes(), fetchRecords()])
    setLoading(false)
  }, [fetchCourses, fetchTasks, fetchNotes, fetchRecords])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />
  const error = courseError || taskError || noteError || recordError
  if (error) {
    return (
      <Alert
        type="error"
        showIcon
        message="无法加载学习统计"
        description={error}
        action={<Button onClick={load}>重试</Button>}
      />
    )
  }

  const rows = courseProgress(courses, tasks, notes)
  const done = rows.reduce((sum, row) => sum + row.done, 0)
  function showSavedRecord(date: string) {
    setCreating(false)
    // 补记较早的学习时长时，切换到包含它的日期范围。
    if (date > endDate || dayjs(endDate).diff(date, 'day') >= days) setEndDate(date)
  }

  return (
    <div className="stats-page">
      <div className="stats-title">
        <h1>学习概览</h1>
        <Button
          size="large"
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreating(true)}
        >
          记录学习
        </Button>
      </div>
      <TaskOverview total={tasks.length} done={done} rate={rate} />
      <div className="stats-panels">
        <StudyTrend
          records={records}
          days={days}
          endDate={endDate}
          onDaysChange={setDays}
          onEndChange={setEndDate}
        />
        <CourseOverview rows={rows} noteCount={notes.length} />
      </div>
      <RecordList courses={courses} records={records} onCreate={() => setCreating(true)} />
      {creating && (
        <RecordForm
          courses={courses}
          onClose={() => setCreating(false)}
          onSaved={showSavedRecord}
        />
      )}
    </div>
  )
}

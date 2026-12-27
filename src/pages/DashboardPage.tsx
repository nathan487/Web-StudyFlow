import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  List,
  Row,
  Skeleton,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { Task } from '@/types'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { useRecordsStore } from '@/store/recordsStore'
import { useTasksStore } from '@/store/tasksStore'
import { isOverdue, today } from '@/utils/date'
import { completionRate } from '@/utils/stats'

const PRIORITY: Record<Task['priority'], { label: string; color: string }> = {
  high: { label: '高', color: 'red' },
  medium: { label: '中', color: 'orange' },
  low: { label: '低', color: 'blue' },
}

// 仪表盘：任务概览、今日学习时长、近期截止任务和快捷入口
export default function DashboardPage() {
  const navigate = useNavigate()
  const courses = useCoursesStore((s) => s.courses)
  const tasks = useTasksStore((s) => s.tasks)
  const notes = useNotesStore((s) => s.notes)
  const records = useRecordsStore((s) => s.records)
  const courseError = useCoursesStore((s) => s.error)
  const taskError = useTasksStore((s) => s.error)
  const noteError = useNotesStore((s) => s.error)
  const recordError = useRecordsStore((s) => s.error)
  const error = courseError ?? taskError ?? noteError ?? recordError
  const [ready, setReady] = useState(false)

  useEffect(() => {
    Promise.all([
      useCoursesStore.getState().fetch(),
      useTasksStore.getState().fetch(),
      useNotesStore.getState().fetch(),
      useRecordsStore.getState().fetch(),
    ]).then(() => setReady(true))
  }, [])

  if (!ready) return <Skeleton active />
  if (error) return <Alert type="error" showIcon message="无法加载数据" description={error} />

  const done = tasks.filter((t) => t.status === 'done').length
  const todo = tasks.length - done
  const todayMinutes = records
    .filter((r) => r.date === today())
    .reduce((sum, r) => sum + r.durationMinutes, 0)

  const upcoming = tasks
    .filter((t) => t.status === 'todo' && t.dueDate)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
    .slice(0, 5)

  const courseName = (id: string) => courses.find((c) => c.id === id)?.name ?? '未知课程'

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Space style={{ justifyContent: 'space-between', width: '100%' }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          今日学习时长 {todayMinutes} 分钟 · 笔记 {notes.length} 篇
        </Typography.Paragraph>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/tasks?new=1')}>
            新建任务
          </Button>
          <Button onClick={() => navigate('/notes/new')}>新建笔记</Button>
        </Space>
      </Space>

      <Row gutter={16}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="待办任务" value={todo} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="已完成" value={done} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="完成率"
              value={completionRate(tasks) * 100}
              precision={0}
              suffix="%"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="今日学习" value={todayMinutes} suffix="分钟" />
          </Card>
        </Col>
      </Row>

      <Card size="small" title="近期截止任务">
        {upcoming.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="没有待办的截止任务" />
        ) : (
          <List
            size="small"
            dataSource={upcoming}
            renderItem={(task) => (
              <List.Item
                actions={[
                  <Tag key="priority" color={PRIORITY[task.priority].color}>
                    {PRIORITY[task.priority].label}
                  </Tag>,
                ]}
              >
                <Space wrap>
                  <span>{task.title}</span>
                  <Typography.Text type="secondary">{courseName(task.courseId)}</Typography.Text>
                  <Typography.Text
                    type={task.dueDate && isOverdue(task.dueDate) ? 'danger' : 'secondary'}
                  >
                    {task.dueDate}
                  </Typography.Text>
                  {task.dueDate && isOverdue(task.dueDate) && <Tag color="red">逾期</Tag>}
                </Space>
              </List.Item>
            )}
          />
        )}
      </Card>
    </Space>
  )
}

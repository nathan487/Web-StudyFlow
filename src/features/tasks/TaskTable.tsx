import { Button, Checkbox, Popconfirm, Space, Table, Tag } from 'antd'
import type { Course, Task } from '@/types'
import { formatDate, isOverdue } from '@/utils/date'

const PRIORITY: Record<Task['priority'], { label: string; color: string }> = {
  high: { label: '高', color: 'red' },
  medium: { label: '中', color: 'orange' },
  low: { label: '低', color: 'blue' },
}

interface Props {
  tasks: Task[]
  courses: Course[]
  loading?: boolean
  showCourse?: boolean
  onToggle: (task: Task) => void
  onEdit?: (task: Task) => void
  onRemove?: (task: Task) => void
}

// 任务表格：勾选切换完成状态，截止日期过期标红
export default function TaskTable({
  tasks,
  courses,
  loading,
  showCourse = true,
  onToggle,
  onEdit,
  onRemove,
}: Props) {
  const courseName = (id: string) => courses.find((c) => c.id === id)?.name ?? '未知课程'

  return (
    <Table<Task>
      rowKey="id"
      loading={loading}
      dataSource={tasks}
      pagination={{ pageSize: 10, hideOnSinglePage: true }}
      locale={{ emptyText: '没有符合条件的任务' }}
      columns={[
        {
          title: '状态',
          key: 'status',
          width: 60,
          render: (_, task) => (
            <Checkbox
              checked={task.status === 'done'}
              onChange={() => onToggle(task)}
              aria-label="切换完成状态"
            />
          ),
        },
        {
          title: '标题',
          dataIndex: 'title',
          render: (title: string, task) => (
            <span
              style={{
                textDecoration: task.status === 'done' ? 'line-through' : undefined,
                color: task.status === 'done' ? '#999' : undefined,
              }}
            >
              {title}
            </span>
          ),
        },
        ...(showCourse
          ? [
              {
                title: '课程',
                key: 'course',
                render: (_: unknown, task: Task) => courseName(task.courseId),
              },
            ]
          : []),
        {
          title: '截止日期',
          dataIndex: 'dueDate',
          sorter: (a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'),
          render: (dueDate: string | undefined, task) =>
            dueDate ? (
              <Space size={4}>
                <span>{formatDate(dueDate)}</span>
                {task.status !== 'done' && isOverdue(dueDate) && <Tag color="red">逾期</Tag>}
              </Space>
            ) : (
              '—'
            ),
        },
        {
          title: '优先级',
          dataIndex: 'priority',
          render: (p: Task['priority']) => <Tag color={PRIORITY[p].color}>{PRIORITY[p].label}</Tag>,
        },
        ...(onEdit || onRemove
          ? [
              {
                title: '操作',
                key: 'actions',
                width: 140,
                render: (_: unknown, task: Task) => (
                  <Space>
                    {onEdit && (
                      <Button type="link" size="small" onClick={() => onEdit(task)}>
                        编辑
                      </Button>
                    )}
                    {onRemove && (
                      <Popconfirm
                        title={`删除任务「${task.title}」？`}
                        okText="删除"
                        cancelText="取消"
                        onConfirm={() => onRemove(task)}
                      >
                        <Button type="link" size="small" danger>
                          删除
                        </Button>
                      </Popconfirm>
                    )}
                  </Space>
                ),
              },
            ]
          : []),
      ]}
    />
  )
}

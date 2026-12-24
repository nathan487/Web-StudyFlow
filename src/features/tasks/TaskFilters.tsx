import { Space, Select } from 'antd'
import type { Course, Task } from '@/types'

export interface TaskFilterValue {
  courseId?: string
  status?: Task['status']
  priority?: Task['priority']
}

interface Props {
  value: TaskFilterValue
  courses: Course[]
  onChange: (next: TaskFilterValue) => void
}

// 课程 / 状态 / 优先级三个筛选项
export default function TaskFilters({ value, courses, onChange }: Props) {
  return (
    <Space wrap>
      <Select
        allowClear
        placeholder="全部课程"
        style={{ width: 160 }}
        value={value.courseId}
        options={courses.map((c) => ({ value: c.id, label: c.name }))}
        onChange={(courseId) => onChange({ ...value, courseId })}
      />
      <Select
        allowClear
        placeholder="全部状态"
        style={{ width: 130 }}
        value={value.status}
        options={[
          { value: 'todo', label: '未完成' },
          { value: 'done', label: '已完成' },
        ]}
        onChange={(status) => onChange({ ...value, status })}
      />
      <Select
        allowClear
        placeholder="全部优先级"
        style={{ width: 130 }}
        value={value.priority}
        options={[
          { value: 'high', label: '高' },
          { value: 'medium', label: '中' },
          { value: 'low', label: '低' },
        ]}
        onChange={(priority) => onChange({ ...value, priority })}
      />
    </Space>
  )
}

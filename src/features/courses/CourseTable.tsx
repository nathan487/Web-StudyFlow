import { Button, Popconfirm, Space, Table, Tag } from 'antd'
import { Link } from 'react-router-dom'
import type { Course } from '@/types'

interface Props {
  courses: Course[]
  loading?: boolean
  taskCounts: Record<string, number>
  noteCounts: Record<string, number>
  onEdit: (course: Course) => void
  onDelete: (course: Course) => void
}

// 课程列表：名称可进详情，操作列给编辑和删除
export default function CourseTable({
  courses,
  loading,
  taskCounts,
  noteCounts,
  onEdit,
  onDelete,
}: Props) {
  return (
    <Table<Course>
      rowKey="id"
      loading={loading}
      dataSource={courses}
      pagination={{ pageSize: 8, hideOnSinglePage: true }}
      locale={{ emptyText: '还没有课程，点右上角新建一门' }}
      columns={[
        {
          title: '课程',
          dataIndex: 'name',
          render: (_, course) => (
            <Space>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  display: 'inline-block',
                  background: course.color ?? '#bfbfbf',
                }}
              />
              <Link to={`/courses/${encodeURIComponent(course.id)}`}>{course.name}</Link>
            </Space>
          ),
        },
        { title: '教师', dataIndex: 'teacher', render: (v?: string) => v || '—' },
        { title: '学期', dataIndex: 'term', render: (v?: string) => v || '—' },
        { title: '任务数', key: 'tasks', render: (_, c) => <Tag>{taskCounts[c.id] ?? 0}</Tag> },
        { title: '笔记数', key: 'notes', render: (_, c) => <Tag>{noteCounts[c.id] ?? 0}</Tag> },
        {
          title: '操作',
          key: 'actions',
          width: 150,
          render: (_, course) => (
            <Space>
              <Button type="link" size="small" onClick={() => onEdit(course)}>
                编辑
              </Button>
              <Popconfirm
                title={`删除课程「${course.name}」？`}
                okText="删除"
                cancelText="取消"
                onConfirm={() => onDelete(course)}
              >
                <Button type="link" size="small" danger>
                  删除
                </Button>
              </Popconfirm>
            </Space>
          ),
        },
      ]}
    />
  )
}

import { useState } from 'react'
import { App, Button, Empty, Form, Input, Modal } from 'antd'
import { BookOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import NoteData from '@/features/notes/NoteData'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import '@/features/notes/course-notes.css'

// 课程管理接入前的最小入口，沿用课程模块的创建方法和 ID。
export default function CoursesPage() {
  const courses = useCoursesStore((s) => s.courses)
  const create = useCoursesStore((s) => s.create)
  const notes = useNotesStore((s) => s.notes)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<{ name: string }>()
  const navigate = useNavigate()
  const { message } = App.useApp()

  async function addCourse({ name }: { name: string }) {
    setSaving(true)
    try {
      const course = await create({ name })
      message.success('课程已创建')
      navigate('/courses/' + encodeURIComponent(course.id))
    } catch (error) {
      form.setFields([{ name: 'name', errors: [(error as Error).message] }])
    } finally {
      setSaving(false)
    }
  }

  return (
    <NoteData>
      <div className="course-heading">
        <h1>我的课程</h1>
        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => setOpen(true)}>
          新建课程
        </Button>
      </div>
      <div className="course-grid">
        {courses.map((course) => (
          <Link
            className="course-tile"
            key={course.id}
            to={'/courses/' + encodeURIComponent(course.id)}
          >
            <BookOutlined style={{ color: course.color ?? '#3659cf' }} />
            <div>
              <h2>{course.name}</h2>
              <span>
                {[
                  course.term,
                  course.teacher,
                  notes.filter((n) => n.courseId === course.id).length + ' 篇笔记',
                ]
                  .filter(Boolean)
                  .join('　')}
              </span>
            </div>
            <RightOutlined />
          </Link>
        ))}
      </div>
      {!courses.length && <Empty description="还没有课程，点击「新建课程」开始记录笔记" />}
      <Modal
        title="新建课程"
        open={open}
        confirmLoading={saving}
        okText="创建课程"
        cancelText="取消"
        onOk={form.submit}
        onCancel={() => !saving && setOpen(false)}
        afterClose={() => form.resetFields()}
      >
        <Form form={form} layout="vertical" onFinish={addCourse} disabled={saving}>
          <Form.Item
            label="课程名称"
            name="name"
            rules={[{ required: true, whitespace: true, message: '请输入课程名称' }]}
          >
            <Input placeholder="例如，计算机网络" />
          </Form.Item>
        </Form>
      </Modal>
    </NoteData>
  )
}

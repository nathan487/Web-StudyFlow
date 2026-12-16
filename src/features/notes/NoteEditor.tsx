import { useRef, useState } from 'react'
import { App, Button, Form, Input, Modal, Select } from 'antd'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router-dom'
import { useNotesStore } from '@/store/notesStore'
import type { Course, Note, NoteInput } from '@/types'

interface Props {
  note?: Note
  courses: Course[]
  tags: string[]
  presetCourse?: string
  fromCourse?: string
}

export default function NoteEditor({ note, courses, tags, presetCourse, fromCourse }: Props) {
  const navigate = useNavigate()
  const back = fromCourse ? `/courses/${encodeURIComponent(fromCourse)}` : '/notes'
  const { message } = App.useApp()
  const create = useNotesStore((s) => s.create)
  const update = useNotesStore((s) => s.update)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const saved = useRef(false)
  const initial: NoteInput = {
    title: note?.title ?? '',
    content: note?.content ?? '',
    courseId: note ? note.courseId : presetCourse,
    tags: note?.tags ?? [],
  }

  function checkChanges(_: unknown, values: NoteInput) {
    setDirty(
      initial.title !== values.title ||
        initial.content !== values.content ||
        initial.courseId !== values.courseId ||
        JSON.stringify(initial.tags) !== JSON.stringify(values.tags),
    )
  }

  // 站内跳转和浏览器刷新走两种拦截机制。保存成功后的主动返回无需确认。
  const blocker = useBlocker(() => dirty && !saved.current)
  useBeforeUnload((event) => {
    if (dirty && !saved.current) {
      event.preventDefault()
      event.returnValue = true
    }
  })

  async function save(input: NoteInput) {
    setSaving(true)
    try {
      if (note) await update(note.id, input)
      else await create(input)
      saved.current = true
      message.success('笔记已保存')
      navigate(back, { replace: true })
    } catch (error) {
      message.error((error as Error).message)
      setSaving(false)
    }
  }

  return (
    <>
      <Form<NoteInput>
        className="note-editor"
        layout="vertical"
        initialValues={initial}
        onValuesChange={checkChanges}
        onFinish={save}
        disabled={saving}
        scrollToFirstError
      >
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(back)}>
          {fromCourse ? '返回课程详情' : '返回笔记列表'}
        </Button>
        <div className="notes-heading">
          <h1>{note ? '编辑笔记' : '新建笔记'}</h1>
          {dirty && <span role="status">有未保存的更改</span>}
          <Button
            type="primary"
            size="large"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={saving}
          >
            保存笔记
          </Button>
        </div>
        <div className="note-sheet">
          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, whitespace: true, message: '请输入笔记标题' }]}
          >
            <Input size="large" placeholder="给笔记起个标题" />
          </Form.Item>
          <div className="note-meta">
            <Form.Item name="courseId" label="所属课程">
              <Select
                size="large"
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="未分类"
                notFoundContent="暂无匹配课程"
                options={courses.map((course) => ({ label: course.name, value: course.id }))}
              />
            </Form.Item>
            <Form.Item name="tags" label="标签">
              <Select
                size="large"
                mode="tags"
                allowClear
                tokenSeparators={[',', '，']}
                placeholder="输入后按回车或逗号添加"
                options={tags.map((value) => ({ value }))}
              />
            </Form.Item>
          </div>
          <Form.Item
            name="content"
            label="正文"
            rules={[{ required: true, whitespace: true, message: '请输入笔记正文' }]}
          >
            <Input.TextArea
              size="large"
              placeholder="记录课堂重点、疑问和复习心得…"
              autoSize={{ minRows: 10, maxRows: 22 }}
              showCount
            />
          </Form.Item>
        </div>
      </Form>
      <Modal
        open={blocker.state === 'blocked' && !saving}
        title="放弃未保存的更改？"
        okText="放弃更改"
        okButtonProps={{ danger: true }}
        cancelText="继续编辑"
        onOk={blocker.proceed}
        onCancel={blocker.reset}
      >
        离开后，本次尚未保存的内容将丢失。
      </Modal>
    </>
  )
}

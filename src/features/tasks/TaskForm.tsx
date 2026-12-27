import { DatePicker, Form, Input, Modal, Select } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import type { Course, Task, TaskInput } from '@/types'

interface FormValues {
  title: string
  courseId: string
  dueDate?: Dayjs
  priority: TaskInput['priority']
  description?: string
}

interface Props {
  open: boolean
  initial?: Task | null
  courses: Course[]
  onCancel: () => void
  onSubmit: (input: TaskInput) => Promise<void>
}

// 新建/编辑任务共用同一个表单弹窗
export default function TaskForm({ open, initial, courses, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<FormValues>()

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      await onSubmit({
        title: values.title.trim(),
        courseId: values.courseId,
        dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : undefined,
        priority: values.priority,
        description: values.description,
        status: initial?.status ?? 'todo',
      })
    } catch {
      // 校验未通过时表单已显示错误，提交失败由外层 Alert 展示
    }
  }

  return (
    <Modal
      open={open}
      title={initial ? '编辑任务' : '新建任务'}
      okText="保存"
      cancelText="取消"
      onCancel={onCancel}
      onOk={handleOk}
      destroyOnHidden
    >
      <Form
        key={initial?.id ?? 'new'}
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={
          initial
            ? {
                title: initial.title,
                courseId: initial.courseId,
                dueDate: initial.dueDate ? dayjs(initial.dueDate) : undefined,
                priority: initial.priority,
                description: initial.description,
              }
            : {
                title: '',
                courseId: undefined,
                dueDate: undefined,
                priority: 'medium',
                description: '',
              }
        }
      >
        <Form.Item
          name="title"
          label="标题"
          rules={[
            { required: true, message: '请输入任务标题' },
            { max: 60, message: '最多 60 个字' },
          ]}
        >
          <Input placeholder="要做什么" maxLength={60} />
        </Form.Item>
        <Form.Item
          name="courseId"
          label="所属课程"
          rules={[{ required: true, message: '请选择课程' }]}
        >
          <Select
            placeholder="选择一门课程"
            options={courses.map((c) => ({ value: c.id, label: c.name }))}
          />
        </Form.Item>
        <Form.Item name="dueDate" label="截止日期">
          <DatePicker style={{ width: '100%' }} placeholder="可不填" />
        </Form.Item>
        <Form.Item name="priority" label="优先级" rules={[{ required: true }]}>
          <Select
            options={[
              { value: 'high', label: '高' },
              { value: 'medium', label: '中' },
              { value: 'low', label: '低' },
            ]}
          />
        </Form.Item>
        <Form.Item name="description" label="备注">
          <Input.TextArea rows={3} maxLength={200} showCount placeholder="可不填" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

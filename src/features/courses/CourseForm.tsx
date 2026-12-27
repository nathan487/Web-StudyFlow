import { Form, Input, Modal, Select } from 'antd'
import type { Course, CourseInput } from '@/types'

const COLORS = [
  { value: '#1677ff', label: '蓝' },
  { value: '#52c41a', label: '绿' },
  { value: '#faad14', label: '黄' },
  { value: '#f5222d', label: '红' },
  { value: '#722ed1', label: '紫' },
  { value: '#13c2c2', label: '青' },
]

interface Props {
  open: boolean
  initial?: Course | null
  onCancel: () => void
  onSubmit: (input: CourseInput) => Promise<void>
}

// 新建/编辑课程共用同一个表单弹窗
export default function CourseForm({ open, initial, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<CourseInput>()

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      await onSubmit({ ...values, name: values.name.trim() })
    } catch {
      // 校验未通过时表单已显示错误，提交失败由外层 Alert 展示
    }
  }

  return (
    <Modal
      open={open}
      title={initial ? '编辑课程' : '新建课程'}
      okText={initial ? '保存' : '创建课程'}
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
                name: initial.name,
                teacher: initial.teacher,
                term: initial.term,
                description: initial.description,
                color: initial.color,
              }
            : { name: '', teacher: '', term: '', description: '' }
        }
      >
        <Form.Item
          name="name"
          label="课程名称"
          rules={[
            { required: true, message: '请输入课程名称' },
            { max: 40, message: '最多 40 个字' },
          ]}
        >
          <Input placeholder="例如：Web 编程" maxLength={40} />
        </Form.Item>
        <Form.Item name="teacher" label="教师">
          <Input placeholder="可不填" maxLength={20} />
        </Form.Item>
        <Form.Item name="term" label="学期">
          <Input placeholder="例如：2026 秋" maxLength={20} />
        </Form.Item>
        <Form.Item name="color" label="颜色标识">
          <Select allowClear placeholder="可选" options={COLORS} />
        </Form.Item>
        <Form.Item name="description" label="课程说明">
          <Input.TextArea rows={3} maxLength={200} showCount placeholder="可不填" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

import { useState } from 'react'
import { App, Button, DatePicker, Form, Input, InputNumber, Modal, Pagination, Select } from 'antd'
import { DeleteOutlined, FieldTimeOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import type { Course, StudyRecord, StudyRecordInput } from '@/types'
import { useRecordsStore } from '@/store/recordsStore'

type RecordFields = Omit<StudyRecordInput, 'date'> & { date: Dayjs }

interface RecordFormProps {
  courses: Course[]
  onClose: () => void
  onSaved: (date: string) => void
}

export function RecordForm({ courses, onClose, onSaved }: RecordFormProps) {
  const { message } = App.useApp()
  const create = useRecordsStore((s) => s.create)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<RecordFields>()

  async function save(values: RecordFields) {
    if (saving) return
    setSaving(true)
    try {
      const saved = await create({ ...values, date: values.date.format('YYYY-MM-DD') })
      message.success('已添加学习记录')
      onSaved(saved.date)
    } catch (error) {
      message.error((error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title="新增学习记录"
      okText="保存记录"
      cancelText="取消"
      confirmLoading={saving}
      onCancel={() => !saving && onClose()}
      onOk={() => form.submit()}
    >
      <Form
        layout="vertical"
        form={form}
        initialValues={{ date: dayjs() }}
        onFinish={save}
        disabled={saving}
      >
        <Form.Item
          name="date"
          label="学习日期"
          rules={[{ required: true, message: '请选择学习日期' }]}
        >
          <DatePicker
            style={{ width: '100%' }}
            disabledDate={(date) => date.isAfter(dayjs(), 'day')}
          />
        </Form.Item>
        <Form.Item
          name="durationMinutes"
          label="学习时长（分钟）"
          rules={[
            { required: true, message: '请填写学习时长' },
            { type: 'integer', min: 1, max: 1440, message: '请输入 1 到 1440 之间的整数分钟' },
          ]}
        >
          <InputNumber style={{ width: '100%' }} placeholder="例如 45" />
        </Form.Item>
        <Form.Item name="courseId" label="关联课程">
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="未分类"
            notFoundContent="没有匹配的课程"
            options={courses.map(({ id, name }) => ({ value: id, label: name }))}
          />
        </Form.Item>
        <Form.Item name="description" label="备注">
          <Input.TextArea rows={2} placeholder="今天学了什么？" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

interface RecordListProps {
  courses: Course[]
  records: StudyRecord[]
  onCreate: () => void
}

const PAGE_SIZE = 5

export function RecordList({ courses, records, onCreate }: RecordListProps) {
  const { message, modal } = App.useApp()
  const remove = useRecordsStore((s) => s.remove)
  const [page, setPage] = useState(1)
  const current = Math.min(page, Math.max(1, Math.ceil(records.length / PAGE_SIZE)))
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date))
  const courseNames = new Map(courses.map(({ id, name }) => [id, name]))

  function confirmDelete(record: StudyRecord) {
    modal.confirm({
      title: '删除这条学习记录？',
      content: `删除后，${record.date} 的学习时长将减少 ${record.durationMinutes} 分钟。此操作无法撤销。`,
      okText: '确认删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      async onOk() {
        try {
          await remove(record.id)
          message.success('已删除学习记录')
        } catch (error) {
          message.error((error as Error).message)
        }
      },
    })
  }

  return (
    <section className="stats-panel">
      <div className="stats-title">
        <h2>学习记录</h2>
        <span>共 {records.length} 条</span>
      </div>
      {records.length ? (
        <>
          <ul className="stats-records">
            {sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((record) => (
              <li key={record.id}>
                <time dateTime={record.date}>{record.date}</time>
                <div className="stats-description">
                  <strong>{courseNames.get(record.courseId ?? '') ?? '未分类'}</strong>
                  {record.description && <span>{record.description}</span>}
                </div>
                <strong>{record.durationMinutes} 分钟</strong>
                <Button
                  danger
                  type="text"
                  icon={<DeleteOutlined />}
                  onClick={() => confirmDelete(record)}
                >
                  删除
                </Button>
              </li>
            ))}
          </ul>
          <Pagination
            align="end"
            size="small"
            hideOnSinglePage
            showSizeChanger={false}
            total={records.length}
            pageSize={PAGE_SIZE}
            current={current}
            onChange={setPage}
          />
        </>
      ) : (
        <div className="stats-empty">
          <FieldTimeOutlined />
          <span>还没有学习记录</span>
          <Button onClick={onCreate}>添加第一条记录</Button>
        </div>
      )}
    </section>
  )
}

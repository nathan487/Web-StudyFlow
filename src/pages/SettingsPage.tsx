import { useEffect, useState } from 'react'
import { Alert, App, Button, Card, Space, Typography, Upload } from 'antd'
import { DeleteOutlined, DownloadOutlined, InboxOutlined, ReloadOutlined } from '@ant-design/icons'
import { clearData, exportData, importData, resetData } from '@/storage/backup'
import { useCoursesStore } from '@/store/coursesStore'
import { useNotesStore } from '@/store/notesStore'
import { useRecordsStore } from '@/store/recordsStore'
import { useTasksStore } from '@/store/tasksStore'
import { today } from '@/utils/date'

// 设置页：本地数据导出、导入、恢复示例数据、清空数据
export default function SettingsPage() {
  const { modal, message } = App.useApp()
  const courses = useCoursesStore((s) => s.courses)
  const tasks = useTasksStore((s) => s.tasks)
  const notes = useNotesStore((s) => s.notes)
  const records = useRecordsStore((s) => s.records)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const reload = async () => {
    await Promise.all([
      useCoursesStore.getState().fetch(),
      useTasksStore.getState().fetch(),
      useNotesStore.getState().fetch(),
      useRecordsStore.getState().fetch(),
    ])
  }

  useEffect(() => {
    void reload()
  }, [])

  // 导出为 JSON 文件
  const handleExport = async () => {
    setError(undefined)
    setBusy(true)
    try {
      const json = await exportData()
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `studyflow-backup-${today()}.json`
      link.click()
      URL.revokeObjectURL(url)
      message.success('已导出 JSON 文件')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  // 读取 JSON 后先确认覆盖，再写入
  const handleImport = (file: File) => {
    setError(undefined)
    void file.text().then((text) => {
      modal.confirm({
        title: '导入数据',
        content: '导入会覆盖当前所有课程、任务、笔记和学习记录，是否继续？',
        okText: '覆盖导入',
        okButtonProps: { danger: true },
        cancelText: '取消',
        onOk: async () => {
          try {
            await importData(text)
            await reload()
            message.success('导入成功')
          } catch (err) {
            setError((err as Error).message)
          }
        },
      })
    })
    return false
  }

  // 恢复示例数据 / 清空数据，都要二次确认
  const confirmAction = (
    title: string,
    content: string,
    okText: string,
    action: () => Promise<void>,
    successText: string,
  ) => {
    modal.confirm({
      title,
      content,
      okText,
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        setError(undefined)
        try {
          await action()
          await reload()
          message.success(successText)
        } catch (err) {
          setError((err as Error).message)
        }
      },
    })
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%', maxWidth: 720 }}>
      <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
        所有数据保存在本机浏览器。清理浏览器数据或更换设备会导致数据丢失，建议定期导出备份。
      </Typography.Paragraph>

      {error && <Alert type="error" showIcon message={error} closable />}

      <Card size="small" title="数据概况">
        <Space size={24} wrap>
          <span>课程 {courses.length}</span>
          <span>任务 {tasks.length}</span>
          <span>笔记 {notes.length}</span>
          <span>学习记录 {records.length}</span>
        </Space>
      </Card>

      <Card size="small" title="备份与恢复">
        <Space wrap>
          <Button icon={<DownloadOutlined />} loading={busy} onClick={handleExport}>
            导出 JSON
          </Button>
          <Upload
            accept=".json,application/json"
            showUploadList={false}
            beforeUpload={handleImport}
          >
            <Button icon={<InboxOutlined />}>导入 JSON</Button>
          </Upload>
          <Button
            icon={<ReloadOutlined />}
            onClick={() =>
              confirmAction(
                '恢复示例数据',
                '会用内置的示例课程和任务覆盖当前数据，当前内容将丢失。',
                '恢复示例',
                resetData,
                '已恢复示例数据',
              )
            }
          >
            恢复示例数据
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() =>
              confirmAction(
                '清空全部数据',
                '会删除所有课程、任务、笔记和学习记录，且不可恢复。',
                '清空数据',
                clearData,
                '已清空数据',
              )
            }
          >
            清空数据
          </Button>
        </Space>
      </Card>
    </Space>
  )
}

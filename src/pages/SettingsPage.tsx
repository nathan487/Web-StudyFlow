import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function SettingsPage() {
  return (
    <PagePlaceholder
      description="本地数据管理。"
      todos={['导出 JSON', '导入 JSON（带格式校验）', '恢复示例数据', '清空数据（二次确认）']}
    />
  )
}

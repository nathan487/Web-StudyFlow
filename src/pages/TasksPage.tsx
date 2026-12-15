import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function TasksPage() {
  return (
    <PagePlaceholder
      description="按课程、状态、优先级筛选，支持按截止日期排序。"
      todos={['表格列：标题、课程、截止日期、优先级、状态', '完成/恢复切换', '逾期标记']}
    />
  )
}

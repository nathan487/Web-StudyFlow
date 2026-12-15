import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function StatisticsPage() {
  return (
    <PagePlaceholder
      description="完成率、课程任务分布、学习时长趋势。"
      todos={['任务完成概览', '课程任务分布图', '学习时长趋势图', '由成员 B 实现']}
    />
  )
}

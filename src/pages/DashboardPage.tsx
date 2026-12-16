import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function DashboardPage() {
  return (
    <PagePlaceholder
      description="任务概览、近期截止任务、学习时长摘要，以及快速新建入口。"
      todos={[
        '统计卡片：待办数 / 已完成 / 今日学习时长',
        '近期截止任务列表（默认 5 条）',
        '快速新建任务、笔记',
      ]}
    />
  )
}

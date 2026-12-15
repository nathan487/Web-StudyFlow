import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function NotesPage() {
  return (
    <PagePlaceholder
      description="标题、所属课程、标签、更新时间和摘要。"
      todos={['关键词搜索', '标签筛选', '由成员 B 实现']}
    />
  )
}

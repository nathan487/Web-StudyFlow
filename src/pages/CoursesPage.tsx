import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function CoursesPage() {
  return (
    <PagePlaceholder
      description="课程名称、教师、学期、颜色标识，以及关联任务概况。"
      todos={['表格列：课程、教师、学期、任务数、操作', '新增/编辑用抽屉表单，名称必填', '删除前检查关联任务与笔记']}
    />
  )
}

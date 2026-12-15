import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function NoteEditorPage() {
  return (
    <PagePlaceholder
      description="笔记阅读与编辑，保存后更新修改时间。"
      todos={['标题与正文编辑', '选择关联课程、添加标签', '由成员 B 实现']}
    />
  )
}

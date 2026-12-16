import { Empty, Typography } from 'antd'

interface Props {
  description: string
  todos?: string[]
}

// 页面未实现时的占位，列出该页要做的事
export default function PagePlaceholder({ description, todos = [] }: Props) {
  return (
    <>
      <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>
        {description}
      </Typography.Paragraph>
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description="页面待实现"
        style={{ margin: '40px 0 24px' }}
      />
      {todos.length > 0 && (
        <div style={{ maxWidth: 440, margin: '0 auto', color: '#8c8c8c' }}>
          <div style={{ fontSize: 13, marginBottom: 8 }}>待办清单</div>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2 }}>
            {todos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

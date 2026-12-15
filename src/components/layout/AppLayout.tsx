import { useState } from 'react'
import { Button, Layout, Menu, Tag, Typography } from 'antd'
import {
  AppstoreOutlined,
  BookOutlined,
  CheckSquareOutlined,
  FileTextOutlined,
  LineChartOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

const { Sider, Header, Content } = Layout

// 导航项与页面标题的唯一来源，加页面时同步改 router.tsx
const NAV = [
  { path: '/dashboard', label: '仪表盘', icon: <AppstoreOutlined /> },
  { path: '/courses', label: '课程', icon: <BookOutlined /> },
  { path: '/tasks', label: '任务', icon: <CheckSquareOutlined /> },
  { path: '/notes', label: '笔记', icon: <FileTextOutlined /> },
  { path: '/statistics', label: '学习统计', icon: <LineChartOutlined /> },
  { path: '/settings', label: '设置', icon: <SettingOutlined /> },
]

// 最长前缀匹配，保证 /courses/xxx 归到「课程」
const activeNav = (pathname: string) =>
  [...NAV].sort((a, b) => b.path.length - a.path.length)
    .find((i) => pathname === i.path || pathname.startsWith(`${i.path}/`))

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const active = activeNav(useLocation().pathname)
  const goHome = () => navigate('/dashboard')

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        width={208}
        collapsedWidth={64}
        collapsible
        collapsed={collapsed}
        trigger={null}
        breakpoint="lg"
        onBreakpoint={setCollapsed}
        style={{ borderRight: '1px solid #f0f0f0' }}
      >
        {/* 顶部 logo，收起时只剩下 S */}
        <div
          role="link"
          tabIndex={0}
          aria-label="回到仪表盘"
          onClick={goHome}
          onKeyDown={(e) => e.key === 'Enter' && goHome()}
          style={{
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 8,
            padding: collapsed ? 0 : '0 20px',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            fontWeight: 600,
            fontSize: 16,
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              flex: '0 0 auto',
              borderRadius: 6,
              background: '#1677ff',
              color: '#fff',
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            S
          </span>
          {!collapsed && 'StudyFlow'}
        </div>

        {/* 左侧导航 */}
        <Menu
          mode="inline"
          selectedKeys={active ? [active.path] : []}
          items={NAV.map((i) => ({ key: i.path, icon: i.icon, label: i.label }))}
          onClick={({ key }) => navigate(key)}
          style={{ borderInlineEnd: 'none' }}
        />
      </Sider>

      <Layout>
        {/* 顶栏：折叠按钮 + 当前页标题 + 存储提示 */}
        <Header
          style={{
            background: '#fff',
            borderBottom: '1px solid #f0f0f0',
            padding: '0 16px',
            height: 56,
            lineHeight: '56px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Button
            type="text"
            aria-label={collapsed ? '展开导航' : '收起导航'}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((v) => !v)}
          />
          <Typography.Title level={4} style={{ margin: 0, flex: 1 }} ellipsis>
            {active?.label ?? 'StudyFlow'}
          </Typography.Title>
          <Tag style={{ marginInlineEnd: 0 }}>数据保存在本机浏览器</Tag>
        </Header>

        {/* 内容区：白底卡片，flex 撑满剩余高度 */}
        <Content style={{ padding: 16, display: 'flex' }}>
          <div style={{ flex: 1, minWidth: 0, background: '#fff', borderRadius: 8, padding: 24 }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

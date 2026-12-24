import { useState } from 'react'
import { Button, Dropdown, Layout, Menu } from 'antd'
import {
  AppstoreOutlined,
  BookOutlined,
  CheckSquareOutlined,
  FileTextOutlined,
  LineChartOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  SettingOutlined,
  DatabaseOutlined,
  ReadFilled,
} from '@ant-design/icons'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'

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
  [...NAV]
    .sort((a, b) => b.path.length - a.path.length)
    .find((i) => pathname === i.path || pathname.startsWith(`${i.path}/`))

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const active = activeNav(useLocation().pathname)

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        width={216}
        collapsedWidth={68}
        collapsible
        collapsed={collapsed}
        trigger={null}
        breakpoint="lg"
        onBreakpoint={setCollapsed}
        className="study-nav"
      >
        <Link className="study-brand" to="/dashboard" aria-label="回到仪表盘">
          <ReadFilled />
          {!collapsed && 'StudyFlow'}
        </Link>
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
        <Header className="study-bar">
          <Button
            type="text"
            aria-label={collapsed ? '展开导航' : '收起导航'}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((v) => !v)}
          />
          <span className="study-section">{active?.label ?? 'StudyFlow'}</span>
          <Dropdown
            menu={{
              items: [
                { key: '/tasks?new=1', label: '新建任务' },
                { key: '/notes/new', label: '新建笔记' },
              ],
              onClick: ({ key }) => navigate(key),
            }}
          >
            <Button className="study-quick-add" icon={<PlusOutlined />}>
              <span className="study-quick-text">快捷新增</span>
            </Button>
          </Dropdown>
          <span className="study-storage">
            <DatabaseOutlined />
            数据保存在本机浏览器
          </span>
        </Header>
        <Content className="study-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

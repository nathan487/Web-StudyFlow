import { lazy, Suspense } from 'react'
import { Skeleton } from 'antd'
import { createHashRouter, Navigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import DashboardPage from '@/pages/DashboardPage'
import CoursesPage from '@/pages/CoursesPage'
import CourseDetailPage from '@/pages/CourseDetailPage'
import TasksPage from '@/pages/TasksPage'
import NotesPage from '@/pages/NotesPage'
import NoteEditorPage from '@/pages/NoteEditorPage'
import SettingsPage from '@/pages/SettingsPage'

const StatisticsPage = lazy(() => import('@/pages/StatisticsPage'))

/**
 * 用 hash 路由：静态托管（GitHub Pages）刷新子路径不会 404，
 * 不需要额外配 404.html 或服务器 rewrite。
 */
export const router = createHashRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'courses', element: <CoursesPage /> },
      { path: 'courses/:id', element: <CourseDetailPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'notes', element: <NotesPage /> },
      { path: 'notes/:id', element: <NoteEditorPage /> },
      {
        path: 'statistics',
        element: (
          <Suspense fallback={<Skeleton active />}>
            <StatisticsPage />
          </Suspense>
        ),
      },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

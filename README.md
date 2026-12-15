# StudyFlow

个人学习管理平台 —— Web 编程期末大作业（题目Ⅰ · 完整型 Web 应用）

技术栈：React 19 + TypeScript + Vite + Ant Design + React Router + Zustand

## 环境要求

| 项 | 要求 |
| --- | --- |
| Node.js | 22 及以上 |
| npm | 随 Node 自带 |
| 浏览器 | 无需本机 Chrome / Edge |
| 数据库 / 后端 | 不需要，数据放浏览器 localStorage，接口由 Mock API 模拟 |

安装环境：

```bash
npm run setup
```

## 目录

```
src/
├── app/            router.tsx、App.tsx
├── components/
│   ├── layout/     AppLayout.tsx
│   ├── common/     PagePlaceholder.tsx
│   └── forms/      可复用表单零件
├── features/       courses / tasks / notes / statistics 业务组件
├── pages/          7 个页面（当前都是占位）
├── store/          coursesStore、tasksStore
├── storage/        storage.ts、seed.ts、mockApi.ts（统一请求层）
├── types/          Course / Task / Note / StudyRecord / AppSettings
├── utils/          date.ts、id.ts、stats.ts
└── main.tsx
tests/
├── unit/           单元测试（成员 B）
└── e2e/            浏览器脚本测试（成员 B）
```

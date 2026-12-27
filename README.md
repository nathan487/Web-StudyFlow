# StudyFlow · 个人学习管理平台

Web 编程期末大作业（题目Ⅰ · 完整型 Web 应用）：把课程、任务、笔记和学习统计放在同一套数据体系里的纯前端单用户工具。

- 在线地址：https://nathan487.github.io/Web-StudyFlow/
- 技术栈：React 19 + TypeScript 5.8 + Vite 7 + React Router 7 + Ant Design 5 + Zustand 5 + ECharts 5 + dayjs
- 测试：Vitest 4（单元测试 55 条 / 4 个文件）+ Playwright 1.66（端到端 5 条）

## 功能

| 模块 | 说明 | 入口 |
| --- | --- | --- |
| 仪表盘 | 待办/已完成/完成率/今日学习时长、近期截止任务、快捷入口 | `/#/dashboard` |
| 课程管理 | 课程列表与搜索、新建/编辑/删除、课程详情（关联笔记 + 任务） | `/#/courses` |
| 任务管理 | 新建/编辑/删除、按课程/状态/优先级筛选、按截止日期排序、完成切换、逾期标记 | `/#/tasks` |
| 笔记管理 | 列表、关键词搜索（标题/正文）、按课程与标签筛选、编辑器、未保存离开提示 | `/#/notes` |
| 学习统计 | 任务完成概览、课程进度、7/30 天学习时长趋势（ECharts）、学习记录 | `/#/statistics` |
| 设置 | 导出/导入 JSON 备份、恢复示例数据、清空数据（均有二次确认） | `/#/settings` |

两条核心流程：

1. 课程 → 任务 → 完成 → 统计：新建课程 → 课程详情建任务 → 勾选完成 → 统计页完成率/课程进度实时重算。
2. 课程 → 笔记 → 检索复习：课程详情建笔记 → 保存回详情与笔记列表 → 关键词/标签检索 → 编辑 → 确认删除。

## 环境要求

| 项 | 要求 |
| --- | --- |
| Node.js | ≥ 22（开发时使用 v22.23.4） |
| npm | 随 Node 安装（开发时使用 10.9.9） |
| 浏览器 | 现代 Chrome / Edge / Firefox；Playwright 使用自带 Chromium，不依赖本机浏览器 |
| 数据库 / 后端 | 不需要。数据在浏览器 localStorage，由自封装 Mock API 以 Promise 接口模拟异步访问 |

## 快速开始

```bash
npm run setup        # 等同于 npm install
npm run dev          # 开发服务器，默认 http://127.0.0.1:5173
npm run build        # tsc --noEmit && vite build，产物在 dist/
npm run preview      # 预览生产构建
```

测试与规范：

```bash
npm test               # Vitest 单元测试（jsdom 环境），4 个文件 55 条
npx playwright install chromium   # 首次运行端到端前安装浏览器
npm run test:e2e       # Playwright 端到端 5 条（自动在 127.0.0.1:5183 起 dev 服务）
npm run lint           # ESLint 9（typescript-eslint + react-hooks + react-refresh）
npm run format:check   # Prettier 3 检查
npm run format         # Prettier 写入格式化
```

## 数据层与 Mock API

所有数据读写经由 `src/storage/mockApi.ts` 暴露的 Promise 接口，页面不直接访问 localStorage：

- 请求入口：`mockApi.ts`（统一 120ms 延迟；失败抛 `ApiError`，`code` 为 `NOT_FOUND` / `VALIDATION` / `CONFLICT` / `STORAGE`）。
- 存储封装：`storage.ts`（`readJson` / `writeJson` / `ensureSeeded`，5 个 `studyflow_*` 键）。
- 备份与回滚：`backup.ts`（`validateData` 全量校验、`exportData` / `importData` / `clearData` / `resetData`、`withStorageRollback` 多键写入失败逆序恢复）。
- 接口清单：函数签名与错误码见 `docs/决策记录.md` 第二节与 `src/storage/mockApi.ts`。

localStorage 键：

| 键 | 内容 |
| --- | --- |
| `studyflow_courses` | 课程数组 |
| `studyflow_tasks` | 任务数组（`courseId` 必填） |
| `studyflow_notes` | 笔记数组（`courseId` 可选，空表示未分类） |
| `studyflow_study_records` | 学习时长记录数组 |
| `studyflow_settings` | 应用设置与 `schemaVersion` |

首次打开自动写入示例数据（两门课、两个任务），可在「设置」页恢复示例或清空。数据仅存当前浏览器，清理站点数据或更换设备会丢失，建议在设置页导出备份。

## 目录结构

```text
src/
├── app/                router.tsx（8 条 hash 路由 + / 重定向）、theme.ts（AntD token）、App.tsx
├── components/
│   ├── layout/         AppLayout.tsx：侧栏导航 + 顶栏 + 内容区
│   ├── common/         PagePlaceholder.tsx（骨架期占位组件）
│   └── forms/          可复用表单零件约定
├── features/
│   ├── courses/        CourseForm / CourseTable
│   ├── tasks/          TaskForm / TaskTable / TaskFilters
│   ├── notes/          NoteEditor / NoteList / NoteData / EmptyNotebook
│   └── statistics/     Overview / StudyTrend / StudyRecords / summary.ts（纯函数）
├── pages/              Dashboard / Courses / CourseDetail / Tasks / Notes / NoteEditor / Statistics / Settings
├── store/              coursesStore / tasksStore / notesStore / recordsStore（Zustand）
├── storage/            mockApi.ts / storage.ts / backup.ts / seed.ts
├── types/              Course / Task / Note / StudyRecord / AppSettings / ApiError
├── utils/              date / id / notes / stats / validation
├── main.tsx            React 入口（ConfigProvider + AntdApp）
└── index.css           全局底色、导航与响应式样式
tests/
├── unit/               rules / statistics / storage / backup，共 55 条
└── e2e/                notes.spec.ts（3 条）、statistics.spec.ts（2 条）
```

## 关键约定

- 路由使用 `createHashRouter` + `base './'`，静态托管刷新子路径不 404。
- 状态用 Zustand；统计不另存汇总，统一由 `courseProgress` 与 `dailyMinutes` 从源数据实时计算。
- 删除有依赖的课程默认返回 `CONFLICT`，用户确认后显式传 `cascade=true` 才级联删除任务/笔记；学习记录只解除课程关联、保留时长。
- 统计页通过 `React.lazy` 懒加载，ECharts 单独拆为 `charts` chunk。
- 接口与数据约定见 `docs/决策记录.md`（D-01～D-04 与分模块接口清单）。

## 部署

推送到 `main` 后由 GitHub Actions（`.github/workflows/deploy.yml`）构建并发布到 GitHub Pages：
https://nathan487.github.io/Web-StudyFlow/

## 小组分工

| 成员 | 负责模块 | 跨模块工程任务 |
| --- | --- | --- |
| 吕鹏 | 笔记管理、学习统计 | 设计系统与组件规范、测试设施（Vitest + Playwright）、统一状态管理约定 |
| 黄铭宇 | 课程管理、任务管理 | 路由骨架、统一请求层（Mock API 封装）、构建部署 |

import { CheckCircleOutlined, ClockCircleOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { Progress } from 'antd'
import { Link } from 'react-router-dom'
import type { CourseProgress } from './summary'

interface OverviewProps {
  total: number
  done: number
  rate: number
}

export function TaskOverview({ total, done, rate }: OverviewProps) {
  const percent = Math.round(rate * 1000) / 10
  return (
    <section className="stats-panel stats-metrics" aria-label="任务完成概览">
      <div>
        <span className="stats-symbol">
          <UnorderedListOutlined />
        </span>
        <span>
          任务总数<strong>{total}</strong>
        </span>
      </div>
      <div>
        <span className="stats-symbol stats-finished">
          <CheckCircleOutlined />
        </span>
        <span>
          已完成<strong>{done}</strong>
        </span>
      </div>
      <div>
        <span className="stats-symbol stats-pending">
          <ClockCircleOutlined />
        </span>
        <span>
          未完成<strong>{total - done}</strong>
        </span>
      </div>
      <div>
        <Progress type="circle" percent={percent} size={40} strokeWidth={11} showInfo={false} />
        <span>
          任务完成率<strong>{percent}%</strong>
        </span>
      </div>
    </section>
  )
}

export function CourseOverview({ rows, noteCount }: { rows: CourseProgress[]; noteCount: number }) {
  // 所有课程共用同一刻度，既能比较任务总量，也能看到完成情况。
  const maximum = Math.max(1, ...rows.map((row) => row.total))
  return (
    <section className="stats-panel">
      <div className="stats-title">
        <h2>课程进度</h2>
        <Link to="/notes">共 {noteCount} 篇笔记</Link>
      </div>
      {rows.length ? (
        <>
          <div className="stats-key">
            <span>已完成</span>
            <span>未完成</span>
          </div>
          <ul className="stats-courses">
            {rows.map(({ id, name, done, total, notes }) => (
              <li key={id ?? ''}>
                <div className="stats-course-label">
                  {id ? (
                    <Link to={`/courses/${encodeURIComponent(id)}`}>{name}</Link>
                  ) : (
                    <span>{name}</span>
                  )}
                  <span>{notes} 篇笔记</span>
                </div>
                <div className="stats-course-bar">
                  <span className="stats-track" aria-hidden="true">
                    <span style={{ width: `${(done / maximum) * 100}%` }} />
                    <span style={{ width: `${((total - done) / maximum) * 100}%` }} />
                  </span>
                  <span aria-label={`已完成 ${done} 项，共 ${total} 项任务`}>
                    {done} / {total} 项
                  </span>
                </div>
              </li>
            ))}
          </ul>
          {!rows.some((row) => row.total) && <p>暂无任务，在课程中添加任务后可查看进度。</p>}
        </>
      ) : (
        <p>
          暂无课程，<Link to="/courses">去创建课程</Link> 后即可查看进度。
        </p>
      )}
    </section>
  )
}

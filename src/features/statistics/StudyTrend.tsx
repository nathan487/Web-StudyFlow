import { useEffect, useRef } from 'react'
import { DatePicker, Segmented } from 'antd'
import dayjs from 'dayjs'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { init, use as registerCharts } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import type { StudyRecord } from '@/types'
import { dailyMinutes } from './summary'

registerCharts([LineChart, GridComponent, TooltipComponent, SVGRenderer])

interface StudyTrendProps {
  records: StudyRecord[]
  days: 7 | 30
  endDate: string
  onDaysChange: (days: 7 | 30) => void
  onEndChange: (date: string) => void
}

export default function StudyTrend({
  records,
  days,
  endDate,
  onDaysChange,
  onEndChange,
}: StudyTrendProps) {
  const series = dailyMinutes(records, endDate, days)
  const total = series.reduce((sum, day) => sum + day.minutes, 0)
  return (
    <section className="stats-panel stats-trend">
      <div className="stats-title">
        <h2>学习时长趋势</h2>
        <Segmented<7 | 30>
          options={[
            { label: '7 天', value: 7 },
            { label: '30 天', value: 30 },
          ]}
          value={days}
          onChange={onDaysChange}
        />
      </div>
      <div className="stats-period">
        <span aria-live="polite">
          <strong>{total}</strong> 分钟
        </span>
        <label>
          截止日
          <DatePicker
            aria-label="统计截止日"
            allowClear={false}
            value={dayjs(endDate)}
            disabledDate={(date) => date.isAfter(dayjs(), 'day')}
            onChange={(date) => onEndChange(date.format('YYYY-MM-DD'))}
          />
        </label>
      </div>
      <TrendChart data={series} />
      {total === 0 && (
        <p>
          {records.length
            ? '这段时间暂无记录，可调整截止日查看其他日期。'
            : '添加学习记录后，这里会按天汇总时长。'}
        </p>
      )}
    </section>
  )
}

function TrendChart({ data }: { data: ReturnType<typeof dailyMinutes> }) {
  const container = useRef<HTMLDivElement>(null)
  const chart = useRef<ReturnType<typeof init> | null>(null)

  useEffect(() => {
    const element = container.current!
    const instance = init(element, undefined, { renderer: 'svg' })
    chart.current = instance
    const observer = new ResizeObserver(() => instance.resize())
    observer.observe(element)
    return () => {
      observer.disconnect()
      instance.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    chart.current?.setOption({
      color: ['#3659cf'],
      animation: false,
      tooltip: { trigger: 'axis', confine: true, valueFormatter: (v: number) => `${v} 分钟` },
      grid: { top: 12, left: 4, right: 18, bottom: 4, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: {
          color: '#62708a',
          showMinLabel: true,
          showMaxLabel: true,
          hideOverlap: true,
          formatter: (date: string) => date.slice(5).replace('-', '/'),
        },
        data: data.map((day) => day.date),
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitNumber: 4,
        axisLabel: { color: '#62708a' },
        splitLine: { lineStyle: { color: '#e2e7f0', type: 'dashed' } },
      },
      series: [
        {
          name: '学习时长',
          type: 'line',
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 2.5 },
          areaStyle: { color: '#3659cf', opacity: 0.08 },
          data: data.map((day) => day.minutes),
        },
      ],
    })
  }, [data])

  return (
    <div
      ref={container}
      className="stats-chart"
      role="img"
      aria-label={data.map(({ date, minutes }) => `${date} 共 ${minutes} 分钟`).join('，')}
    />
  )
}

import React, { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'

interface WeeklyData {
  week: string
  count: number
}

const COLORS = ['#3498db', '#2ecc71', '#e74c3c', '#9b59b6']

const WeeklyChart: React.FC = () => {
  const [data, setData] = useState<WeeklyData[]>([])

  useEffect(() => {
    window.electronAPI.store.getWeeklyStats(4).then((stats) => {
      const formatted = stats.map((s) => {
        const d = new Date(s.week)
        const month = d.getMonth() + 1
        const day = d.getDate()
        return {
          week: `${month}/${day}`,
          count: s.count
        }
      })
      setData(formatted)
    })
  }, [])

  if (data.length === 0) {
    return <div className="chart-empty">暂无数据</div>
  }

  return (
    <div className="chart-container">
      <h3 className="chart-title">每周统计（近4周）</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--surface-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              fontSize: '13px'
            }}
            labelStyle={{ color: 'var(--text-primary)' }}
            formatter={(value: number) => [`${value} 个番茄`, '完成']}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={36}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default WeeklyChart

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

interface DailyData {
  date: string
  count: number
}

const COLORS = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#1abc9c']

const DailyChart: React.FC = () => {
  const [data, setData] = useState<DailyData[]>([])

  useEffect(() => {
    window.electronAPI.store.getDailyStats(7).then((stats) => {
      const formatted = stats.map((s) => ({
        date: s.date.slice(5), // MM-DD
        count: s.count
      }))
      setData(formatted)
    })
  }, [])

  if (data.length === 0) {
    return <div className="chart-empty">暂无数据</div>
  }

  return (
    <div className="chart-container">
      <h3 className="chart-title">每日统计（近7天）</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
          <XAxis
            dataKey="date"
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

export default DailyChart

import { useEffect, useState } from 'react'
import { reportService } from '../services/reportService'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const StatCard = ({ label, value, sub, color }) => (
  <div className="card flex flex-col gap-1">
    <p className="text-sm text-gray-500">{label}</p>
    <p className={`text-3xl font-bold ${color}`}>{value}</p>
    {sub && <p className="text-xs text-gray-400">{sub}</p>}
  </div>
)

const DEPT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reportService.getDashboard()
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-400">Loading dashboard...</div>
  )

  const deptData = data?.departmentAverages
    ? Object.entries(data.departmentAverages).map(([name, avg]) => ({ name, avg }))
    : []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Overview of attendance and performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={data?.totalStudents ?? 0}
          color="text-blue-600"
          sub="Enrolled"
        />
        <StatCard
          label="Total Sessions"
          value={data?.activeSessions ?? 0}
          color="text-emerald-600"
          sub="All time"
        />
        <StatCard
          label="Avg Attendance Rate"
          value={`${data?.averageAttendanceRate ?? 0}%`}
          color="text-amber-600"
          sub="Across all students"
        />
        <StatCard
          label="Perfect Attendance"
          value={data?.perfectAttendanceCount ?? 0}
          color="text-purple-600"
          sub="Students"
        />
      </div>

      {deptData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Attendance Rate by Department</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={deptData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
                {deptData.map((_, i) => (
                  <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {deptData.length === 0 && (
        <div className="card text-center text-gray-400 py-12">
          <p className="text-4xl mb-3">📊</p>
          <p className="font-medium">No data yet</p>
          <p className="text-sm">Add students and mark attendance to see statistics here.</p>
        </div>
      )}
    </div>
  )
}

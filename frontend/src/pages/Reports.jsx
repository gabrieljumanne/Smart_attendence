import { useEffect, useState } from 'react'
import { reportService } from '../services/reportService'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const GRADE_COLORS = {
  'Excellent': 'text-green-700 bg-green-50',
  'Good': 'text-blue-700 bg-blue-50',
  'Satisfactory': 'text-yellow-700 bg-yellow-50',
  'Needs Improvement': 'text-orange-700 bg-orange-50',
  'At Risk': 'text-red-700 bg-red-50',
}

const PIE_COLORS = ['#22c55e', '#ef4444', '#eab308', '#3b82f6']

export default function Reports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [threshold, setThreshold] = useState(75)
  const [lowOnly, setLowOnly] = useState(false)
  const [detailModal, setDetailModal] = useState(null)
  const [detailError, setDetailError] = useState('')

  useEffect(() => {
    setLoading(true)
    const req = lowOnly
      ? reportService.getLowAttendance(threshold)
      : reportService.getAllStudentReports()
    req
      .then(setReports)
      .finally(() => setLoading(false))
  }, [lowOnly, threshold])

  const openDetail = async (studentId) => {
    setDetailError('')
    try {
      const r = await reportService.getStudentReport(studentId)
      setDetailModal(r)
    } catch (e) {
      setDetailError(e.message)
    }
  }

  const pieData = (r) => [
    { name: 'Present', value: r.presentCount },
    { name: 'Absent', value: r.absentCount },
    { name: 'Late', value: r.lateCount },
    { name: 'Excused', value: r.excusedCount },
  ].filter(d => d.value > 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">Reports</h2>
          <p className="text-gray-500 text-sm">Performance and attendance analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={lowOnly}
              onChange={e => setLowOnly(e.target.checked)}
              className="rounded"
            />
            Show low attendance only
          </label>
          {lowOnly && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500">Below</span>
              <input
                type="number"
                className="w-16 input-field text-center"
                value={threshold}
                min={0} max={100}
                onChange={e => setThreshold(Number(e.target.value))}
              />
              <span className="text-gray-500">%</span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-3xl mb-2">📈</p>
          <p>No reports available. Add students and mark attendance first.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Student', 'Department', 'Year', 'Sessions', 'Present', 'Absent', 'Late', 'Rate', 'Grade', 'Detail'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reports.map(r => (
                <tr key={r.studentId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{r.studentName}</div>
                    <div className="text-xs text-gray-400 font-mono">{r.studentNumber}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{r.department}</td>
                  <td className="px-4 py-3 text-gray-600">Year {r.yearLevel}</td>
                  <td className="px-4 py-3 font-semibold">{r.totalSessions}</td>
                  <td className="px-4 py-3 text-green-700 font-semibold">{r.presentCount}</td>
                  <td className="px-4 py-3 text-red-600 font-semibold">{r.absentCount}</td>
                  <td className="px-4 py-3 text-yellow-600 font-semibold">{r.lateCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${r.attendancePercentage >= 75 ? 'bg-green-500' : 'bg-red-500'}`}
                          style={{ width: `${Math.min(r.attendancePercentage, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold">{r.attendancePercentage}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${GRADE_COLORS[r.performanceGrade] || 'bg-gray-100 text-gray-600'}`}>
                      {r.performanceGrade}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => openDetail(r.studentId)}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detailError && (
        <div className="card bg-red-50 border-red-100 text-red-700 text-sm p-3">{detailError}</div>
      )}

      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Student Report Detail" size="xl">
        {detailModal && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-lg font-bold">{detailModal.studentName}</p>
                <p className="text-sm text-gray-500 font-mono">{detailModal.studentNumber}</p>
                <p className="text-sm text-gray-500">{detailModal.department} • Year {detailModal.yearLevel}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-blue-600">{detailModal.attendancePercentage}%</p>
                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${GRADE_COLORS[detailModal.performanceGrade]}`}>
                  {detailModal.performanceGrade}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                { label: 'Total', value: detailModal.totalSessions, color: 'text-gray-700' },
                { label: 'Present', value: detailModal.presentCount, color: 'text-green-600' },
                { label: 'Absent', value: detailModal.absentCount, color: 'text-red-600' },
                { label: 'Late', value: detailModal.lateCount, color: 'text-yellow-600' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>

            {pieData(detailModal).length > 0 && (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData(detailModal)}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData(detailModal).map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {detailModal.sessionBreakdown?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Session History</h4>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {detailModal.sessionBreakdown.map((s, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg text-sm">
                      <div>
                        <span className="font-medium">{s.subject}</span>
                        <span className="text-gray-400 ml-2 text-xs">{s.sessionDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {s.remarks && <span className="text-xs text-gray-400">{s.remarks}</span>}
                        <StatusBadge status={s.status} label={s.status} color={s.statusColor} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

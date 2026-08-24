import { useEffect, useState, useCallback } from 'react'
import { sessionService, recordService } from '../services/attendanceService'
import { studentService } from '../services/studentService'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import Toast, { useToast } from '../components/Toast'

const STATUSES = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']
const STATUS_LABELS = { PRESENT: 'Present', ABSENT: 'Absent', LATE: 'Late', EXCUSED: 'Excused' }

export default function Attendance() {
  const [sessions, setSessions] = useState([])
  const [students, setStudents] = useState([])
  const [selectedSession, setSelectedSession] = useState('')
  const [records, setRecords] = useState([])
  const [bulk, setBulk] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editModal, setEditModal] = useState(null)
  const [editStatus, setEditStatus] = useState('')
  const [editRemarks, setEditRemarks] = useState('')
  const { toast, show } = useToast()

  useEffect(() => {
    Promise.all([sessionService.getAll(), studentService.getAll()])
      .then(([s, st]) => { setSessions(s); setStudents(st) })
      .catch(() => show('Failed to load data', 'error'))
  }, [])

  const loadRecords = useCallback(async (sessionId) => {
    if (!sessionId) return
    setLoading(true)
    try {
      const recs = await recordService.getBySession(sessionId)
      setRecords(recs)
      const existing = {}
      recs.forEach(r => { existing[r.studentId] = r.status })
      setBulk(existing)
    } catch {
      show('Failed to load records', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (selectedSession) loadRecords(selectedSession)
    else { setRecords([]); setBulk({}) }
  }, [selectedSession, loadRecords])

  const handleBulkSave = async () => {
    if (!selectedSession) return
    setSaving(true)
    try {
      const payload = students.map(s => ({
        studentId: s.id,
        sessionId: parseInt(selectedSession),
        status: bulk[s.id] || 'ABSENT',
        remarks: '',
      }))
      await recordService.bulkMark(payload)
      show('Attendance saved successfully')
      await loadRecords(selectedSession)
    } catch (e) {
      show(e.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const openEdit = (rec) => {
    setEditModal(rec)
    setEditStatus(rec.status)
    setEditRemarks(rec.remarks || '')
  }

  const handleEditSave = async () => {
    try {
      await recordService.update(editModal.id, { ...editModal, status: editStatus, remarks: editRemarks })
      show('Record updated')
      setEditModal(null)
      await loadRecords(selectedSession)
    } catch (e) {
      show(e.message, 'error')
    }
  }

  const handleDeleteRecord = async (id) => {
    try {
      await recordService.delete(id)
      show('Record deleted')
      await loadRecords(selectedSession)
    } catch (e) {
      show(e.message, 'error')
    }
  }

  const session = sessions.find(s => String(s.id) === String(selectedSession))

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Mark Attendance</h2>
        <p className="text-gray-500 text-sm">Select a session to view or mark attendance</p>
      </div>

      <div className="card p-4 flex gap-4 items-end">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-600 mb-1">Select Session</label>
          <select
            className="input-field"
            value={selectedSession}
            onChange={e => setSelectedSession(e.target.value)}
          >
            <option value="">-- Choose a session --</option>
            {sessions.map(s => (
              <option key={s.id} value={s.id}>{s.subject} — {s.sessionDate}</option>
            ))}
          </select>
        </div>
        {selectedSession && (
          <button className="btn-primary" onClick={handleBulkSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save All'}
          </button>
        )}
      </div>

      {selectedSession && (
        <>
          {session && (
            <div className="card p-4 bg-blue-50 border-blue-100 flex gap-6 text-sm">
              <div><span className="text-gray-500">Subject:</span> <span className="font-semibold">{session.subject}</span></div>
              <div><span className="text-gray-500">Date:</span> <span className="font-semibold">{session.sessionDate}</span></div>
              {session.room && <div><span className="text-gray-500">Room:</span> <span className="font-semibold">{session.room}</span></div>}
            </div>
          )}

          <div className="card p-0 overflow-hidden">
            {loading ? (
              <div className="text-center py-12 text-gray-400">Loading records...</div>
            ) : students.length === 0 ? (
              <div className="text-center py-12 text-gray-400">No students enrolled.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Student ID', 'Name', 'Department', 'Status', 'Current Record', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {students.map(s => {
                    const existingRec = records.find(r => r.studentId === s.id)
                    return (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-blue-700 text-xs font-semibold">{s.studentId}</td>
                        <td className="px-4 py-3 font-medium">{s.firstName} {s.lastName}</td>
                        <td className="px-4 py-3 text-gray-500">{s.department}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 flex-wrap">
                            {STATUSES.map(st => (
                              <button
                                key={st}
                                onClick={() => setBulk(b => ({ ...b, [s.id]: st }))}
                                className={`px-2 py-1 rounded text-xs font-medium border transition-colors ${
                                  (bulk[s.id] || 'ABSENT') === st
                                    ? {
                                        PRESENT: 'bg-green-600 text-white border-green-600',
                                        ABSENT: 'bg-red-600 text-white border-red-600',
                                        LATE: 'bg-yellow-500 text-white border-yellow-500',
                                        EXCUSED: 'bg-blue-600 text-white border-blue-600',
                                      }[st]
                                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                                }`}
                              >
                                {STATUS_LABELS[st]}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {existingRec
                            ? <StatusBadge status={existingRec.status} label={existingRec.statusDisplayName} color={existingRec.statusColor} />
                            : <span className="text-gray-300 text-xs">Not marked</span>
                          }
                        </td>
                        <td className="px-4 py-3">
                          {existingRec && (
                            <div className="flex gap-2">
                              <button onClick={() => openEdit(existingRec)} className="text-blue-600 hover:underline text-xs">Edit</button>
                              <button onClick={() => handleDeleteRecord(existingRec.id)} className="text-red-500 hover:underline text-xs">Del</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} title="Edit Attendance Record" size="sm">
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-3">
              Editing record for <strong>{editModal?.studentName}</strong>
            </p>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <div className="flex gap-2 flex-wrap">
              {STATUSES.map(st => (
                <button
                  key={st}
                  onClick={() => setEditStatus(st)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    editStatus === st
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {STATUS_LABELS[st]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Remarks</label>
            <textarea
              className="input-field"
              rows={2}
              value={editRemarks}
              onChange={e => setEditRemarks(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
            <button className="btn-primary" onClick={handleEditSave}>Update</button>
          </div>
        </div>
      </Modal>

      <Toast toast={toast} />
    </div>
  )
}

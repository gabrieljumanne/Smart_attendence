import { useEffect, useState, useCallback } from 'react'
import { sessionService } from '../services/attendanceService'
import Modal from '../components/Modal'
import Toast, { useToast } from '../components/Toast'

const EMPTY = { subject: '', sessionDate: '', description: '', room: '' }

function SessionForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || EMPTY)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Subject *</label>
        <input className="input-field" value={form.subject} onChange={set('subject')} required />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
        <input type="date" className="input-field" value={form.sessionDate} onChange={set('sessionDate')} required />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Room</label>
        <input className="input-field" value={form.room} onChange={set('room')} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
        <textarea className="input-field" rows={2} value={form.description} onChange={set('description')} />
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Session'}
        </button>
      </div>
    </form>
  )
}

export default function Sessions() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const { toast, show } = useToast()

  const load = useCallback(() => {
    setLoading(true)
    sessionService.getAll()
      .then(setSessions)
      .catch(() => show('Failed to load sessions', 'error'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleSubmit = async (data) => {
    setSaving(true)
    try {
      if (editing) {
        await sessionService.update(editing.id, data)
        show('Session updated')
      } else {
        await sessionService.create(data)
        show('Session created')
      }
      setModalOpen(false)
      load()
    } catch (e) {
      show(e.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await sessionService.delete(id)
      show('Session deleted')
      setDeleteId(null)
      load()
    } catch (e) {
      show(e.message, 'error')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sessions</h2>
          <p className="text-gray-500 text-sm">{sessions.length} session{sessions.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>+ New Session</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-3xl mb-2">📅</p>
            <p>No sessions yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Subject', 'Date', 'Room', 'Present', 'Absent', 'Late', 'Excused', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sessions.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{s.subject}</td>
                  <td className="px-4 py-3 text-gray-600">{s.sessionDate}</td>
                  <td className="px-4 py-3 text-gray-600">{s.room || '—'}</td>
                  <td className="px-4 py-3"><span className="text-green-700 font-semibold">{s.presentCount}</span></td>
                  <td className="px-4 py-3"><span className="text-red-600 font-semibold">{s.absentCount}</span></td>
                  <td className="px-4 py-3"><span className="text-yellow-600 font-semibold">{s.lateCount}</span></td>
                  <td className="px-4 py-3"><span className="text-blue-600 font-semibold">{s.excusedCount}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => { setEditing({ ...s }); setModalOpen(true) }} className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => setDeleteId(s.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Session' : 'New Session'}>
        <SessionForm key={editing?.id ?? 'new'} initial={editing} onSubmit={handleSubmit} loading={saving} />
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Session" size="sm">
        <p className="text-gray-600 mb-4">Deleting this session will also remove all attendance records for it.</p>
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
          <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
        </div>
      </Modal>

      <Toast toast={toast} />
    </div>
  )
}

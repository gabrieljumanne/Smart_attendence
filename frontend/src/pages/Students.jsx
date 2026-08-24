import { useEffect, useState, useCallback } from 'react'
import { studentService } from '../services/studentService'
import Modal from '../components/Modal'
import Toast, { useToast } from '../components/Toast'

const EMPTY_FORM = {
  studentId: '', firstName: '', lastName: '', email: '',
  phoneNumber: '', department: '', yearLevel: '', section: '',
}

function StudentForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || EMPTY_FORM)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, yearLevel: parseInt(form.yearLevel) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Student ID *</label>
          <input className="input-field" value={form.studentId} onChange={set('studentId')} required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Section</label>
          <input className="input-field" value={form.section} onChange={set('section')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">First Name *</label>
          <input className="input-field" value={form.firstName} onChange={set('firstName')} required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Last Name *</label>
          <input className="input-field" value={form.lastName} onChange={set('lastName')} required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
          <input type="email" className="input-field" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
          <input className="input-field" value={form.phoneNumber} onChange={set('phoneNumber')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Department *</label>
          <input className="input-field" value={form.department} onChange={set('department')} required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Year Level *</label>
          <select className="input-field" value={form.yearLevel} onChange={set('yearLevel')} required>
            <option value="">Select year</option>
            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Student'}
        </button>
      </div>
    </form>
  )
}

export default function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const { toast, show } = useToast()

  const load = useCallback(() => {
    setLoading(true)
    studentService.getAll(search ? { search } : {})
      .then(setStudents)
      .catch(() => show('Failed to load students', 'error'))
      .finally(() => setLoading(false))
  }, [search])

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [load])

  const openCreate = () => { setEditing(null); setModalOpen(true) }
  const openEdit = (s) => {
    setEditing({ ...s, yearLevel: String(s.yearLevel) })
    setModalOpen(true)
  }

  const handleSubmit = async (data) => {
    setSaving(true)
    try {
      if (editing) {
        await studentService.update(editing.id, data)
        show('Student updated successfully')
      } else {
        await studentService.create(data)
        show('Student added successfully')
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
      await studentService.delete(id)
      show('Student deleted')
      setDeleteId(null)
      load()
    } catch (e) {
      show(e.message, 'error')
    }
  }

  const handleToggle = async (id) => {
    try {
      await studentService.toggleActive(id)
      load()
    } catch (e) {
      show(e.message, 'error')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Students</h2>
          <p className="text-gray-500 text-sm">{students.length} student{students.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add Student</button>
      </div>

      <div className="card p-4">
        <input
          className="input-field max-w-sm"
          placeholder="Search by name or student ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : students.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-3xl mb-2">👥</p>
            <p>No students found. <button className="text-blue-600 underline" onClick={openCreate}>Add one</button>.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Student ID', 'Name', 'Department', 'Year', 'Section', 'Attendance', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-blue-700 font-semibold">{s.studentId}</td>
                  <td className="px-4 py-3 font-medium">{s.firstName} {s.lastName}</td>
                  <td className="px-4 py-3 text-gray-600">{s.department}</td>
                  <td className="px-4 py-3 text-gray-600">Year {s.yearLevel}</td>
                  <td className="px-4 py-3 text-gray-600">{s.section || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${s.attendancePercentage >= 75 ? 'bg-green-500' : 'bg-red-500'}`}
                          style={{ width: `${Math.min(s.attendancePercentage, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-600">{s.attendancePercentage.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggle(s.id)}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${s.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {s.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => setDeleteId(s.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Student' : 'Add New Student'}>
        <StudentForm key={editing?.id ?? 'new'} initial={editing} onSubmit={handleSubmit} loading={saving} />
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Student" size="sm">
        <p className="text-gray-600 mb-4">This will permanently delete the student and all their attendance records.</p>
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
          <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
        </div>
      </Modal>

      <Toast toast={toast} />
    </div>
  )
}

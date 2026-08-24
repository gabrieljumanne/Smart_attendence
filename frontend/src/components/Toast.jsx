import { useEffect, useState } from 'react'

export function useToast() {
  const [toast, setToast] = useState(null)

  const show = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  return { toast, show }
}

export default function Toast({ toast }) {
  if (!toast) return null
  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600',
  }
  return (
    <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl text-white text-sm font-medium shadow-lg transition-all ${colors[toast.type]}`}>
      {toast.message}
    </div>
  )
}

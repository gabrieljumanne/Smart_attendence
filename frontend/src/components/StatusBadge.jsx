const colorMap = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  blue: 'bg-blue-100 text-blue-800',
}

export default function StatusBadge({ status, label, color }) {
  const resolvedColor = color || {
    PRESENT: 'green', ABSENT: 'red', LATE: 'yellow', EXCUSED: 'blue'
  }[status] || 'blue'

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colorMap[resolvedColor]}`}>
      {label || status}
    </span>
  )
}

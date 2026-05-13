import { useEffect, useState } from 'react'
import { Trash2, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react'
import { scanApi } from '../services/api'
import ResultCard from '../components/ResultCard'

const VERDICT_BADGE = {
  safe: 'bg-emerald-900 text-emerald-300',
  suspicious: 'bg-yellow-900 text-yellow-300',
  malicious: 'bg-red-900 text-red-300',
  unknown: 'bg-slate-700 text-slate-300',
}

export default function History() {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    scanApi.history()
      .then(({ data }) => setScans(data))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    await scanApi.delete(id)
    setScans((s) => s.filter((x) => x.id !== id))
    if (expanded === id) setExpanded(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        Loading history…
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-6">Scan History</h1>

      {scans.length === 0 ? (
        <div className="text-center text-slate-400 py-20">
          No scans yet. Go to the <span className="text-indigo-400">Scan</span> page to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {scans.map((scan) => (
            <div
              key={scan.id}
              className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${VERDICT_BADGE[scan.verdict]}`}>
                  {scan.verdict}
                </span>
                <span className="text-slate-300 text-sm font-mono truncate flex-1">
                  {scan.raw_content}
                </span>
                <span className="text-slate-500 text-xs whitespace-nowrap hidden sm:block">
                  {new Date(scan.scanned_at).toLocaleString()}
                </span>
                <button
                  onClick={() => setExpanded(expanded === scan.id ? null : scan.id)}
                  className="text-slate-400 hover:text-white transition-colors p-1"
                >
                  {expanded === scan.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                <button
                  onClick={() => handleDelete(scan.id)}
                  className="text-slate-500 hover:text-red-400 transition-colors p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {expanded === scan.id && (
                <div className="px-4 pb-4">
                  <ResultCard result={scan} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

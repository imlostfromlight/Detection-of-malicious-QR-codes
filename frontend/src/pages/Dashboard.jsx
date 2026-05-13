import { useEffect, useState } from 'react'
import { ShieldCheck, ShieldAlert, ShieldX, ScanLine } from 'lucide-react'
import { scanApi } from '../services/api'
import ResultCard from '../components/ResultCard'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    scanApi.stats()
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading…</div>
  }

  const safePercent = stats.total ? Math.round((stats.safe / stats.total) * 100) : 0
  const maliciousPercent = stats.total ? Math.round((stats.malicious / stats.total) * 100) : 0
  const suspiciousPercent = stats.total ? Math.round((stats.suspicious / stats.total) * 100) : 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        <StatCard
          icon={ScanLine}
          label="Total Scans"
          value={stats.total}
          color="bg-indigo-900/50 text-indigo-400"
        />
        <StatCard
          icon={ShieldCheck}
          label="Safe"
          value={stats.safe}
          color="bg-emerald-900/50 text-emerald-400"
        />
        <StatCard
          icon={ShieldAlert}
          label="Suspicious"
          value={stats.suspicious}
          color="bg-yellow-900/50 text-yellow-400"
        />
        <StatCard
          icon={ShieldX}
          label="Malicious"
          value={stats.malicious}
          color="bg-red-900/50 text-red-400"
        />
      </div>

      {/* Distribution bar */}
      {stats.total > 0 && (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 mb-8">
          <h2 className="text-white font-semibold mb-4">Verdict distribution</h2>
          <div className="flex rounded-full overflow-hidden h-4 mb-3">
            {safePercent > 0 && (
              <div className="bg-emerald-500" style={{ width: `${safePercent}%` }} />
            )}
            {suspiciousPercent > 0 && (
              <div className="bg-yellow-500" style={{ width: `${suspiciousPercent}%` }} />
            )}
            {maliciousPercent > 0 && (
              <div className="bg-red-500" style={{ width: `${maliciousPercent}%` }} />
            )}
          </div>
          <div className="flex gap-5 text-sm text-slate-400">
            <span><span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full mr-1.5" />Safe {safePercent}%</span>
            <span><span className="inline-block w-2.5 h-2.5 bg-yellow-500 rounded-full mr-1.5" />Suspicious {suspiciousPercent}%</span>
            <span><span className="inline-block w-2.5 h-2.5 bg-red-500 rounded-full mr-1.5" />Malicious {maliciousPercent}%</span>
          </div>
        </div>
      )}

      {/* Recent scans */}
      <div>
        <h2 className="text-white font-semibold mb-4">Recent scans</h2>
        {stats.recent.length === 0 ? (
          <p className="text-slate-400">No scans yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.recent.map((scan) => (
              <ResultCard key={scan.id} result={scan} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

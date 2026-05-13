import { ShieldCheck, ShieldAlert, ShieldX, HelpCircle } from 'lucide-react'

const VERDICT_CONFIG = {
  safe: {
    icon: ShieldCheck,
    color: 'text-emerald-400',
    bg: 'bg-emerald-950 border-emerald-700',
    label: 'Safe',
  },
  suspicious: {
    icon: ShieldAlert,
    color: 'text-yellow-400',
    bg: 'bg-yellow-950 border-yellow-700',
    label: 'Suspicious',
  },
  malicious: {
    icon: ShieldX,
    color: 'text-red-400',
    bg: 'bg-red-950 border-red-700',
    label: 'Malicious',
  },
  unknown: {
    icon: HelpCircle,
    color: 'text-slate-400',
    bg: 'bg-slate-800 border-slate-600',
    label: 'Unknown',
  },
}

export default function ResultCard({ result }) {
  const cfg = VERDICT_CONFIG[result.verdict] ?? VERDICT_CONFIG.unknown
  const Icon = cfg.icon

  return (
    <div className={`rounded-2xl border p-6 ${cfg.bg}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Icon size={32} className={cfg.color} />
        <div>
          <p className={`text-2xl font-bold ${cfg.color}`}>{cfg.label}</p>
          <p className="text-slate-400 text-sm">Threat score: {result.threat_score}/100</p>
        </div>
        <div className="ml-auto">
          <div className="w-16 h-16 relative">
            <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e293b" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke={result.threat_score >= 60 ? '#f87171' : result.threat_score >= 25 ? '#facc15' : '#34d399'}
                strokeWidth="3"
                strokeDasharray={`${result.threat_score} ${100 - result.threat_score}`}
              />
            </svg>
            <span className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${cfg.color}`}>
              {result.threat_score}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <p className="text-xs text-slate-500 mb-1">Decoded content</p>
        <p className="text-slate-300 text-sm break-all font-mono bg-slate-900 rounded-lg px-3 py-2">
          {result.raw_content}
        </p>
      </div>

      {/* Engine results */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <EngineBox title="Heuristics" data={result.heuristics_result} />
        <EngineBox title="VirusTotal" data={result.virustotal_result} />
        <EngineBox title="Safe Browsing" data={result.google_safebrowsing_result} />
      </div>
    </div>
  )
}

function EngineBox({ title, data }) {
  if (!data) return null

  const available = data.available !== false
  const verdict = data.verdict ?? 'safe'
  const verdictColor = verdict === 'malicious'
    ? 'text-red-400'
    : verdict === 'suspicious'
    ? 'text-yellow-400'
    : 'text-emerald-400'

  return (
    <div className="bg-slate-900 rounded-xl p-3 text-sm">
      <p className="font-semibold text-slate-300 mb-1">{title}</p>
      {!available ? (
        <p className="text-slate-500 text-xs">API key not configured</p>
      ) : data.error ? (
        <p className="text-red-400 text-xs">{data.error}</p>
      ) : (
        <>
          <p className={`font-bold capitalize ${verdictColor}`}>{verdict}</p>
          {data.flags?.length > 0 && (
            <ul className="mt-1 space-y-0.5">
              {data.flags.map((f) => (
                <li key={f} className="text-xs text-slate-400">• {f.replace(/_/g, ' ')}</li>
              ))}
            </ul>
          )}
          {data.malicious !== undefined && (
            <p className="text-xs text-slate-400 mt-1">
              {data.malicious} malicious / {data.total_engines} engines
            </p>
          )}
          {data.threat_types?.length > 0 && (
            <ul className="mt-1 space-y-0.5">
              {data.threat_types.map((t) => (
                <li key={t} className="text-xs text-slate-400">• {t}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

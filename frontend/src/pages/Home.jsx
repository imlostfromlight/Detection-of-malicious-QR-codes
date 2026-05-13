import { useState, useCallback } from 'react'
import { Upload, Link2, Camera, Loader2 } from 'lucide-react'
import { scanApi } from '../services/api'
import ResultCard from '../components/ResultCard'
import WebcamScanner from '../components/WebcamScanner'

const TABS = [
  { id: 'url', label: 'Paste URL', icon: Link2 },
  { id: 'image', label: 'Upload Image', icon: Upload },
  { id: 'webcam', label: 'Camera', icon: Camera },
]

export default function Home() {
  const [tab, setTab] = useState('url')
  const [urlInput, setUrlInput] = useState('')
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const handleScan = async () => {
    setError('')
    setResult(null)
    setLoading(true)
    try {
      let res
      if (tab === 'url') {
        if (!urlInput.trim()) throw new Error('Enter a URL or QR content')
        res = await scanApi.scanUrl(urlInput.trim(), 'url')
      } else if (tab === 'image' && file) {
        res = await scanApi.scanImage(file)
      } else {
        throw new Error('Nothing to scan')
      }
      setResult(res.data)
    } catch (err) {
      setError(
        err.response?.data?.error ??
        err.response?.data?.detail ??
        err.message ??
        'Scan failed'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleWebcamDetected = useCallback(async (file) => {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      const res = await scanApi.scanImage(file)
      setResult(res.data)
    } catch (err) {
      if (err.response?.status !== 422) {
        setError(err.response?.data?.error ?? 'Scan failed')
      }
    } finally {
      setLoading(false)
    }
  }, [loading])

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) { setFile(f); setTab('image') }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">QR Code Scanner</h1>
        <p className="text-slate-400">Detect phishing, malware, and suspicious links hidden in QR codes</p>
      </div>

      {/* Tab bar */}
      <div className="flex bg-slate-800 rounded-xl p-1 mb-6 gap-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setResult(null); setError('') }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              tab === id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {/* Input panel */}
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 mb-6">
        {tab === 'url' && (
          <div>
            <label className="block text-slate-300 text-sm mb-2">URL or QR content</label>
            <textarea
              rows={3}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com or paste any QR code text…"
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 resize-none focus:outline-none focus:border-indigo-500 transition-colors font-mono text-sm"
            />
          </div>
        )}

        {tab === 'image' && (
          <div
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
              dragOver ? 'border-indigo-400 bg-indigo-950/30' : 'border-slate-600 hover:border-slate-500'
            }`}
            onClick={() => document.getElementById('file-input').click()}
          >
            <Upload size={36} className="text-slate-500 mx-auto mb-3" />
            <p className="text-slate-300 font-medium">Drop image here or click to upload</p>
            <p className="text-slate-500 text-sm mt-1">PNG, JPG, WEBP — max 5 MB</p>
            {file && (
              <p className="text-indigo-400 text-sm mt-3 font-mono">{file.name}</p>
            )}
            <input
              id="file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>
        )}

        {tab === 'webcam' && (
          <WebcamScanner onDetected={handleWebcamDetected} />
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-950 border border-red-700 text-red-300 rounded-xl px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      {/* Scan button (not shown for webcam tab) */}
      {tab !== 'webcam' && (
        <button
          onClick={handleScan}
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 mb-8"
        >
          {loading ? <><Loader2 size={18} className="animate-spin" /> Scanning…</> : 'Scan'}
        </button>
      )}

      {/* Result */}
      {result && <ResultCard result={result} />}
    </div>
  )
}

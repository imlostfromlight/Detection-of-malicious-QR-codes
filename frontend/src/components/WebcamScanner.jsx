import { useRef, useEffect, useState, useCallback } from 'react'
import Webcam from 'react-webcam'
import { Camera, CameraOff } from 'lucide-react'

export default function WebcamScanner({ onDetected }) {
  const webcamRef = useRef(null)
  const [active, setActive] = useState(false)
  const [error, setError] = useState(null)
  const intervalRef = useRef(null)

  const capture = useCallback(async () => {
    if (!webcamRef.current) return
    const imageSrc = webcamRef.current.getScreenshot()
    if (!imageSrc) return

    const base64 = imageSrc.split(',')[1]
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    const blob = new Blob([bytes], { type: 'image/jpeg' })
    const file = new File([blob], 'webcam.jpg', { type: 'image/jpeg' })
    onDetected(file)
  }, [onDetected])

  useEffect(() => {
    if (active) {
      intervalRef.current = setInterval(capture, 1500)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [active, capture])

  return (
    <div className="flex flex-col items-center gap-3">
      {active && (
        <div className="relative rounded-xl overflow-hidden border border-slate-600 w-full max-w-sm">
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={{ facingMode: 'environment' }}
            className="w-full"
            onUserMediaError={(e) => {
              setError('Camera access denied or unavailable')
              setActive(false)
            }}
          />
          <div className="absolute inset-0 border-4 border-indigo-500/30 pointer-events-none rounded-xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-2 border-indigo-400 rounded-lg pointer-events-none" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <button
        onClick={() => setActive((a) => !a)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
          active
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
        }`}
      >
        {active ? <CameraOff size={18} /> : <Camera size={18} />}
        {active ? 'Stop Camera' : 'Start Camera'}
      </button>
      {active && (
        <p className="text-slate-500 text-xs">Point camera at a QR code — scanning every 1.5s</p>
      )}
    </div>
  )
}

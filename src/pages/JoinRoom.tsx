import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { API_URL } from '@/config'

export default function JoinRoom() {
  const [code, setCode] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { code: paramCode } = useParams()

  // Support invitation URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const urlCode = urlParams.get('room')
    if (urlCode) {
      setCode(urlCode.toUpperCase())
    }
    // Also check params route
    if (paramCode) {
      setCode(paramCode.toUpperCase())
    }
  }, [paramCode])

  const joinRoom = async () => {
    const codeToUse = code.trim().toUpperCase()
    if (!codeToUse) {
      setError('Room code is required')
      return
    }

    if (!displayName.trim()) {
      setError('Display name is required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/rooms/${codeToUse}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ roomCode: codeToUse, displayName: displayName.trim() }),
      })

      const data = await response.json()

      if (!data.success) {
        // Handle specific error codes
        let errorMessage = data.error?.message || 'Failed to join room'
        if (data.error?.code === 'ROOM_EXPIRED') {
          errorMessage = 'This room has expired. Please create a new one.'
        } else if (data.error?.code === 'ROOM_FULL') {
          errorMessage = 'This room is full (maximum 2 participants).'
        } else if (data.error?.code === 'DUPLICATE_JOIN') {
          errorMessage = 'You are already in this room.'
        } else if (data.error?.code === 'ROOM_NOT_FOUND') {
          errorMessage = 'Room not found. Please check the code and try again.'
        } else if (data.error?.code === 'INVALID_ROOM_CODE') {
          errorMessage = 'Invalid room code. Codes are 6 characters (A-Z, 0-9).'
        }
        setError(errorMessage)
        setLoading(false)
        return
      }

      const { roomCode, participantToken, participantRole } = data.data

      // Store room info for use across pages
      localStorage.setItem('currentRoomCode', roomCode)
      localStorage.setItem('currentParticipantToken', participantToken)
      localStorage.setItem('currentParticipantRole', participantRole)

      setLoading(false)

      // Navigate to waiting room - handles both new join and reconnect
      navigate(`/room/${roomCode}/waiting`)
    } catch (err) {
      console.error('Join room error:', err)
      setError('Failed to connect to backend. Is the server running?')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 shadow-soft">
        <div className="inline-flex items-center gap-sm text-light-on-surface mb-6">
          <span className="font-headline text-headline-md" data-design-text-token="headline-md">Pillowfort</span>
          <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
        </div>
        <h1 className="font-headline text-headline-lg text-light-on-surface mb-2" data-design-text-token="headline-lg">Join a room</h1>
        <p className="text-light-on-surface-variant mb-6">Enter the room code from your person.</p>

        {error && (
          <div className="bg-light-error border border-light-error-variant rounded-lg p-4 mb-6 text-light-on-error mb-6">
            {error}
          </div>
        )}

        <form onSubmit={(e) => {
          e.preventDefault()
          joinRoom()
        }} className="flex flex-col gap-4">
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-light-on-surface-variant font-label text-label-sm mb-1" data-design-text-token="label-sm">Room Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-full px-4 py-3 rounded-lg border border-light-outline bg-light-surface-container-lowest text-light-on-surface text-center text-xl font-mono tracking-widest placeholder:text-light-on-surface-variant"
                placeholder="A1B2C3"
                autoComplete="off"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-light-on-surface-variant font-label text-label-sm mb-1" data-design-text-token="label-sm">Your Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                className="w-full px-4 py-3 rounded-lg border border-light-outline bg-light-surface-container-lowest text-light-on-surface text-center text-xl font-mono tracking-widest placeholder:text-light-on-surface-variant"
                placeholder="Your Name"
                autoComplete="name"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-soft hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
            {loading ? 'Joining...' : 'Join room'}
          </button>
        </form>

        <div className="mt-4 text-sm text-light-on-surface-variant">
          <p>Or paste an invitation URL:</p>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            className="w-full px-4 py-3 rounded-lg border border-light-outline bg-light-surface-container-lowest text-light-on-surface text-center text-xl font-mono tracking-widest placeholder:text-light-on-surface-variant"
            placeholder="AB12CD"
          />
        </div>

        <button onClick={() => navigate('/')} className="block mt-4 font-label text-label-lg text-light-secondary hover:underline">Back to home</button>
      </div>
    </div>
  )
}
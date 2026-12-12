import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '@/config'

export default function CreateRoom() {
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const createRoom = async () => {
    if (!displayName.trim()) {
      setError('Display name is required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ displayName: displayName.trim() }),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error?.message || 'Failed to create room')
        setLoading(false)
        return
      }

      // Store room code and token in localStorage for use across pages
      const { roomCode, roomId, participantToken, participantRole } = data.data
      localStorage.setItem('currentRoomCode', roomCode)
      localStorage.setItem('currentRoomId', roomId)
      localStorage.setItem('currentParticipantToken', participantToken)
      localStorage.setItem('currentParticipantRole', participantRole)

      setLoading(false)
      navigate(`/room/${roomCode}/waiting`)
    } catch (err) {
      console.error('Create room error:', err)
      setError('Failed to connect to backend. Is the server running?')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 shadow-soft text-center">
        <div className="inline-flex items-center gap-sm text-light-on-surface mb-6">
          <span className="font-headline text-headline-md" data-design-text-token="headline-md">Pillowfort</span>
          <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
        </div>
        <h1 className="font-headline text-headline-lg text-light-on-surface mb-2" data-design-text-token="headline-lg">Create a private room</h1>
        <p className="text-light-on-surface-variant mb-8">Start a new photobooth session and invite your person.</p>

        {error && (
          <div className="bg-light-error border border-light-error-variant rounded-lg p-4 mb-6 text-light-on-error mb-6">
            {error}
          </div>
        )}

        <div className="mb-6 text-left">
          <label className="block text-light-on-surface-variant font-label text-label-sm mb-2" data-design-text-token="label-sm">
            Your name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={50}
            className="w-full px-4 py-3 rounded-lg border border-light-outline bg-light-surface-container-lowest text-light-on-surface text-center text-xl font-mono tracking-widest placeholder:text-light-on-surface-variant"
            placeholder="Alice"
            autoComplete="name"
            required
            autoFocus
          />
        </div>

        <button
          onClick={createRoom}
          disabled={loading}
          className="w-full px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-soft hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
          {loading ? 'Creating room...' : 'Create room'}
        </button>

        <button onClick={() => navigate('/')} className="block mt-4 font-label text-label-lg text-light-secondary hover:underline">Back to home</button>
      </div>
    </div>
  )
}
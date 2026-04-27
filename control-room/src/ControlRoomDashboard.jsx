import { useState, useEffect, useCallback, useRef } from 'react'

const API = 'http://localhost:5001/api'
const POLL_MS = 200

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;700&family=JetBrains+Mono:wght@400;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body, #root {
    background: #080b0f;
    min-height: 100vh;
    font-family: 'Rajdhani', sans-serif;
  }

  @keyframes pulse-red {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.6; }
  }

  @keyframes blink-dot {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }

  .session-active-banner {
    animation: pulse-red 2s ease-in-out infinite;
  }

  .blink { animation: blink-dot 1s step-end infinite; }

  .room-card {
    background: #0f1318;
    border: 1px solid #1e2530;
    border-radius: 10px;
    padding: 24px 28px 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: border-color 0.3s, background 0.3s;
    position: relative;
    overflow: hidden;
  }

  .room-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: #1e2530;
    transition: background 0.3s;
  }

  .room-card.danger {
    background: #140a0a;
    border-color: #7f1d1d;
  }

  .room-card.danger::before { background: #dc2626; }

  .room-card.safe {
    background: #0a110d;
    border-color: #14532d;
  }

  .room-card.safe::before { background: #16a34a; }

  .headcount-number {
    font-family: 'JetBrains Mono', monospace;
    font-size: 72px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -2px;
  }

  .headcount-number.danger { color: #ef4444; }
  .headcount-number.safe   { color: #22c55e; }
  .headcount-number.neutral { color: #e2e8f0; }

  .capacity-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 18px;
    color: #64748b;
    letter-spacing: 0;
  }

  .room-name {
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #475569;
  }

  .fill-bar-track {
    height: 4px;
    background: #1e2530;
    border-radius: 2px;
    overflow: hidden;
  }

  .fill-bar-inner {
    height: 100%;
    border-radius: 2px;
    transition: width 0.5s ease;
  }

  .btn-activate {
    background: #dc2626;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 14px 32px;
    font-family: 'Rajdhani', sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
  }

  .btn-activate:hover   { background: #b91c1c; }
  .btn-activate:active  { transform: scale(0.97); }
  .btn-activate:disabled { background: #374151; color: #6b7280; cursor: default; }

  .btn-deactivate {
    background: transparent;
    color: #94a3b8;
    border: 1px solid #334155;
    border-radius: 8px;
    padding: 14px 32px;
    font-family: 'Rajdhani', sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: border-color 0.2s, color 0.2s, transform 0.1s;
  }

  .btn-deactivate:hover  { border-color: #94a3b8; color: #e2e8f0; }
  .btn-deactivate:active { transform: scale(0.97); }

  .btn-confirm-yes {
    background: #dc2626;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 12px 28px;
    font-family: 'Rajdhani', sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: background 0.2s;
  }

  .btn-confirm-yes:hover { background: #b91c1c; }

  .btn-confirm-no {
    background: transparent;
    color: #94a3b8;
    border: 1px solid #334155;
    border-radius: 8px;
    padding: 12px 28px;
    font-family: 'Rajdhani', sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: border-color 0.2s;
  }

  .btn-confirm-no:hover { border-color: #94a3b8; }

  .tab-btn {
    background: transparent;
    color: #64748b;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 12px 24px;
    font-family: 'Rajdhani', sans-serif;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
  }

  .tab-btn:hover { color: #94a3b8; }

  .tab-btn.active {
    color: #e2e8f0;
    border-bottom-color: #dc2626;
  }

  .history-session-card {
    background: #0f1318;
    border: 1px solid #1e2530;
    border-radius: 10px;
    padding: 20px 24px;
    margin-bottom: 16px;
  }

  .history-room-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #1e2530;
  }

  .history-room-item:last-child { border-bottom: none; }

  .completion-badge {
    background: #14532d;
    color: #22c55e;
    padding: 4px 10px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 700;
  }

  .incomplete-badge {
    background: #450a0a;
    color: #ef4444;
    padding: 4px 10px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 700;
  }
`

// Format duration in mm:ss or hh:mm:ss
function formatDuration(ms) {
  if (!ms) return '--:--'
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

// Calculate duration from start time to completion time
function calculateDuration(startTime, completedAt) {
  if (!startTime || !completedAt) return null
  return new Date(completedAt) - new Date(startTime)
}

function RoomCard({ room, sessionActive, sessionStartTime }) {
  const [currentTime, setCurrentTime] = useState(() => Date.now())
  const intervalRef = useRef(null)

  useEffect(() => {
    if (sessionActive && room.completed_at) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return () => {}
    }
    if (sessionActive && !room.completed_at) {
      intervalRef.current = setInterval(() => setCurrentTime(Date.now()), 1000)
      return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
    }
    return () => {}
  }, [sessionActive, room.completed_at])

  const pct = room.total_capacity > 0 ? room.current_headcount / room.total_capacity : 0
  const atCapacity = room.current_headcount >= room.total_capacity

  let variant = 'neutral'
  if (sessionActive) variant = atCapacity ? 'safe' : 'danger'

  const barColor = variant === 'danger' ? '#dc2626' : variant === 'safe' ? '#16a34a' : '#3b82f6'

  // Calculate completion timer
  const completionTime = room.completed_at 
    ? calculateDuration(sessionStartTime, room.completed_at)
    : (sessionActive && sessionStartTime ? currentTime - new Date(sessionStartTime).getTime() : null)

  return (
    <div className={`room-card ${sessionActive ? variant : ''}`}>
      <p className="room-name">{room.name}</p>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span className={`headcount-number ${sessionActive ? variant : 'neutral'}`}>
          {room.current_headcount}
        </span>
        <span className="capacity-label">/ {room.total_capacity}</span>
      </div>

      <div className="fill-bar-track">
        <div
          className="fill-bar-inner"
          style={{ width: `${Math.min(pct * 100, 100)}%`, background: barColor }}
        />
      </div>

      {/* Completion Timer */}
      {sessionActive && (
        <div style={{ 
          marginTop: 8, 
          padding: '10px 12px', 
          background: atCapacity ? '#0a110d' : '#140a0a', 
          borderRadius: 6,
          border: `1px solid ${atCapacity ? '#14532d' : '#7f1d1d'}`
        }}>
          <span style={{ fontSize: 10, letterSpacing: '0.1em', color: '#64748b', textTransform: 'uppercase' }}>
            {atCapacity ? 'Completed in' : 'Time elapsed'}
          </span>
          <div style={{ 
            fontFamily: "'JetBrains Mono', monospace", 
            fontSize: 24, 
            fontWeight: 700,
            color: atCapacity ? '#22c55e' : '#ef4444',
            marginTop: 4
          }}>
            {formatDuration(completionTime)}
          </div>
        </div>
      )}

      {sessionActive && !atCapacity && (
        <p style={{ fontSize: 13, color: '#ef4444', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.03em' }}>
          {room.total_capacity - room.current_headcount} MISSING
        </p>
      )}

      {sessionActive && atCapacity && (
        <p style={{ fontSize: 13, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.03em' }}>
          ALL ACCOUNTED FOR
        </p>
      )}
    </div>
  )
}

function ConfirmModal({ onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 50,
    }}>
      <div style={{
        background: '#0f1318',
        border: '1px solid #dc2626',
        borderRadius: 12,
        padding: '36px 40px',
        maxWidth: 440,
        width: '90%',
      }}>
        <p style={{ fontSize: 11, letterSpacing: '0.15em', color: '#dc2626', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
          Confirm deactivation
        </p>
        <p style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.4, marginBottom: 10 }}>
          End the active emergency session?
        </p>
        <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 32 }}>
          This will close the current session and stop all live tracking. This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-confirm-yes" onClick={onConfirm}>
            Yes, deactivate
          </button>
          <button className="btn-confirm-no" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// History Tab Component
function HistoryTab({ sessions }) {
  const formatDateTime = (isoString) => {
    if (!isoString) return 'N/A'
    const date = new Date(isoString)
    return date.toLocaleString('en-GB', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit'
    })
  }

  if (sessions.length === 0) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ color: '#64748b', fontFamily: "'JetBrains Mono', monospace", fontSize: 14 }}>
          No previous sessions found
        </p>
      </div>
    )
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1350, width: '100%', margin: '0 auto' }}>
      {sessions.map((session) => {
        const allCompleted = session.rooms?.every(r => r.completed_at) || false
        const completedRooms = session.rooms?.filter(r => r.completed_at) || []
        const totalCompletionTime = completedRooms.reduce((sum, r) => {
          const duration = calculateDuration(session.started_at, r.completed_at)
          return sum + (duration || 0)
        }, 0)

        return (
          <div key={session.session_id} className="history-session-card">
            {/* Header with Session ID and Status */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 10, letterSpacing: '0.15em', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                  SESSION ID:
                </span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#fca5a5', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {session.session_id.substring(0, 8)}...
                </span>
              </div>
              
              {/* Status Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {allCompleted ? (
                  <span style={{ background: '#14532d', color: '#22c55e', padding: '4px 12px', borderRadius: 4, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    ✓ All Rooms Complete
                  </span>
                ) : (
                  <span style={{ background: '#450a0a', color: '#ef4444', padding: '4px 12px', borderRadius: 4, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    ✗ Incomplete
                  </span>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div style={{ background: '#0b0e13', padding: 12, borderRadius: 8, marginBottom: 16, borderLeft: `3px solid ${allCompleted ? '#14532d' : '#450a0a'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <p style={{ fontSize: 10, letterSpacing: '0.1em', color: '#64748b', textTransform: 'uppercase', marginBottom: 4 }}>
                    Started
                  </p>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: '#e2e8f0' }}>
                    {formatDateTime(session.started_at)}
                  </p>
                </div>
                
                <div style={{ fontSize: 20, color: '#64748b' }}>→</div>
                
                <div>
                  <p style={{ fontSize: 10, letterSpacing: '0.1em', color: '#64748b', textTransform: 'uppercase', marginBottom: 4 }}>
                    Ended
                  </p>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: '#e2e8f0' }}>
                    {formatDateTime(session.ended_at)}
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 10, letterSpacing: '0.1em', color: '#64748b', textTransform: 'uppercase', marginBottom: 4 }}>
                    Total Time
                  </p>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>
                    {calculateDuration(session.started_at, session.ended_at) ? formatDuration(calculateDuration(session.started_at, session.ended_at)) : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Rooms List */}
            <div style={{ borderTop: '1px solid #1e2530', paddingTop: 12 }}>
              {session.rooms?.map((room) => {
                const isComplete = !!room.completed_at
                const duration = calculateDuration(session.started_at, room.completed_at)
                
                return (
                  <div key={room.id} className="history-room-item">
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 4 }}>
                        {room.name}
                      </p>
                      <p style={{ fontSize: 12, color: '#64748b' }}>
                        {room.final_headcount} / {room.total_capacity} accounted
                      </p>
                    </div>
                    <div>
                      {isComplete ? (
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: 10, letterSpacing: '0.1em', color: '#22c55e', textTransform: 'uppercase', marginBottom: 2, fontWeight: 600 }}>
                            Completed
                          </p>
                          <span className="completion-badge">
                            {formatDuration(duration)}
                          </span>
                        </div>
                      ) : (
                        <span className="incomplete-badge">
                          ✗ Not completed
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function ControlRoomDashboard() {
  const [rooms, setRooms] = useState([])
  const [sessionActive, setSessionActive] = useState(false)
  const [sessionData, setSessionData] = useState(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('live')
  const [historySessions, setHistorySessions] = useState([])
  const [currentTime, setCurrentTime] = useState(() => Date.now())
  const intervalRef = useRef(null)
  const historyIntervalRef = useRef(null)

  const fetchRooms = useCallback(async () => {
    try {
      const res = await fetch(`${API}/rooms`)
      if (!res.ok) throw new Error(`Rooms fetch failed: ${res.status}`)
      const data = await res.json()
      setRooms(Array.isArray(data) ? data : data.rooms || [])
      setError(null)
    } catch (err) {
      setError(err.message)
      setRooms([])
    }
  }, [])

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch(`${API}/emergency-sessions/active`)
      if (res.status === 404) { setSessionActive(false); setSessionData(null); return }
      if (!res.ok) throw new Error(`Session fetch failed: ${res.status}`)
      const data = await res.json()
      setSessionData(data)
      setSessionActive(true)
    } catch {
      // Silently handle 404 and network errors when no active session
      setSessionActive(false)
      setSessionData(null)
    }
  }, [])

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API}/emergency-sessions`)
      if (!res.ok) throw new Error(`History fetch failed: ${res.status}`)
      const data = await res.json()
      setHistorySessions(data)
    } catch (e) {
      console.error('History fetch error:', e.message)
    }
  }, [])

  const poll = useCallback(() => {
    fetchRooms()
    fetchSession()
  }, [fetchRooms, fetchSession])

  useEffect(() => {
    poll()
    intervalRef.current = setInterval(poll, POLL_MS)
    return () => clearInterval(intervalRef.current)
  }, [poll])

  // Update current time for timers
  useEffect(() => {
    if (sessionActive) {
      const timerInterval = setInterval(() => setCurrentTime(Date.now()), 1000)
      return () => clearInterval(timerInterval)
    }
    return () => {}
  }, [sessionActive])

  // Fetch history when switching to history tab
  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory()
      historyIntervalRef.current = setInterval(fetchHistory, 10000)
      return () => clearInterval(historyIntervalRef.current)
    }
  }, [activeTab, fetchHistory])

  // Calculate global completion time
  const getGlobalCompletionTime = () => {
    if (!sessionData?.started_at) return null
    const completedRooms = rooms.filter(r => r.completed_at)
    if (completedRooms.length === 0) return null
    
    // Find the latest completion time across all rooms
    const latestCompletion = completedRooms.reduce((latest, room) => {
      if (!room.completed_at) return latest
      const roomTime = new Date(room.completed_at).getTime()
      return (!latest || roomTime > latest) ? roomTime : latest
    }, null)
    
    if (!latestCompletion) return null
    return latestCompletion - new Date(sessionData.started_at).getTime()
  }

  const activateSession = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/emergency-sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!res.ok) throw new Error(`Activate failed: ${res.status}`)
      const data = await res.json()
      setSessionData(data)
      setSessionActive(true)
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const deactivateSession = async () => {
    setConfirmDeactivate(false)
    setLoading(true)
    try {
      const res = await fetch(`${API}/emergency-sessions/active`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed' }),
      })
      if (!res.ok) throw new Error(`Deactivate failed: ${res.status}`)
      setSessionActive(false)
      setSessionData(null)
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const totalHeadcount = (rooms || []).reduce((s, r) => s + (r.current_headcount || 0), 0)
  const totalCapacity  = (rooms || []).reduce((s, r) => s + (r.total_capacity || 0), 0)
  const roomsAtRisk    = sessionActive ? (rooms || []).filter(r => (r.current_headcount || 0) < (r.total_capacity || 0)).length : 0
  const roomsCompleted = sessionActive ? (rooms || []).filter(r => r.completed_at).length : 0
  const allRoomsCompleted = sessionActive && roomsCompleted === (rooms || []).length && (rooms || []).length > 0

  // Calculate global timer
  const globalTimer = sessionActive 
    ? (allRoomsCompleted 
        ? getGlobalCompletionTime() 
        : (sessionData?.started_at ? currentTime - new Date(sessionData.started_at).getTime() : null))
    : null

  return (
    <>
      <style>{css}</style>

      {confirmDeactivate && (
        <ConfirmModal
          onConfirm={deactivateSession}
          onCancel={() => setConfirmDeactivate(false)}
        />
      )}

      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        {/* ── Top session banner ── */}
        <div
          className={sessionActive ? 'session-active-banner' : ''}
          style={{
            background: sessionActive ? '#7f1d1d' : '#0f1318',
            borderBottom: `1px solid ${sessionActive ? '#dc2626' : '#1e2530'}`,
            padding: '14px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {sessionActive && (
              <span className="blink" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#f87171' }} />
            )}
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: sessionActive ? '#fca5a5' : '#475569',
              textTransform: 'uppercase',
            }}>
              {sessionActive ? 'Emergency session active' : 'No active session'}
            </span>
            {sessionData?.started_at && (
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#f87171', opacity: 0.7 }}>
                since {new Date(sessionData.started_at).toLocaleTimeString()}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {!sessionActive && (
              <button className="btn-activate" onClick={activateSession} disabled={loading}>
                {loading ? 'Activating…' : 'Activate Session'}
              </button>
            )}
            {sessionActive && (
              <button className="btn-deactivate" onClick={() => setConfirmDeactivate(true)} disabled={loading}>
                {loading ? 'Deactivating…' : 'Deactivate'}
              </button>
            )}
          </div>
        </div>

        {/* ── Tab Navigation ── */}
        <div style={{
          background: '#0b0e13',
          borderBottom: '1px solid #1e2530',
          display: 'flex',
          padding: '0 32px',
        }}>
          <button 
            className={`tab-btn ${activeTab === 'live' ? 'active' : ''}`}
            onClick={() => setActiveTab('live')}
          >
            Live
          </button>
          <button 
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            History
          </button>
        </div>

        {/* ── Summary row ── */}
        <div style={{
          padding: '20px 32px',
          display: 'flex',
          gap: 24,
          borderBottom: '1px solid #1e2530',
          background: '#0b0e13',
        }}>
          {[
            { label: 'Total headcount', value: `${totalHeadcount} / ${totalCapacity}`, color: '#e2e8f0' },
            { label: 'Rooms', value: rooms.length, color: '#e2e8f0' },
            ...(sessionActive ? [{ label: 'Rooms with missing personnel', value: roomsAtRisk, color: roomsAtRisk > 0 ? '#ef4444' : '#22c55e' }] : []),
            ...(sessionActive ? [{ label: 'Rooms completed', value: `${roomsCompleted} / ${rooms.length}`, color: allRoomsCompleted ? '#22c55e' : '#e2e8f0' }] : []),
          ].map(stat => (
            <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', fontWeight: 500 }}>
                {stat.label}
              </span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 26, fontWeight: 700, color: stat.color }}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* ── Global Completion Timer ── */}
        {sessionActive && (
          <div style={{
            padding: '16px 32px',
            background: allRoomsCompleted ? '#0a110d' : '#140a0a',
            borderBottom: `1px solid ${allRoomsCompleted ? '#14532d' : '#7f1d1d'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <span style={{ fontSize: 11, letterSpacing: '0.1em', color: '#64748b', textTransform: 'uppercase' }}>
                {allRoomsCompleted ? 'All rooms completed' : 'Time since activation'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ 
                fontFamily: "'JetBrains Mono', monospace", 
                fontSize: 32, 
                fontWeight: 700,
                color: allRoomsCompleted ? '#22c55e' : '#ef4444'
              }}>
                {formatDuration(globalTimer)}
              </span>
              {allRoomsCompleted && (
                <span style={{ 
                  background: '#14532d', 
                  color: '#22c55e', 
                  padding: '6px 12px', 
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.05em'
                }}>
                  ✓ COMPLETE
                </span>
              )}
            </div>
          </div>
        )}

        {/* ── Error bar ── */}
        {error && (
          <div style={{ background: '#450a0a', borderBottom: '1px solid #7f1d1d', padding: '10px 32px' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#fca5a5' }}>
              ⚠ {error}
            </span>
          </div>
        )}

        {/* ── Content based on active tab ── */}
        {activeTab === 'live' ? (
          <>
            {/* ── Room grid ── */}
            <div style={{
              flex: 1,
              padding: '28px 32px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 16,
              alignContent: 'start',
            }}>
              {rooms.length === 0 && !error && (
                <p style={{ color: '#334155', fontFamily: "'JetBrains Mono', monospace", fontSize: 14, gridColumn: '1/-1' }}>
                  Loading rooms…
                </p>
              )}
              {rooms.map(room => (
                <RoomCard 
                  key={room.id} 
                  room={room} 
                  sessionActive={sessionActive} 
                  sessionStartTime={sessionData?.started_at}
                />
              ))}
            </div>
          </>
        ) : (
          <HistoryTab sessions={historySessions} />
        )}

        {/* ── Footer ── */}
        <div style={{ padding: '12px 32px', borderTop: '1px solid #1e2530', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#334155' }}>
            Stjabah · Control Room
          </span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#334155' }}>
            {activeTab === 'live' ? `polling every ${POLL_MS / 1000}s` : 'auto-refresh every 10s'}
          </span>
        </div>

      </div>
    </>
  )
}
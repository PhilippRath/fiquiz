import { useEffect, useState } from 'react'

/** Server-authoritärer Countdown: endsAt (ms) kommt vom Server. reading = Lesezeit, Punkte laufen noch nicht. */
export default function Timer({ endsAt, limit, reading = false }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [])
  const remaining = Math.max(0, endsAt - now)
  const seconds = reading ? limit : Math.ceil(remaining / 1000)
  const pct = Math.max(0, Math.min(100, (remaining / (limit * 1000)) * 100))

  return (
    <div className="w-full">
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span>{reading ? 'Lesezeit' : 'Verbleibende Zeit'}</span>
        <span role="timer" className="font-bold tabular-nums">
          {seconds} s
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-neutral-300 dark:bg-neutral-700">
        <div className="h-full rounded-full bg-sfz transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNotifications } from '../context/NotificationContext'

export default function NotificationBell() {
  const { notifications, unreadCount, connected, markAllRead, clearNotifications } = useNotifications()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        className="btn-secondary relative"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open notifications"
        onClick={() => {
          setOpen((current) => !current)
          if (!open) {
            markAllRead()
          }
        }}
      >
        Alerts
        <span className="ml-2 inline-flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-slate-400'}`} aria-hidden="true" />
          {unreadCount > 0 ? <span className="rounded-full bg-[color:var(--brand-primary)] px-2 py-0.5 text-xs text-white">{unreadCount}</span> : null}
        </span>
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+0.75rem)] z-40 w-80 rounded-3xl border border-slate-200 p-4 shadow-2xl" role="menu" aria-label="Notifications" style={{ backgroundColor: 'var(--brand-card)' }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="label">Realtime</p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">Notifications</h2>
            </div>
            <button type="button" className="text-sm font-semibold text-[color:var(--brand-primary)]" onClick={clearNotifications}>
              Clear
            </button>
          </div>
          <div className="mt-3 max-h-80 space-y-3 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">No alerts yet.</p>
            ) : (
              notifications.map((item) => (
                <article key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--brand-primary)]">{item.type}</p>
                  <h3 className="mt-1 font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                </article>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
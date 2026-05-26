import { useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Assistant() {
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('Ask me about resumes, interviews, skills, or placement drives.')

  const sendMessage = async () => {
    try {
      const response = await API.get('/chat', { params: { message } })
      setReply(response.data.reply)
    } catch (error) {
      setReply(error.response?.data?.message || 'Unable to reach assistant')
    }
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="section-card">
            <p className="label">FAQ assistant</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Placement help desk</h1>
          </div>
          <div className="section-card space-y-4">
            <input className="input-field" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about resumes, interviews, or skills" />
            <button className="btn-primary" type="button" onClick={sendMessage}>
              Ask Assistant
            </button>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{reply}</div>
          </div>
        </section>
      </main>
    </div>
  )
}

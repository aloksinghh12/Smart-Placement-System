import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const commonQuestions = [
  'Tell me about yourself.',
  'Describe a challenging project and how you solved it.',
  'Why should we hire you?',
  'What are your strengths and areas for improvement?',
  'Where do you see yourself in five years?'
]

const aptitudeResources = [
  'Practice quantitative aptitude every day for 20 to 30 minutes.',
  'Revise logical reasoning patterns such as seating, series, and coding-decoding.',
  'Use short mock tests to build speed and accuracy under time limits.',
  'Review basic verbal ability and grammar before interviews.'
]

const hrTips = [
  'Keep answers structured using context, action, and result.',
  'Be honest about skills and backlogs, and focus on how you are improving.',
  'Research the company, its products, and the role before the interview.',
  'Dress neatly, join early, and keep communication clear and respectful.'
]

export default function InterviewPrep() {
  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Interview preparation</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Prepare with confidence</h1>
            <p className="mt-3 max-w-3xl text-slate-600">Use this guide to review common questions, aptitude practice, and HR-ready communication before interviews.</p>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <article className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Common questions</h2>
              <ul className="space-y-3 text-sm text-slate-700">
                {commonQuestions.map((question) => (
                  <li key={question} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">{question}</li>
                ))}
              </ul>
            </article>

            <article className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Aptitude resources</h2>
              <ul className="space-y-3 text-sm text-slate-700">
                {aptitudeResources.map((resource) => (
                  <li key={resource} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">{resource}</li>
                ))}
              </ul>
            </article>

            <article className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">HR tips</h2>
              <ul className="space-y-3 text-sm text-slate-700">
                {hrTips.map((tip) => (
                  <li key={tip} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">{tip}</li>
                ))}
              </ul>
            </article>
          </div>
        </section>
      </main>
    </div>
  )
}

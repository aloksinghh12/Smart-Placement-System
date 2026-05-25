export default function JobCard({ job, status, onApply, saved = false, onSaveToggle }) {
  return (
    <article className="glass-panel flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label">{job.company?.name || 'Company'}</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900">{job.title}</h3>
          </div>
          <div className="flex flex-col items-end gap-2">
            {status ? <span className="chip">{status}</span> : null}
            {typeof job.matchScore === 'number' ? <span className="chip">{job.matchScore}% match</span> : null}
          </div>
        </div>
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{job.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(job.requiredSkills || job.skills || []).slice(0, 5).map((skill) => (
            <span key={skill} className="chip">
              {skill}
            </span>
          ))}
        </div>
        {job.isEligible === false && job.eligibility?.reasons?.length ? (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Not eligible: {job.eligibility.reasons.join(', ')}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex flex-col gap-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p>{job.location || 'Remote / Hybrid'}</p>
          <p>{job.jobType || job.employmentType || 'Full-time'}</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            className="btn-secondary px-4 py-2"
            onClick={() => onSaveToggle?.(job._id)}
            aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
          >
            {saved ? 'Saved' : 'Save Job'}
          </button>
          <button
            type="button"
            className="btn-primary px-4 py-2"
            onClick={() => onApply?.(job._id)}
            disabled={Boolean(status) || job.isEligible === false}
          >
            {status ? 'Applied' : job.isEligible === false ? 'Not Eligible' : 'Apply Now'}
          </button>
        </div>
      </div>
    </article>
  )
}
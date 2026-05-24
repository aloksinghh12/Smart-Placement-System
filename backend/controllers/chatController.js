const responses = [
  { keys: ['resume', 'cv'], answer: 'Keep your resume to one page, use action verbs, and quantify impact where possible.' },
  { keys: ['interview'], answer: 'Use STAR for answers: Situation, Task, Action, Result.' },
  { keys: ['skills', 'gap'], answer: 'Focus on job-specific skills first, then add one project that proves them.' },
  { keys: ['placement', 'drive'], answer: 'Check the dashboard, upcoming drives page, and announcements daily.' }
]

exports.getReply = async (req, res) => {
  try {
    const message = String(req.query.message || '').toLowerCase()
    const matched = responses.find((entry) => entry.keys.some((key) => message.includes(key)))
    return res.json({ reply: matched?.answer || 'Ask me about resumes, interviews, skills, or placement drives.' })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

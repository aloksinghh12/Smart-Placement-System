const toList = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }
  return []
}

const normalize = (value) => String(value || '').trim().toLowerCase()

const computeMatchScore = (studentSkills = [], jobSkills = []) => {
  const studentSet = new Set(toList(studentSkills).map(normalize).filter(Boolean))
  const required = toList(jobSkills).map(normalize).filter(Boolean)

  if (!required.length) {
    return 100
  }

  const matched = required.filter((skill) => studentSet.has(skill)).length
  return Math.round((matched / required.length) * 100)
}

const computeEligibility = (student = {}, job = {}) => {
  const reasons = []
  const eligible = { eligible: true, reasons }

  const studentCgpa = Number.parseFloat(student.cgpa || student.userId?.cgpa || 0)
  const minimumCgpa = Number.parseFloat(job.minimumCGPA || job.minCgpa || 0)
  if (minimumCgpa && studentCgpa && studentCgpa < minimumCgpa) {
    eligible.eligible = false
    reasons.push(`CGPA below ${minimumCgpa}`)
  }

  const branchList = toList(job.branchEligibility)
  const studentBranch = normalize(student.branch || student.userId?.branch)
  if (branchList.length && studentBranch && !branchList.map(normalize).includes(studentBranch)) {
    eligible.eligible = false
    reasons.push('Branch is not eligible')
  }

  const backlogAllowed = job.backlogAllowed !== false
  const studentBacklogs = Number(student.backlogs || student.userId?.backlogs || 0)
  if (!backlogAllowed && studentBacklogs > 0) {
    eligible.eligible = false
    reasons.push('Backlogs are not allowed')
  }

  const missingSkills = toList(job.requiredSkills || job.skillsRequired || job.skills).filter(
    (skill) => !toList(student.skills || student.userId?.skills).map(normalize).includes(normalize(skill))
  )

  if (missingSkills.length) {
    reasons.push(`Missing skills: ${missingSkills.join(', ')}`)
  }

  return { ...eligible, missingSkills }
}

module.exports = {
  computeMatchScore,
  computeEligibility,
  toList
}

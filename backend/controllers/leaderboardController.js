const Application = require('../models/Application')
const Student = require('../models/Student')
const User = require('../models/User')

const toNumber = (value) => {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

exports.getLeaderboard = async (req, res) => {
  try {
    const studentRows = await Application.aggregate([
      {
        $group: {
          _id: '$student',
          applications: { $sum: 1 },
          shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'Shortlisted'] }, 1, 0] } },
          interviews: { $sum: { $cond: [{ $eq: ['$status', 'Interview'] }, 1, 0] } },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
          matchAverage: { $avg: '$matchScore' }
        }
      }
    ])

    const students = await Student.find().populate('userId', 'name email cgpa profileImage profilePicture branch college skills')
    const leaderboard = students.map((student) => {
      const stats = studentRows.find((row) => row._id.toString() === student._id.toString()) || {
        applications: 0,
        shortlisted: 0,
        interviews: 0,
        selected: 0,
        matchAverage: 0
      }

      const cgpa = toNumber(student.userId?.cgpa || student.cgpa || 0)
      const score = Math.round(
        stats.selected * 10 +
          stats.interviews * 6 +
          stats.shortlisted * 4 +
          stats.applications * 1.5 +
          stats.matchAverage * 0.5 +
          cgpa * 8
      )

      return {
        studentId: student._id,
        name: student.userId?.name || 'Student',
        email: student.userId?.email || '',
        college: student.userId?.college || '',
        branch: student.userId?.branch || '',
        cgpa: student.userId?.cgpa || student.cgpa || '',
        applications: stats.applications,
        shortlisted: stats.shortlisted,
        interviews: stats.interviews,
        selected: stats.selected,
        score,
        skills: student.userId?.skills || student.skills || []
      }
    })

    leaderboard.sort((a, b) => b.score - a.score)

    return res.json(leaderboard.slice(0, 20))
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

const Interview = require('../models/Interview')
const Student = require('../models/Student')
const { sendMail } = require('../utils/notifier')

exports.createInterview = async (req, res) => {
  try {
    const interview = await Interview.create({
      studentId: req.body.studentId,
      jobId: req.body.jobId,
      date: req.body.date,
      time: req.body.time,
      meetingLink: req.body.meetingLink || '',
      createdByAdmin: req.user.id
    })

    const student = await Student.findById(req.body.studentId).populate('userId', 'email')
    await sendMail({
      to: student?.userId?.email,
      subject: 'Interview scheduled',
      text: `Your interview is scheduled on ${req.body.date} at ${req.body.time}. ${req.body.meetingLink || ''}`
    })

    return res.status(201).json(interview)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.getInterviews = async (req, res) => {
  try {
    const student = req.user.role === 'admin' ? null : await Student.findOne({ userId: req.user.id })
    const query = req.user.role === 'admin' ? {} : { studentId: student?._id }
    const interviews = await Interview.find(query).populate('studentId').populate('jobId').sort({ date: 1 })
    return res.json(interviews)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

const Interview = require('../models/Interview')
const Student = require('../models/Student')
const { sendMail } = require('../utils/notifier')
const { emitNotification } = require('../utils/realtime')
const { logActivity } = require('../utils/auditLogger')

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

    const interviewDetails = await Interview.findById(interview._id)
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'email name' } })
      .populate({ path: 'jobId', populate: { path: 'company' } })

    const student = await Student.findById(req.body.studentId).populate('userId', 'email name')
    await sendMail({
      to: student?.userId?.email,
      subject: 'Interview scheduled',
      text: `Your interview is scheduled on ${req.body.date} at ${req.body.time}. ${req.body.meetingLink || ''}`
    })

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'interview scheduled',
      entityType: 'interview',
      entityId: interview._id,
      details: { studentId: req.body.studentId, jobId: req.body.jobId, date: req.body.date, time: req.body.time },
      req
    })

    emitNotification({
      audience: 'student',
      type: 'interview',
      title: 'Interview alert',
      message: `Your interview is scheduled on ${req.body.date} at ${req.body.time}.`,
      meta: {
        interviewId: interview._id,
        jobId: req.body.jobId,
        studentId: req.body.studentId,
        jobTitle: interviewDetails?.jobId?.title || ''
      }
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
    const interviews = await Interview.find(query)
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'jobId', populate: { path: 'company' } })
      .sort({ date: 1 })
    return res.json(interviews)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

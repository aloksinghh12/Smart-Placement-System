const Feedback = require('../models/Feedback')
const Interview = require('../models/Interview')
const Student = require('../models/Student')
const { logActivity } = require('../utils/auditLogger')

const buildInterviewFeedbackPayload = async (req) => {
  const interview = await Interview.findById(req.body.interviewId).populate({ path: 'jobId', populate: { path: 'company' } })
  const student = await Student.findOne({ userId: req.user.id })

  return {
    studentId: student?._id || req.body.studentId,
    companyId: req.body.companyId || interview?.jobId?.company?._id || interview?.jobId?.company || null,
    jobId: req.body.jobId || interview?.jobId?._id || null,
    interviewId: req.body.interviewId || interview?._id || null,
    feedbackType: 'interview',
    rating: req.body.rating,
    comments: req.body.comments || '',
    recommendation: req.body.recommendation || ''
  }
}

exports.createFeedback = async (req, res) => {
  try {
    const payload = {
      studentId: req.body.studentId,
      companyId: req.body.companyId,
      jobId: req.body.jobId || null,
      interviewId: req.body.interviewId || null,
      feedbackType: req.body.feedbackType || 'general',
      rating: req.body.rating,
      comments: req.body.comments || '',
      recommendation: req.body.recommendation || ''
    }

    const feedback = await Feedback.create({
      ...payload
    })

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: `${payload.feedbackType} feedback submitted`,
      entityType: 'feedback',
      entityId: feedback._id,
      details: { feedbackType: payload.feedbackType, rating: payload.rating },
      req
    })

    return res.status(201).json({ success: true, message: 'Feedback submitted successfully', feedback })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.submitInterviewFeedback = async (req, res) => {
  try {
    const payload = await buildInterviewFeedbackPayload(req)

    if (!payload.studentId || !payload.companyId || !payload.interviewId) {
      return res.status(400).json({ message: 'Interview feedback requires a valid interview, student, and company' })
    }

    const feedback = await Feedback.create(payload)

    void logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'interview feedback submitted',
      entityType: 'feedback',
      entityId: feedback._id,
      details: { interviewId: payload.interviewId, rating: payload.rating },
      req
    })

    return res.status(201).json({ success: true, message: 'Interview feedback submitted successfully', feedback })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.getFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
      .populate('companyId')
      .populate({ path: 'jobId', populate: { path: 'company' } })
      .populate({ path: 'interviewId', populate: [{ path: 'studentId' }, { path: 'jobId', populate: { path: 'company' } }] })
      .sort({ createdAt: -1 })
    return res.json(feedback)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.getFeedbackAnalytics = async (req, res) => {
  try {
    const [totalFeedback, interviewFeedback, averages, recentFeedback] = await Promise.all([
      Feedback.countDocuments(),
      Feedback.countDocuments({ feedbackType: 'interview' }),
      Feedback.aggregate([
        {
          $group: {
            _id: '$feedbackType',
            averageRating: { $avg: '$rating' },
            count: { $sum: 1 }
          }
        }
      ]),
      Feedback.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
        .populate('companyId')
    ])

    const aggregateByType = averages.reduce((acc, item) => {
      acc[item._id] = {
        averageRating: Number(item.averageRating || 0).toFixed(1),
        count: item.count
      }
      return acc
    }, {})

    const averageRating = totalFeedback
      ? (await Feedback.aggregate([{ $group: { _id: null, averageRating: { $avg: '$rating' } } }]))[0]?.averageRating || 0
      : 0

    return res.json({
      totalFeedback,
      interviewFeedback,
      averageRating: Number(averageRating).toFixed(1),
      byType: aggregateByType,
      recentFeedback: recentFeedback.map((entry) => ({
        id: entry._id,
        studentName: entry.studentId?.userId?.name || entry.studentId?.name || 'Student',
        companyName: entry.companyId?.name || 'Company',
        rating: entry.rating,
        feedbackType: entry.feedbackType,
        recommendation: entry.recommendation || '',
        comments: entry.comments || '',
        createdAt: entry.createdAt
      }))
    })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

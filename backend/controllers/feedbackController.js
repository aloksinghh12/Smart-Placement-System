const Feedback = require('../models/Feedback')

exports.createFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.create({
      studentId: req.body.studentId,
      companyId: req.body.companyId,
      rating: req.body.rating,
      comments: req.body.comments || ''
    })

    return res.status(201).json(feedback)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.getFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find().populate('studentId').populate('companyId').sort({ createdAt: -1 })
    return res.json(feedback)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

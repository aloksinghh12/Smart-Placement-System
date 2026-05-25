const mongoose = require('mongoose')

const FeedbackSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    interviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', default: null },
    feedbackType: { type: String, enum: ['general', 'interview'], default: 'general' },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, default: '' },
    recommendation: { type: String, default: '' }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Feedback', FeedbackSchema)

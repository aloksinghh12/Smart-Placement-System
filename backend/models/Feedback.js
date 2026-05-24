const mongoose = require('mongoose')

const FeedbackSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, default: '' }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Feedback', FeedbackSchema)

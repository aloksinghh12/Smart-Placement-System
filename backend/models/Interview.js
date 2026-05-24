const mongoose = require('mongoose')

const InterviewSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    meetingLink: { type: String, default: '' },
    createdByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Interview', InterviewSchema)

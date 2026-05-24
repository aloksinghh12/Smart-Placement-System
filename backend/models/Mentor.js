const mongoose = require('mongoose')

const MentorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    linkedin: { type: String, default: '' }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Mentor', MentorSchema)

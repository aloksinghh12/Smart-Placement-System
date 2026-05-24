const Mentor = require('../models/Mentor')

exports.getMentors = async (req, res) => {
  try {
    let mentors = await Mentor.find().sort({ createdAt: -1 })
    if (!mentors.length) {
      mentors = [
        { _id: 'm1', name: 'Aarav Sharma', company: 'TCS', role: 'Placement Mentor', linkedin: 'https://linkedin.com' },
        { _id: 'm2', name: 'Meera Iyer', company: 'Infosys', role: 'Alumni Mentor', linkedin: 'https://linkedin.com' }
      ]
    }
    return res.json(mentors)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

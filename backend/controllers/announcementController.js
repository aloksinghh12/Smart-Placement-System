const Announcement = require('../models/Announcement')
const Student = require('../models/Student')
const User = require('../models/User')
const { sendMail } = require('../utils/notifier')

exports.createAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.create({
      title: req.body.title,
      description: req.body.description,
      createdBy: req.user.id
    })

    const students = await Student.find().populate('userId', 'email')
    await Promise.all(
      students.map((student) =>
        sendMail({
          to: student.userId?.email,
          subject: `Placement update: ${announcement.title}`,
          text: announcement.description
        })
      )
    )

    return res.status(201).json(announcement)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 })
    return res.json(announcements)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

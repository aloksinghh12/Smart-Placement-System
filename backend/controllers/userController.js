const User = require("../models/User")
const Student = require("../models/Student")
const { logActivity } = require('../utils/auditLogger')

const parseList = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

const parseEducation = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      return []
    }
  }
  return []
}

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password")
    const student = await Student.findOne({ userId: req.user.id })

    return res.json({
      ...user.toObject(),
      profileImage: user.profileImage || user.profilePicture || "",
      headline: student?.headline || "",
      about: student?.about || "",
      linkedin: student?.linkedin || "",
      github: student?.github || "",
      education: student?.education || [],
      resume: student?.resume || "",
      parsedSkills: user.parsedSkills || [],
      projects: user.projects || [],
      cgpa: user.cgpa || "",
      documents: user.documents || [],
      backlogs: user.backlogs || 0,
      experience: user.experience || ""
    })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, college, branch, skills, headline, about, linkedin, github, education, cgpa, backlogs } = req.body

    const normalizedSkills = parseList(skills)

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        name,
        phone: phone || "",
        college: college || "",
        branch: branch || "",
        skills: normalizedSkills,
        parsedSkills: normalizedSkills,
        cgpa: cgpa || "",
        backlogs: Number(backlogs || 0)
      },
      { new: true, runValidators: true }
    ).select("-password")

    await Student.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        phone: phone || "",
        skills: normalizedSkills,
        headline: headline || "",
        about: about || "",
        linkedin: linkedin || "",
        github: github || "",
        education: parseEducation(education)
      },
      { new: true, upsert: true, runValidators: true }
    )
      void logActivity({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'profile update',
        entityType: 'profile',
        entityId: req.user.id,
        details: { source: 'user profile' },
        req
      })

    return res.json(user)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

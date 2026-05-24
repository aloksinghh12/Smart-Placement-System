const fs = require('fs')
const path = require('path')
const User = require('../models/User')
const Student = require('../models/Student')
const { parseResumeFile, parseResumeBuffer } = require('../utils/resumeParser')

const updateProfileFromResume = async (userId, parsed, resumeUrl) => {
  const profile = await Student.findOneAndUpdate(
    { userId },
    {
      resume: resumeUrl,
      parsedResume: parsed,
      skills: parsed.skills,
      education: parsed.education,
      profileImage: ''
    },
    { upsert: true, new: true }
  )

  await User.findByIdAndUpdate(
    userId,
    {
      resumeUrl,
      parsedSkills: parsed.skills,
      education: parsed.education,
      projects: parsed.projects,
      cgpa: parsed.cgpa,
      documents: [{ type: 'resume', path: resumeUrl }],
      experience: parsed.experience?.join('\n') || ''
    },
    { new: true }
  )

  return profile
}

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' })
    }

    const resumeUrl = `/uploads/${req.file.filename}`
    const parsed = await parseResumeBuffer(fs.readFileSync(req.file.path), req.file.originalname)
    const profile = await updateProfileFromResume(req.user.id, parsed, resumeUrl)

    return res.json({
      message: 'Resume uploaded and parsed successfully',
      resume: profile.resume,
      parsed
    })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.parseResume = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user?.resumeUrl) {
      return res.status(404).json({ message: 'No resume uploaded yet' })
    }

    const filePath = path.join(__dirname, '..', user.resumeUrl.replace('/uploads/', 'uploads/'))
    const parsed = await parseResumeFile(filePath)
    await updateProfileFromResume(req.user.id, parsed, user.resumeUrl)

    return res.json({ message: 'Resume parsed successfully', parsed })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

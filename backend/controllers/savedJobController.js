const User = require('../models/User')
const Job = require('../models/Job')
const { logActivity } = require('../utils/auditLogger')

const getStudentUser = async (req) => User.findById(req.user.id).select('savedJobs role name email')

exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({ path: 'savedJobs', populate: { path: 'company' } })
    return res.json(user?.savedJobs || [])
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.saveJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    const user = await getStudentUser(req)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const alreadySaved = (user.savedJobs || []).some((savedJobId) => savedJobId.toString() === job._id.toString())
    if (alreadySaved) {
      return res.status(200).json({ success: true, message: 'Job already saved', jobId: job._id })
    }

    user.savedJobs.push(job._id)
    await user.save()

    await logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'job saved',
      entityType: 'job',
      entityId: job._id,
      details: { title: job.title },
      req
    })

    return res.status(201).json({ success: true, message: 'Job saved successfully', jobId: job._id })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

exports.removeSavedJob = async (req, res) => {
  try {
    const user = await getStudentUser(req)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    user.savedJobs = (user.savedJobs || []).filter((savedJobId) => savedJobId.toString() !== req.params.id)
    await user.save()

    await logActivity({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'job removed from saved jobs',
      entityType: 'job',
      entityId: req.params.id,
      req
    })

    return res.json({ success: true, message: 'Job removed from saved jobs' })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}